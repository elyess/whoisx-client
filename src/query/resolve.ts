import ipaddr from 'ipaddr.js';

import {
  ASN_RIR_RANGES,
  IPV4_RIR_PREFIXES,
  IPV6_RIR_PREFIXES,
  RIR_SERVERS,
  type RirId,
  type RirInfo,
} from '../data/rir.js';
import { TLD_REGISTRY, type TldEntry } from '../data/tlds.js';
import type { NormalizedQuery, ResolvedServers, ResolveServersOptions } from '../types.js';
import { createTimeoutSignal } from '../util/timeout.js';

const DEFAULT_WHOIS_PORT = 43;
const FALLBACK_WHOIS_HOST = 'whois.iana.org';
const FALLBACK_RDAP_URL = 'https://rdap.org/';
const DEFAULT_BOOTSTRAP_TTL_MS = 3_600_000; // 1 hour
const BOOTSTRAP_FETCH_TIMEOUT_MS = 10_000;

const IANA_BOOTSTRAP_URLS = {
  dns: 'https://data.iana.org/rdap/dns.json',
  ipv4: 'https://data.iana.org/rdap/ipv4.json',
  ipv6: 'https://data.iana.org/rdap/ipv6.json',
  asn: 'https://data.iana.org/rdap/asn.json',
} as const;

type BootstrapKind = keyof typeof IANA_BOOTSTRAP_URLS;

interface RdapBootstrapDocument {
  readonly services?: readonly [readonly string[], readonly string[]][];
}

interface BootstrapCacheEntry {
  readonly expiresAt: number;
  readonly services: readonly [readonly string[], readonly string[]][];
}

const bootstrapCache = new Map<BootstrapKind, BootstrapCacheEntry>();
const inFlightBootstraps = new Map<
  BootstrapKind,
  Promise<readonly [readonly string[], readonly string[]][] | undefined>
>();

let parsedIpv4Prefixes: Array<{ net: ipaddr.IPv4; bits: number; rir: RirId }> | undefined;
let parsedIpv6Prefixes: Array<{ net: ipaddr.IPv6; bits: number; rir: RirId }> | undefined;

function getIpv4Prefixes(): Array<{ net: ipaddr.IPv4; bits: number; rir: RirId }> {
  if (!parsedIpv4Prefixes) {
    parsedIpv4Prefixes = IPV4_RIR_PREFIXES.map(([cidr, rir]) => {
      const [net, bits] = ipaddr.parseCIDR(cidr);
      return { net: net as ipaddr.IPv4, bits, rir };
    });
  }
  return parsedIpv4Prefixes;
}

function getIpv6Prefixes(): Array<{ net: ipaddr.IPv6; bits: number; rir: RirId }> {
  if (!parsedIpv6Prefixes) {
    parsedIpv6Prefixes = IPV6_RIR_PREFIXES.map(([cidr, rir]) => {
      const [net, bits] = ipaddr.parseCIDR(cidr);
      return { net: net as ipaddr.IPv6, bits, rir };
    });
  }
  return parsedIpv6Prefixes;
}

export function isPublicUnicastIp(raw: string): boolean {
  const host = raw.trim().replace(/^\[|\]$/g, '');
  if (!ipaddr.isValid(host)) return false;
  const addr = ipaddr.parse(host);
  if (addr.kind() === 'ipv6' && (addr as ipaddr.IPv6).isIPv4MappedAddress()) {
    return (addr as ipaddr.IPv6).toIPv4Address().range() === 'unicast';
  }
  return addr.range() === 'unicast';
}

export function isSafeHttpUrl(raw: string): URL | undefined {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
    // Reject loopback, link-local, private, and internal targets (SSRF protection)
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return undefined;
    }
    if (ipaddr.isValid(host) && !isPublicUnicastIp(host)) {
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

function isSafeRdapUrl(raw: string): string | undefined {
  const parsed = isSafeHttpUrl(raw);
  if (!parsed) return undefined;
  const normalized = parsed.toString();
  return normalized.endsWith('/') ? normalized : `${normalized}/`;
}

function sanitizeRdapUrls(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const httpsUrls: string[] = [];
  const httpUrls: string[] = [];
  for (const raw of urls) {
    const safe = isSafeRdapUrl(raw);
    if (!safe || seen.has(safe)) continue;
    seen.add(safe);
    if (safe.startsWith('https://')) httpsUrls.push(safe);
    else httpUrls.push(safe);
  }
  return [...httpsUrls, ...httpUrls];
}

export function getTldInfo(tld: string): TldEntry | undefined {
  return TLD_REGISTRY[tld.trim().toLowerCase().replace(/^\.+|\.+$/g, '')];
}

export function isSupportedTld(tld: string): boolean {
  return getTldInfo(tld) !== undefined;
}

export function getSupportedTlds(): readonly string[] {
  return Object.keys(TLD_REGISTRY);
}

export function clearBootstrapCache(): void {
  bootstrapCache.clear();
  inFlightBootstraps.clear();
}

function resolveRirForIp(ipOrCidr: string): RirInfo | undefined {
  const addrPart = ipOrCidr.split('/')[0] ?? ipOrCidr;
  if (!ipaddr.isValid(addrPart)) return undefined;
  const parsed = ipaddr.parse(addrPart);

  if (parsed.kind() === 'ipv4') {
    const v4 = parsed as ipaddr.IPv4;
    let bestBits = -1;
    let bestRir: RirId | undefined;
    for (const entry of getIpv4Prefixes()) {
      if (entry.bits > bestBits && v4.match([entry.net, entry.bits])) {
        bestBits = entry.bits;
        bestRir = entry.rir;
      }
    }
    return bestRir ? RIR_SERVERS[bestRir] : undefined;
  }

  const v6 = parsed as ipaddr.IPv6;
  let bestBits = -1;
  let bestRir: RirId | undefined;
  for (const entry of getIpv6Prefixes()) {
    if (entry.bits > bestBits && v6.match([entry.net, entry.bits])) {
      bestBits = entry.bits;
      bestRir = entry.rir;
    }
  }
  return bestRir ? RIR_SERVERS[bestRir] : undefined;
}

function resolveRirForAsn(asnValue: string): RirInfo | undefined {
  const asn = Number(asnValue);
  if (!Number.isInteger(asn) || asn < 0) return undefined;

  let lo = 0;
  let hi = ASN_RIR_RANGES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const range = ASN_RIR_RANGES[mid];
    if (!range) break;
    if (asn < range[0]) {
      hi = mid - 1;
    } else if (asn > range[1]) {
      lo = mid + 1;
    } else {
      return RIR_SERVERS[range[2]];
    }
  }
  return undefined;
}

function lookupDomainStatic(normalized: NormalizedQuery): {
  whoisHost: string | null;
  rdapBaseUrls: readonly string[];
  matched: boolean;
} {
  const labels = normalized.labels ?? normalized.value.split('.').filter(Boolean);
  let whoisHost: string | null = null;
  let rdapBaseUrls: readonly string[] = [];
  let matched = false;

  // Check most-specific suffix first (e.g. ac.za before za)
  const candidates: string[] = [];
  for (let i = 1; i < labels.length; i++) {
    candidates.push(labels.slice(i).join('.'));
  }
  if (labels.length === 1 && labels[0]) {
    candidates.push(labels[0]);
  }

  for (const suffix of candidates) {
    const entry = TLD_REGISTRY[suffix];
    if (!entry) continue;
    matched = true;
    if (!whoisHost && entry.whois) whoisHost = entry.whois;
    if (rdapBaseUrls.length === 0 && entry.rdap && entry.rdap.length > 0) {
      rdapBaseUrls = entry.rdap;
    }
    if (whoisHost && rdapBaseUrls.length > 0) break;
  }

  return { whoisHost, rdapBaseUrls, matched };
}

export function resolveServers(normalized: NormalizedQuery): ResolvedServers {
  if (normalized.kind === 'domain') {
    const { whoisHost, rdapBaseUrls, matched } = lookupDomainStatic(normalized);
    if (matched) {
      return {
        whoisHost: whoisHost ?? FALLBACK_WHOIS_HOST,
        whoisPort: DEFAULT_WHOIS_PORT,
        rdapBaseUrls,
        source: 'static',
      };
    }
    return {
      whoisHost: FALLBACK_WHOIS_HOST,
      whoisPort: DEFAULT_WHOIS_PORT,
      rdapBaseUrls: [FALLBACK_RDAP_URL],
      source: 'fallback',
    };
  }

  if (normalized.kind === 'asn') {
    const rir = resolveRirForAsn(normalized.value);
    if (rir) {
      return {
        whoisHost: rir.whoisHost,
        whoisPort: DEFAULT_WHOIS_PORT,
        rdapBaseUrls: [rir.rdapBaseUrl],
        source: 'static',
      };
    }
    return {
      whoisHost: FALLBACK_WHOIS_HOST,
      whoisPort: DEFAULT_WHOIS_PORT,
      rdapBaseUrls: [FALLBACK_RDAP_URL],
      source: 'fallback',
    };
  }

  const rir = resolveRirForIp(normalized.value);
  if (rir) {
    return {
      whoisHost: rir.whoisHost,
      whoisPort: DEFAULT_WHOIS_PORT,
      rdapBaseUrls: [rir.rdapBaseUrl],
      source: 'static',
    };
  }

  return {
    whoisHost: FALLBACK_WHOIS_HOST,
    whoisPort: DEFAULT_WHOIS_PORT,
    rdapBaseUrls: [FALLBACK_RDAP_URL],
    source: 'fallback',
  };
}

function awaitWithOptionalSignal<T>(
  promise: Promise<T>,
  signal?: AbortSignal,
): Promise<T | undefined> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.resolve(undefined);

  return new Promise<T | undefined>((resolve) => {
    const onAbort = (): void => resolve(undefined);
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      () => {
        signal.removeEventListener('abort', onAbort);
        resolve(undefined);
      },
    );
  });
}

async function fetchIanaBootstrap(
  kind: BootstrapKind,
  options: ResolveServersOptions,
): Promise<readonly [readonly string[], readonly string[]][] | undefined> {
  const now = Date.now();
  const cached = bootstrapCache.get(kind);
  if (cached && cached.expiresAt > now) {
    return cached.services;
  }

  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') return undefined;

  let pending = inFlightBootstraps.get(kind);
  if (!pending) {
    pending = (async () => {
      const fetchTimeout = createTimeoutSignal(BOOTSTRAP_FETCH_TIMEOUT_MS);
      try {
        const response = await fetchImpl(IANA_BOOTSTRAP_URLS[kind], {
          headers: { Accept: 'application/json' },
          signal: fetchTimeout.signal,
        });
        if (!response.ok) return undefined;
        const doc = (await response.json()) as RdapBootstrapDocument;
        const services = doc.services;
        if (!Array.isArray(services)) return undefined;
        const typedServices = services as readonly [readonly string[], readonly string[]][];
        const ttlMs = options.bootstrapTtlMs ?? DEFAULT_BOOTSTRAP_TTL_MS;
        bootstrapCache.set(kind, { expiresAt: Date.now() + ttlMs, services: typedServices });
        return typedServices;
      } catch {
        return undefined;
      } finally {
        fetchTimeout.clear();
        inFlightBootstraps.delete(kind);
      }
    })();
    inFlightBootstraps.set(kind, pending);
  }

  return awaitWithOptionalSignal(pending, options.signal);
}

function matchBootstrapServices(
  normalized: NormalizedQuery,
  services: readonly [readonly string[], readonly string[]][],
): string[] {
  if (normalized.kind === 'domain') {
    const tld = normalized.tld ?? normalized.labels?.[normalized.labels.length - 1];
    if (!tld) return [];
    const target = tld.toLowerCase();
    for (const [keys, urls] of services) {
      if (keys.some((k) => k.toLowerCase() === target)) {
        return sanitizeRdapUrls(urls);
      }
    }
    return [];
  }

  if (normalized.kind === 'asn') {
    const asn = Number(normalized.value);
    if (!Number.isInteger(asn)) return [];
    for (const [ranges, urls] of services) {
      for (const raw of ranges) {
        const [s, e] = raw.split('-');
        const start = Number(s);
        const end = e !== undefined ? Number(e) : start;
        if (asn >= start && asn <= end) {
          return sanitizeRdapUrls(urls);
        }
      }
    }
    return [];
  }

  const addrPart = normalized.value.split('/')[0] ?? normalized.value;
  if (!ipaddr.isValid(addrPart)) return [];
  const parsed = ipaddr.parse(addrPart);

  let bestBits = -1;
  let bestUrls: string[] = [];
  for (const [prefixes, urls] of services) {
    for (const cidr of prefixes) {
      try {
        const [net, bits] = ipaddr.parseCIDR(cidr);
        if (net.kind() === parsed.kind() && bits > bestBits) {
          const matches =
            parsed.kind() === 'ipv4'
              ? (parsed as ipaddr.IPv4).match([net as ipaddr.IPv4, bits])
              : (parsed as ipaddr.IPv6).match([net as ipaddr.IPv6, bits]);
          if (matches) {
            bestBits = bits;
            bestUrls = sanitizeRdapUrls(urls);
          }
        }
      } catch {
        // skip bad CIDR
      }
    }
  }
  return bestUrls;
}

/** Resolves servers from bundled tables, falling back to live IANA RDAP bootstrap unless offline. */
export async function resolveServersAsync(
  normalized: NormalizedQuery,
  options: ResolveServersOptions = {},
): Promise<ResolvedServers> {
  const staticResult = resolveServers(normalized);

  if (options.offline || (staticResult.source === 'static' && staticResult.rdapBaseUrls.length > 0)) {
    return staticResult;
  }

  let bootstrapKind: BootstrapKind;
  if (normalized.kind === 'domain') {
    bootstrapKind = 'dns';
  } else if (normalized.kind === 'asn') {
    bootstrapKind = 'asn';
  } else {
    const addr = normalized.value.split('/')[0] ?? normalized.value;
    bootstrapKind = addr.includes(':') ? 'ipv6' : 'ipv4';
  }

  const services = await fetchIanaBootstrap(bootstrapKind, options);
  if (!services) {
    return staticResult;
  }

  const liveUrls = matchBootstrapServices(normalized, services);
  if (liveUrls.length === 0) {
    return staticResult;
  }

  return {
    whoisHost: staticResult.whoisHost,
    whoisPort: staticResult.whoisPort,
    rdapBaseUrls: liveUrls,
    source: 'bootstrap',
  };
}
