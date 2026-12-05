import { isIP } from 'node:net';

import ipaddr from 'ipaddr.js';

import { formatServerWhoisQuery } from '../data/registry-rules.js';
import { TLD_REGISTRY } from '../data/tlds.js';
import { WhoisError } from '../errors.js';
import type { NormalizedQuery, QueryKind } from '../types.js';

import { toAsciiDomain, toUnicodeDomain } from './idn.js';

const MAX_ASN = 4_294_967_295; // RFC 6793 32-bit ASN upper bound
const ASN_PREFIXED_RE = /^as(\d{1,10})$/i;
const ASN_NUMERIC_RE = /^(\d{1,10})$/;

function stripIpv6Decorations(raw: string): string {
  let s = raw.trim();
  if (s.startsWith('[') && s.endsWith(']')) {
    s = s.slice(1, -1);
  }
  const zoneIndex = s.indexOf('%');
  if (zoneIndex !== -1) {
    s = s.slice(0, zoneIndex);
  }
  return s;
}

function tryParseCidr(raw: string): string | undefined {
  const slashIdx = raw.indexOf('/');
  if (slashIdx === -1) return undefined;
  const addrPart = stripIpv6Decorations(raw.slice(0, slashIdx));
  const prefixPart = raw.slice(slashIdx + 1).trim();
  if (!/^\d{1,3}$/.test(prefixPart)) return undefined;
  const prefix = Number(prefixPart);
  if (!ipaddr.isValid(addrPart)) return undefined;

  const parsed = ipaddr.parse(addrPart);
  const maxPrefix = parsed.kind() === 'ipv4' ? 32 : 128;
  if (prefix < 0 || prefix > maxPrefix) return undefined;

  return `${parsed.toString()}/${prefix}`;
}

function tryParseAsn(raw: string): string | undefined {
  const match = ASN_PREFIXED_RE.exec(raw) ?? ASN_NUMERIC_RE.exec(raw);
  if (!match?.[1]) return undefined;
  const num = Number(match[1]);
  if (!Number.isInteger(num) || num < 0 || num > MAX_ASN) return undefined;
  return String(num);
}

function extractCandidateHost(raw: string): string {
  let candidate = raw.trim();

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      candidate = parsed.hostname;
    } catch {
      candidate = candidate.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    }
  } else {
    const slashIdx = candidate.indexOf('/');
    if (slashIdx !== -1) candidate = candidate.slice(0, slashIdx);
    const queryIdx = candidate.indexOf('?');
    if (queryIdx !== -1) candidate = candidate.slice(0, queryIdx);
    const hashIdx = candidate.indexOf('#');
    if (hashIdx !== -1) candidate = candidate.slice(0, hashIdx);
    const atIdx = candidate.lastIndexOf('@');
    if (atIdx !== -1) candidate = candidate.slice(atIdx + 1);
    const colonIdx = candidate.lastIndexOf(':');
    if (
      colonIdx !== -1 &&
      !candidate.endsWith(']') &&
      /^\d+$/.test(candidate.slice(colonIdx + 1))
    ) {
      const beforeColon = candidate.slice(0, colonIdx);
      // Only strip :port when not a bare IPv6 address (bracketed IPv6 like [::1]:8080 is allowed)
      if (!beforeColon.includes(':') || (beforeColon.startsWith('[') && beforeColon.endsWith(']'))) {
        candidate = beforeColon;
      }
    }
  }

  return candidate.replace(/\.+$/, '').trim();
}

export function inferKind(input: string): QueryKind {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new WhoisError('invalid_query', 'Query input must not be empty');
  }

  if (tryParseCidr(trimmed) !== undefined) {
    return 'ip-cidr';
  }

  const strippedIp = stripIpv6Decorations(trimmed);
  const ipVersion = isIP(strippedIp);
  if (ipVersion === 4) return 'ipv4';
  if (ipVersion === 6) return 'ipv6';

  const candidateHost = extractCandidateHost(trimmed);
  if (candidateHost && candidateHost !== trimmed) {
    const hostIpVersion = isIP(stripIpv6Decorations(candidateHost));
    if (hostIpVersion === 4) return 'ipv4';
    if (hostIpVersion === 6) return 'ipv6';
  }

  if (tryParseAsn(trimmed) !== undefined) {
    return 'asn';
  }

  return 'domain';
}

/** Returns the longest matching TLD in the registry, or the last label. */
export function extractTld(domainOrLabels: string | readonly string[]): string | undefined {
  const labels =
    typeof domainOrLabels === 'string'
      ? domainOrLabels
          .trim()
          .toLowerCase()
          .replace(/\.+$/, '')
          .split('.')
          .filter(Boolean)
      : domainOrLabels;

  if (labels.length === 0) return undefined;

  // Match longest multi-level TLD (e.g. eu.org, ac.za) without consuming the whole domain
  for (let start = 1; start < labels.length; start++) {
    const candidate = labels.slice(start).join('.');
    if (TLD_REGISTRY[candidate] !== undefined) {
      return candidate;
    }
  }

  const full = labels.join('.');
  if (TLD_REGISTRY[full] !== undefined) {
    return full;
  }

  return labels[labels.length - 1];
}

function extractDomainHost(raw: string): string {
  const candidate = extractCandidateHost(raw);
  let ascii = toAsciiDomain(candidate).toLowerCase();

  // Only strip www. when 3+ labels exist and the remainder is not itself a known multi-level TLD
  const parts = ascii.split('.').filter(Boolean);
  if (parts.length >= 3 && parts[0] === 'www') {
    const rest = parts.slice(1).join('.');
    if (TLD_REGISTRY[rest] === undefined) {
      ascii = rest;
    }
  }

  return ascii;
}

export function normalizeQuery(input: string): NormalizedQuery {
  if (typeof input !== 'string' || !input.trim()) {
    throw new WhoisError('invalid_query', 'Query input must be a non-empty string');
  }

  const trimmed = input.trim();
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    throw new WhoisError('invalid_query', 'Query input must not contain control characters');
  }

  const kind = inferKind(trimmed);

  switch (kind) {
    case 'ip-cidr': {
      const canonical = tryParseCidr(trimmed);
      if (!canonical) {
        throw new WhoisError('invalid_query', `Invalid CIDR block: ${input}`);
      }
      return { input, kind, value: canonical };
    }

    case 'ipv4':
    case 'ipv6': {
      const stripped = stripIpv6Decorations(extractCandidateHost(trimmed));
      const parsed = ipaddr.parse(stripped);
      return { input, kind, value: parsed.toString() };
    }

    case 'asn': {
      const numeric = tryParseAsn(trimmed);
      if (!numeric) {
        throw new WhoisError('invalid_query', `Invalid ASN: ${input}`);
      }
      return { input, kind, value: numeric };
    }

    case 'domain': {
      const ascii = extractDomainHost(trimmed);
      // eslint-disable-next-line no-control-regex
      if (!ascii || /[\s\x00-\x1f\x7f]/.test(ascii)) {
        throw new WhoisError('invalid_query', `Invalid domain name: ${input}`);
      }
      const labels = ascii.split('.').filter(Boolean);
      if (labels.length === 0) {
        throw new WhoisError('invalid_query', `Invalid domain name: ${input}`);
      }
      const tld = extractTld(labels);
      const unicode = toUnicodeDomain(ascii);
      return {
        input,
        kind: 'domain',
        value: ascii,
        labels,
        ...(tld !== undefined && { tld }),
        ...(unicode !== ascii && { unicode }),
      };
    }
  }
}

export function toWhoisQuery(
  normalized: NormalizedQuery,
  serverHost?: string,
  customTemplate?: string,
): string {
  if (serverHost || customTemplate) {
    return formatServerWhoisQuery(serverHost ?? '', normalized.kind, normalized.value, customTemplate);
  }
  return normalized.kind === 'asn' ? `AS${normalized.value}` : normalized.value;
}

export function toRdapPath(normalized: NormalizedQuery): string {
  switch (normalized.kind) {
    case 'domain':
      return `domain/${encodeURIComponent(normalized.value)}`;
    case 'ipv4':
    case 'ipv6':
    case 'ip-cidr': {
      // RFC 9082 keeps "/" unencoded between address and prefix length
      const slashIdx = normalized.value.indexOf('/');
      if (slashIdx !== -1) {
        const addr = normalized.value.slice(0, slashIdx);
        const prefix = normalized.value.slice(slashIdx + 1);
        return `ip/${encodeURIComponent(addr)}/${prefix}`;
      }
      return `ip/${encodeURIComponent(normalized.value)}`;
    }
    case 'asn':
      return `autnum/${encodeURIComponent(normalized.value)}`;
  }
}
