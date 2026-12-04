#!/usr/bin/env tsx
// Fetches IANA TLD list, IANA RDAP bootstrap files, and Weppos WHOIS list,
// merges them with data/overrides.json, and writes src/data/tlds.ts and src/data/rir.ts.
// Usage: tsx scripts/update-tlds.ts [--offline] [--force]

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_DIR = resolve(ROOT_DIR, '.cache', 'tlds');
const OVERRIDES_PATH = resolve(ROOT_DIR, 'data', 'overrides.json');
const OUT_TLDS_PATH = resolve(ROOT_DIR, 'src', 'data', 'tlds.ts');
const OUT_RIR_PATH = resolve(ROOT_DIR, 'src', 'data', 'rir.ts');

const SOURCES = {
  ianaTlds: 'https://data.iana.org/TLD/tlds-alpha-by-domain.txt',
  rdapDns: 'https://data.iana.org/rdap/dns.json',
  rdapIpv4: 'https://data.iana.org/rdap/ipv4.json',
  rdapIpv6: 'https://data.iana.org/rdap/ipv6.json',
  rdapAsn: 'https://data.iana.org/rdap/asn.json',
  weppos: 'https://raw.githubusercontent.com/weppos/whois/main/data/tld.json',
} as const;

type RirId = 'arin' | 'ripe' | 'apnic' | 'lacnic' | 'afrinic';

interface CacheEnvelope<T> {
  url: string;
  etag?: string;
  lastModified?: string;
  fetchedAt: string;
  body: T;
}

interface RdapBootstrapFile {
  publication?: string;
  services: [string[], string[]][];
}

interface OverrideEntry {
  whois?: string;
  rdap?: string[];
  notes?: string;
}

interface WepposEntry {
  host?: string;
  adapter?: string;
  format?: string;
}

interface CompiledTldEntry {
  whois?: string;
  rdap?: string[];
}

const INVALID_HOSTS = new Set(['none', 'n/a', 'na', 'null', 'undefined', '-', 'no']);
const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

function isValidTld(tld: string): boolean {
  if (!tld || tld.length < 2 || tld.length > 253) return false;
  const labels = tld.split('.');
  return labels.every((label) => label.length >= 2 && LABEL_RE.test(label));
}

function normalizeHostname(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/[:/].*$/, '')
    .replace(/\.+$/, '');
  if (!cleaned || INVALID_HOSTS.has(cleaned) || IPV4_RE.test(cleaned)) return undefined;
  if (cleaned.length > 253) return undefined;
  const labels = cleaned.split('.');
  if (labels.length < 2) return undefined;
  return labels.every((label) => LABEL_RE.test(label)) ? cleaned : undefined;
}

function normalizeRdapUrl(raw: string): string | undefined {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
    const normalized = url.toString();
    return normalized.endsWith('/') ? normalized : `${normalized}/`;
  } catch {
    return undefined;
  }
}

function dedupeRdapUrls(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const httpsUrls: string[] = [];
  const httpUrls: string[] = [];
  for (const raw of urls) {
    const normalized = normalizeRdapUrl(raw);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    if (normalized.startsWith('https://')) {
      httpsUrls.push(normalized);
    } else {
      httpUrls.push(normalized);
    }
  }
  return [...httpsUrls, ...httpUrls];
}

function readJsonIfExists<T>(path: string): T | undefined {
  if (!existsSync(path)) return undefined;
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

async function fetchCached<T>(
  name: string,
  url: string,
  kind: 'json' | 'text',
  options: { offline: boolean; force: boolean },
): Promise<T | undefined> {
  mkdirSync(CACHE_DIR, { recursive: true });
  const cachePath = resolve(CACHE_DIR, `${name}.json`);
  const cached = readJsonIfExists<CacheEnvelope<T>>(cachePath);

  if (options.offline) {
    return cached?.body;
  }

  const headers: Record<string, string> = {
    'User-Agent': 'whoisx-client-tld-updater/1.0',
  };
  if (!options.force && cached?.etag) headers['If-None-Match'] = cached.etag;
  if (!options.force && cached?.lastModified) {
    headers['If-Modified-Since'] = cached.lastModified;
  }

  const response = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (response.status === 304 && cached) {
    return cached.body;
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching ${url}`);
  }

  const body = (kind === 'json' ? await response.json() : await response.text()) as T;
  const envelope: CacheEnvelope<T> = {
    url,
    fetchedAt: new Date().toISOString(),
    body,
  };
  const etag = response.headers.get('etag');
  const lastModified = response.headers.get('last-modified');
  if (etag) envelope.etag = etag;
  if (lastModified) envelope.lastModified = lastModified;
  writeFileSync(cachePath, `${JSON.stringify(envelope, null, 2)}\n`, 'utf8');
  return body;
}

function classifyRirFromUrls(urls: readonly string[]): RirId | undefined {
  const joined = urls.join(' ').toLowerCase();
  if (joined.includes('arin.net')) return 'arin';
  if (joined.includes('ripe.net')) return 'ripe';
  if (joined.includes('apnic.net')) return 'apnic';
  if (joined.includes('lacnic.net')) return 'lacnic';
  if (joined.includes('afrinic.net')) return 'afrinic';
  return undefined;
}

function parseIanaTldList(text: string): Set<string> {
  const tlds = new Set<string>();
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim().toLowerCase();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (isValidTld(trimmed)) tlds.add(trimmed);
  }
  return tlds;
}

function generateTldsSource(entries: Map<string, CompiledTldEntry>, generatedAt: string): string {
  const sortedKeys = [...entries.keys()].sort((a, b) => a.localeCompare(b));
  let withWhois = 0;
  let withRdap = 0;

  const lines: string[] = [
    '// Generated by scripts/update-tlds.ts. Do not edit manually.',
    `// Generated: ${generatedAt}`,
    '',
    'export interface TldEntry {',
    '  readonly whois?: string;',
    '  readonly rdap?: readonly string[];',
    '}',
    '',
    `export const TLD_DATA_GENERATED_AT = ${JSON.stringify(generatedAt)};`,
    '',
    'export const TLD_REGISTRY: Readonly<Record<string, TldEntry>> = {',
  ];

  for (const tld of sortedKeys) {
    const entry = entries.get(tld);
    if (!entry) continue;
    const parts: string[] = [];
    if (entry.whois) {
      withWhois++;
      parts.push(`whois: ${JSON.stringify(entry.whois)}`);
    }
    if (entry.rdap && entry.rdap.length > 0) {
      withRdap++;
      parts.push(`rdap: [${entry.rdap.map((u) => JSON.stringify(u)).join(', ')}]`);
    }
    if (parts.length === 0) continue;
    lines.push(`  ${JSON.stringify(tld)}: { ${parts.join(', ')} },`);
  }

  lines.push('};', '');
  console.log(
    `Compiled ${sortedKeys.length} TLDs (WHOIS: ${withWhois}, RDAP: ${withRdap})`,
  );
  return lines.join('\n');
}

function generateRirSource(
  ipv4Bootstrap: RdapBootstrapFile | undefined,
  ipv6Bootstrap: RdapBootstrapFile | undefined,
  asnBootstrap: RdapBootstrapFile | undefined,
  generatedAt: string,
): string {
  const ipv4Prefixes: [string, RirId][] = [];
  const ipv6Prefixes: [string, RirId][] = [];
  const asnRanges: [number, number, RirId][] = [];

  if (ipv4Bootstrap) {
    for (const [prefixes, urls] of ipv4Bootstrap.services) {
      const rir = classifyRirFromUrls(urls);
      if (!rir) continue;
      for (const prefix of prefixes) {
        ipv4Prefixes.push([prefix.trim(), rir]);
      }
    }
  }

  if (ipv6Bootstrap) {
    for (const [prefixes, urls] of ipv6Bootstrap.services) {
      const rir = classifyRirFromUrls(urls);
      if (!rir) continue;
      for (const prefix of prefixes) {
        ipv6Prefixes.push([prefix.trim().toLowerCase(), rir]);
      }
    }
  }

  if (asnBootstrap) {
    for (const [ranges, urls] of asnBootstrap.services) {
      const rir = classifyRirFromUrls(urls);
      if (!rir) continue;
      for (const raw of ranges) {
        const parts = raw.trim().split('-');
        const start = Number(parts[0]);
        const end = parts[1] !== undefined ? Number(parts[1]) : start;
        if (Number.isInteger(start) && Number.isInteger(end) && start >= 0 && end >= start) {
          asnRanges.push([start, end, rir]);
        }
      }
    }
  }

  asnRanges.sort((a, b) => a[0] - b[0]);

  console.log(
    `Compiled RIR tables (IPv4 prefixes: ${ipv4Prefixes.length}, IPv6 prefixes: ${ipv6Prefixes.length}, ASN ranges: ${asnRanges.length})`,
  );

  const lines: string[] = [
    '// Generated by scripts/update-tlds.ts. Do not edit manually.',
    `// Generated: ${generatedAt}`,
    '',
    "export type RirId = 'arin' | 'ripe' | 'apnic' | 'lacnic' | 'afrinic';",
    '',
    'export interface RirInfo {',
    '  readonly id: RirId;',
    '  readonly whoisHost: string;',
    '  readonly rdapBaseUrl: string;',
    '}',
    '',
    'export const RIR_SERVERS: Readonly<Record<RirId, RirInfo>> = {',
    "  arin: { id: 'arin', whoisHost: 'whois.arin.net', rdapBaseUrl: 'https://rdap.arin.net/registry/' },",
    "  ripe: { id: 'ripe', whoisHost: 'whois.ripe.net', rdapBaseUrl: 'https://rdap.db.ripe.net/' },",
    "  apnic: { id: 'apnic', whoisHost: 'whois.apnic.net', rdapBaseUrl: 'https://rdap.apnic.net/' },",
    "  lacnic: { id: 'lacnic', whoisHost: 'whois.lacnic.net', rdapBaseUrl: 'https://rdap.lacnic.net/rdap/' },",
    "  afrinic: { id: 'afrinic', whoisHost: 'whois.afrinic.net', rdapBaseUrl: 'https://rdap.afrinic.net/rdap/' },",
    '};',
    '',
    'export const IPV4_RIR_PREFIXES: readonly (readonly [string, RirId])[] = [',
    ...ipv4Prefixes.map(([cidr, rir]) => `  [${JSON.stringify(cidr)}, ${JSON.stringify(rir)}],`),
    '];',
    '',
    'export const IPV6_RIR_PREFIXES: readonly (readonly [string, RirId])[] = [',
    ...ipv6Prefixes.map(([cidr, rir]) => `  [${JSON.stringify(cidr)}, ${JSON.stringify(rir)}],`),
    '];',
    '',
    'export const ASN_RIR_RANGES: readonly (readonly [number, number, RirId])[] = [',
    ...asnRanges.map(
      ([start, end, rir]) => `  [${start}, ${end}, ${JSON.stringify(rir)}],`,
    ),
    '];',
    '',
  ];

  return lines.join('\n');
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const offline = args.has('--offline');
  const force = args.has('--force');

  console.log(`Updating TLD & RIR data (mode: ${offline ? 'offline' : 'online'})...`);

  const [ianaText, rdapDns, rdapIpv4, rdapIpv6, rdapAsn, weppos] = await Promise.all([
    fetchCached<string>('iana-tlds', SOURCES.ianaTlds, 'text', { offline, force }),
    fetchCached<RdapBootstrapFile>('rdap-dns', SOURCES.rdapDns, 'json', { offline, force }),
    fetchCached<RdapBootstrapFile>('rdap-ipv4', SOURCES.rdapIpv4, 'json', { offline, force }),
    fetchCached<RdapBootstrapFile>('rdap-ipv6', SOURCES.rdapIpv6, 'json', { offline, force }),
    fetchCached<RdapBootstrapFile>('rdap-asn', SOURCES.rdapAsn, 'json', { offline, force }),
    fetchCached<Record<string, WepposEntry>>('weppos-tlds', SOURCES.weppos, 'json', {
      offline,
      force,
    }),
  ]);

  const overrides = readJsonIfExists<Record<string, OverrideEntry>>(OVERRIDES_PATH) ?? {};
  const ianaTlds = ianaText ? parseIanaTldList(ianaText) : new Set<string>();
  const merged = new Map<string, CompiledTldEntry>();

  const ensureEntry = (tld: string): CompiledTldEntry => {
    let entry = merged.get(tld);
    if (!entry) {
      entry = {};
      merged.set(tld, entry);
    }
    return entry;
  };

  if (weppos) {
    for (const [rawTld, info] of Object.entries(weppos)) {
      if (rawTld === '_') continue;
      const tld = rawTld.trim().toLowerCase();
      if (!isValidTld(tld)) continue;
      // Filter single-label TLDs against IANA root zone; keep multi-level TLDs that have a WHOIS server
      const isMultiLevel = tld.includes('.');
      if (!isMultiLevel && ianaTlds.size > 0 && !ianaTlds.has(tld)) continue;
      if (info.adapter === 'none' || info.adapter === 'web') continue;
      const host = normalizeHostname(info.host);
      if (host) {
        ensureEntry(tld).whois = host;
      }
    }
  }

  if (rdapDns) {
    for (const [tlds, urls] of rdapDns.services) {
      const normalizedUrls = dedupeRdapUrls(urls);
      if (normalizedUrls.length === 0) continue;
      for (const rawTld of tlds) {
        const tld = rawTld.trim().toLowerCase();
        if (!isValidTld(tld)) continue;
        const entry = ensureEntry(tld);
        entry.rdap = dedupeRdapUrls([...(entry.rdap ?? []), ...normalizedUrls]);
      }
    }
  }

  // Manual overrides always win
  for (const [rawTld, override] of Object.entries(overrides)) {
    const tld = rawTld.trim().toLowerCase();
    if (!isValidTld(tld)) continue;
    const entry = ensureEntry(tld);
    const host = normalizeHostname(override.whois);
    if (host) entry.whois = host;
    if (override.rdap && override.rdap.length > 0) {
      const urls = dedupeRdapUrls(override.rdap);
      if (urls.length > 0) entry.rdap = urls;
    }
  }

  const generatedAt = new Date().toISOString();
  mkdirSync(dirname(OUT_TLDS_PATH), { recursive: true });
  writeFileSync(OUT_TLDS_PATH, generateTldsSource(merged, generatedAt), 'utf8');
  console.log(`Wrote ${OUT_TLDS_PATH}`);

  if (rdapIpv4 || rdapIpv6 || rdapAsn || !existsSync(OUT_RIR_PATH)) {
    writeFileSync(
      OUT_RIR_PATH,
      generateRirSource(rdapIpv4, rdapIpv6, rdapAsn, generatedAt),
      'utf8',
    );
    console.log(`Wrote ${OUT_RIR_PATH}`);
  }
}

main().catch((error: unknown) => {
  console.error('Failed to update TLD data:', error);
  process.exitCode = 1;
});
