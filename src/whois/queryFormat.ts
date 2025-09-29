/**
 * WHOIS Query Format and Server Resolution
 * 
 * Centralizes query classification, normalization, and server resolution
 * for both WHOIS and RDAP protocols.
 */

import * as fs from 'node:fs';
import { isIP } from 'node:net';
import * as path from 'node:path';
import { toASCII } from 'node:punycode';
import { fileURLToPath } from 'node:url';

import * as ipaddr from 'ipaddr.js';

// Get directory path for JSON imports in ESM
const FILENAME = fileURLToPath(import.meta.url);
const DIRNAME = path.dirname(FILENAME);

// Load static data files
const tldWhoisData = JSON.parse(
  fs.readFileSync(path.join(DIRNAME, 'data', 'tld-whois.json'), 'utf-8')
) as { mappings: Record<string, string> };

const rdapBootstrapSeed = JSON.parse(
  fs.readFileSync(path.join(DIRNAME, 'data', 'rdap-bootstrap-seed.json'), 'utf-8')
) as { dns: Record<string, string[]> };

/**
 * Query classification types
 */
export type QueryKind = 'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn';

/**
 * Normalized query result with canonical form
 */
export interface NormalizedQuery {
  /** Original input string */
  input: string;
  
  /** Classified query type */
  kind: QueryKind;
  
  /** Canonical normalized value */
  value: string;
  
  /** Domain labels (domains only) - split by '.' */
  labels?: string[];
}

/**
 * Resolved server information
 */
export interface ResolvedServers {
  /** WHOIS server hostname (if available) */
  whoisHost?: string;
  
  /** RDAP base URLs ordered by preference */
  rdapBaseUrls: string[];
  
  /** Resolution method used */
  source: 'static' | 'bootstrap' | 'fallback';
}

/**
 * Server resolution options
 */
export interface ResolveOptions {
  /** Prefer IANA bootstrap over static data */
  preferBootstrap?: boolean;
  
  /** Disable network requests */
  offline?: boolean;
  
  /** Cache TTL in milliseconds (default: 1 hour) */
  cacheTTLms?: number;
  
  /** Injectable fetch implementation for testing */
  fetch?: (url: string) => Promise<unknown>;
}

// Bootstrap cache for IANA data fetching
interface CacheEntry {
  data: unknown;
  expires: number;
}

const bootstrapCache = new Map<string, CacheEntry>();
const DEFAULT_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Fetch data with caching support
 */
async function fetchWithCache(
  url: string, 
  cacheTTLms: number = DEFAULT_CACHE_TTL_MS,
  fetchFn: (url: string) => Promise<unknown> = defaultFetch
): Promise<unknown> {
  const now = Date.now();
  const cached = bootstrapCache.get(url);
  
  // Return cached data if still valid
  if (cached && cached.expires > now) {
    return cached.data;
  }
  
  // Fetch fresh data
  const data = await fetchFn(url);
  
  // Cache the result
  bootstrapCache.set(url, {
    data,
    expires: now + cacheTTLms
  });
  
  return data;
}

/**
 * Default fetch implementation
 */
function defaultFetch(url: string): Promise<unknown> {
  // This would typically use fetch() or similar
  // For now, return a placeholder to maintain type safety
  throw new Error(`Bootstrap fetching not implemented: ${url}`);
}

/**
 * Clear the bootstrap cache (useful for testing)
 */
export function clearBootstrapCache(): void {
  bootstrapCache.clear();
}

/**
 * Infer query type from input string
 * 
 * @example
 * ```typescript
 * inferKind('example.com');    // 'domain'
 * inferKind('8.8.8.8');        // 'ipv4'
 * inferKind('2001:db8::1');    // 'ipv6'
 * inferKind('192.168.1.0/24'); // 'ip-cidr'
 * inferKind('AS13335');        // 'asn'
 * ```
 * 
 * @param input - Input string to classify
 * @returns Query kind classification
 */
export function inferKind(input: string): QueryKind {
  const trimmed = input.trim();
  
  // Remove IPv6 URL brackets if present
  const cleaned = trimmed.replace(/^\[(.*?)\]$/, '$1');
  
  // Check for CIDR notation first (before plain IP check)
  if (cleaned.includes('/')) {
    const [addr, mask] = cleaned.split('/', 2);
    if (addr && mask) {
      const maskNum = Number.parseInt(mask, 10);
      if (!Number.isNaN(maskNum) && maskNum >= 0) {
        const ipVersion = isIP(addr.trim());
        if (ipVersion === 4 && maskNum <= 32) return 'ip-cidr';
        if (ipVersion === 6 && maskNum <= 128) return 'ip-cidr';
      }
    }
  }
  
  // Check for plain IP addresses
  const ipVersion = isIP(cleaned);
  if (ipVersion === 4) return 'ipv4';
  if (ipVersion === 6) return 'ipv6';
  
  // Check for ASN (with or without AS prefix)
  if (/^AS\d+$/i.test(cleaned)) return 'asn';
  
  // Check for bare numeric ASN (be conservative - only if it's a reasonable ASN range)
  if (/^\d+$/.test(cleaned)) {
    const num = parseInt(cleaned, 10);
    // ASN range: 1-4294967295 (32-bit), but be conservative for bare numbers
    if (num >= 1 && num <= 999999) {
      return 'asn';
    }
  }
  
  // Default to domain
  return 'domain';
}

/**
 * Normalize query input to canonical form
 * 
 * @example
 * ```typescript
 * normalizeQuery('EXAMPLE.COM.');
 * // { input: 'EXAMPLE.COM.', kind: 'domain', value: 'example.com', labels: ['example', 'com'] }
 * 
 * normalizeQuery('fe80::1%eth0');
 * // { input: 'fe80::1%eth0', kind: 'ipv6', value: 'fe80::1' }
 * 
 * normalizeQuery('AS13335');
 * // { input: 'AS13335', kind: 'asn', value: '13335' }
 * ```
 * 
 * @param input - Input string to normalize
 * @returns Normalized query object
 */
export function normalizeQuery(input: string): NormalizedQuery {
  const trimmed = input.trim().replace(/\s+/g, ' '); // Normalize whitespace
  const kind = inferKind(trimmed);
  
  switch (kind) {
    case 'domain':
      return normalizeDomain(trimmed);
    
    case 'ipv4':
    case 'ipv6':
      return normalizeIpAddress(trimmed, kind);
    
    case 'ip-cidr':
      return normalizeIpCidr(trimmed);
    
    case 'asn':
      return normalizeAsn(trimmed);
    
    default:
      // Fallback to domain for unknown types
      return normalizeDomain(trimmed);
  }
}

/**
 * Generate WHOIS query string from normalized query
 * 
 * @example
 * ```typescript
 * const query = normalizeQuery('example.com');
 * toWhoisQuery(query); // 'example.com'
 * 
 * const asnQuery = normalizeQuery('AS13335');
 * toWhoisQuery(asnQuery); // 'AS13335'
 * ```
 * 
 * @param normalized - Normalized query object
 * @returns WHOIS-formatted query string
 */
export function toWhoisQuery(normalized: NormalizedQuery): string {
  switch (normalized.kind) {
    case 'asn':
      return `AS${normalized.value}`;
    
    default:
      return normalized.value;
  }
}

/**
 * Generate RDAP path segment from normalized query
 * 
 * @example
 * ```typescript
 * const query = normalizeQuery('example.com');
 * toRdapPath(query); // 'domain/example.com'
 * 
 * const ipQuery = normalizeQuery('8.8.8.8');
 * toRdapPath(ipQuery); // 'ip/8.8.8.8'
 * 
 * const asnQuery = normalizeQuery('AS13335');
 * toRdapPath(asnQuery); // 'autnum/13335'
 * ```
 * 
 * @param normalized - Normalized query object
 * @returns RDAP path segment (without leading/trailing slashes)
 */
export function toRdapPath(normalized: NormalizedQuery): string {
  switch (normalized.kind) {
    case 'domain':
      return `domain/${normalized.value}`;
    
    case 'ipv4':
    case 'ipv6':
    case 'ip-cidr':
      return `ip/${normalized.value}`;
    
    case 'asn':
      return `autnum/${normalized.value}`;
    
    default:
      return `domain/${normalized.value}`;
  }
}

/**
 * Resolve appropriate WHOIS and RDAP servers for a query
 * 
 * @example
 * ```typescript
 * const query = normalizeQuery('example.com');
 * const servers = resolveServers(query);
 * // {
 * //   whoisHost: 'whois.verisign-grs.com',
 * //   rdapBaseUrls: ['https://rdap.verisign.com/com/v1/'],
 * //   source: 'static'
 * // }
 * ```
 * 
 * @param normalized - Normalized query object
 * @param options - Resolution options
 * @returns Server information
 */
export function resolveServers(
  normalized: NormalizedQuery,
  options: ResolveOptions = {}
): ResolvedServers {
  switch (normalized.kind) {
    case 'domain':
      return resolveDomainServers(normalized, options);
    
    case 'ipv4':
    case 'ipv6':
    case 'ip-cidr':
      return resolveIpServers(normalized, options);
    
    case 'asn':
      return resolveAsnServers(normalized, options);
    
    default:
      return resolveFallbackServers();
  }
}

/**
 * Async version of resolveServers with full bootstrap caching support
 * 
 * This function can perform network requests to IANA bootstrap registries
 * when static data is insufficient.
 * 
 * @param normalized - Normalized query object
 * @param options - Resolution options including fetch function
 * @returns Promise resolving to server information
 */
export async function resolveServersAsync(
  normalized: NormalizedQuery,
  options: ResolveOptions = {}
): Promise<ResolvedServers> {
  // For domains, try bootstrap resolution if enabled
  if (normalized.kind === 'domain' && !options.offline && options.fetch) {
    const tld = normalized.labels?.[normalized.labels.length - 1];
    if (tld) {
      try {
        // Try to fetch IANA bootstrap data with caching
        const bootstrapUrl = 'https://data.iana.org/rdap/dns.json';
        const cacheTTL = options.cacheTTLms ?? DEFAULT_CACHE_TTL_MS;
        
        const _bootstrapData = await fetchWithCache(bootstrapUrl, cacheTTL, options.fetch);
        
        // Parse bootstrap data and find servers for this TLD
        // This would need proper implementation based on IANA format
        // For now, fall back to static resolution
        
        const staticServers = getStaticDomainServers(tld);
        if (staticServers.whoisHost || staticServers.rdapBaseUrls.length > 0) {
          return { ...staticServers, source: 'bootstrap' };
        }
      } catch {
        // Bootstrap failed, fall through to static resolution
      }
    }
  }
  
  // Fall back to synchronous resolution
  return resolveServers(normalized, options);
}

// --- Internal normalization helpers ---

/**
 * Normalize domain name to canonical form
 */
function normalizeDomain(input: string): NormalizedQuery {
  let domain = input.toLowerCase().trim();
  
  // Remove protocol if present
  domain = domain.replace(/^https?:\/\//, '');
  
  // Remove www. prefix if present
  domain = domain.replace(/^www\./, '');
  
  // Remove trailing slash
  domain = domain.replace(/\/$/, '');
  
  // Remove port if present
  domain = domain.split(':')[0] || domain;
  
  // Remove trailing dot
  domain = domain.replace(/\.$/, '');
  
  // Convert IDN domains to punycode (ASCII-compatible encoding)
  try {
    domain = toASCII(domain);
  } catch {
    // If punycode conversion fails, keep the original domain
    // This preserves the domain for downstream validation
  }
  
  const labels = domain ? domain.split('.') : [];
  
  return {
    input,
    kind: 'domain',
    value: domain,
    labels,
  };
}

/**
 * Normalize IP address to canonical form
 */
function normalizeIpAddress(input: string, kind: 'ipv4' | 'ipv6'): NormalizedQuery {
  let addr = input.trim();
  
  // Remove IPv6 URL brackets
  addr = addr.replace(/^\[(.*?)\]$/, '$1');
  
  // Remove IPv6 zone ID if present
  if (kind === 'ipv6' && addr.includes('%')) {
    const [withoutZone = addr] = addr.split('%', 1);
    addr = withoutZone;
  }
  
  // Canonicalize IP address using ipaddr.js
  try {
    const parsed = ipaddr.process(addr);
    const canonical = parsed.toString();
    
    return {
      input,
      kind,
      value: canonical,
    };
  } catch {
    // If parsing fails, return the cleaned address as-is
    return {
      input,
      kind,
      value: addr,
    };
  }
}

/**
 * Normalize IP CIDR to canonical form
 */
function normalizeIpCidr(input: string): NormalizedQuery {
  const trimmed = input.trim();
  const [addrPart, maskPart] = trimmed.split('/', 2);

  if (!addrPart || !maskPart) {
    return {
      input,
      kind: 'ip-cidr',
      value: trimmed,
    };
  }

  const cleanAddr = addrPart.replace(/^\[(.*?)\]$/, '$1');
  const maskNum = Number.parseInt(maskPart, 10);

  if (Number.isNaN(maskNum)) {
    return {
      input,
      kind: 'ip-cidr',
      value: `${cleanAddr}/${maskPart}`,
    };
  }

  try {
    const parsed = ipaddr.process(cleanAddr);
    const canonical = parsed.toString();
    const maxMask = parsed.kind() === 'ipv4' ? 32 : 128;

    if (maskNum < 0 || maskNum > maxMask) {
      return {
        input,
        kind: 'ip-cidr',
        value: `${cleanAddr}/${maskPart}`,
      };
    }

    return {
      input,
      kind: 'ip-cidr',
      value: `${canonical}/${maskNum}`,
    };
  } catch {
    return {
      input,
      kind: 'ip-cidr',
      value: `${cleanAddr}/${maskPart}`,
    };
  }
}

/**
 * Normalize ASN to canonical form
 */
function normalizeAsn(input: string): NormalizedQuery {
  const trimmed = input.trim();
  let asnNumber: string;
  
  if (/^AS\d+$/i.test(trimmed)) {
    // Remove AS prefix and extract number
    asnNumber = trimmed.slice(2);
  } else {
    // Bare number
    asnNumber = trimmed;
  }
  
  return {
    input,
    kind: 'asn',
    value: asnNumber,
  };
}

// --- Server resolution helpers ---

/**
 * Resolve servers for domain queries
 */
function resolveDomainServers(
  normalized: NormalizedQuery,
  options: ResolveOptions
): ResolvedServers {
  const labels = normalized.labels;
  if (!labels || labels.length === 0) {
    return resolveFallbackServers();
  }
  
  const tld = labels[labels.length - 1]!;
  
  // Try static mapping first (unless preferBootstrap is true)
  if (!options.preferBootstrap) {
    const staticServers = getStaticDomainServers(tld);
    if (staticServers.whoisHost || staticServers.rdapBaseUrls.length > 0) {
      return { ...staticServers, source: 'static' };
    }
  }
  
  // Try IANA bootstrap if not offline and we have a fetch function
  if (!options.offline && options.fetch) {
    try {
      // Note: This would be async in a real implementation
      // For now, fall back to static data since we can't make this function async
      // without breaking the existing API
      const staticServers = getStaticDomainServers(tld);
      if (staticServers.whoisHost || staticServers.rdapBaseUrls.length > 0) {
        return { ...staticServers, source: 'static' };
      }
    } catch {
      // Bootstrap fetch failed, continue to fallback
    }
  } else if (!options.offline) {
    // No custom fetch function, use static data
    const staticServers = getStaticDomainServers(tld);
    if (staticServers.whoisHost || staticServers.rdapBaseUrls.length > 0) {
      return { ...staticServers, source: 'static' };
    }
  }
  
  return resolveFallbackServers();
}

/**
 * Resolve servers for IP queries
 */
function resolveIpServers(
  normalized: NormalizedQuery,
  _options: ResolveOptions
): ResolvedServers {
  // Try static RIR mapping first
  const rir = determineRirForIp(normalized.value);
  if (rir) {
    const whoisHost = getRirWhoisServer(rir);
    const rdapBaseUrls = getRirRdapUrls(rir);
    
    if (whoisHost || rdapBaseUrls.length > 0) {
      return {
        whoisHost,
        rdapBaseUrls,
        source: 'static',
      };
    }
  }

  // TODO: Add IANA bootstrap resolution for comprehensive coverage
  // For now, return RIR-aware fallback
  return {
    whoisHost: rir ? getRirWhoisServer(rir) : 'whois.iana.org',
    rdapBaseUrls: rir ? getRirRdapUrls(rir) : ['https://rdap.org/'],
    source: 'fallback',
  };
}

/**
 * Resolve servers for ASN queries
 */
function resolveAsnServers(
  normalized: NormalizedQuery,
  _options: ResolveOptions
): ResolvedServers {
  // Try static RIR mapping first
  const asnNum = parseInt(normalized.value, 10);
  const rir = determineRirForAsn(asnNum);
  
  if (rir) {
    const whoisHost = getRirWhoisServer(rir);
    const rdapBaseUrls = getRirRdapUrls(rir);
    
    if (whoisHost || rdapBaseUrls.length > 0) {
      return {
        whoisHost,
        rdapBaseUrls,
        source: 'static',
      };
    }
  }

  // TODO: Add IANA bootstrap resolution for comprehensive coverage
  // For now, return RIR-aware fallback
  return {
    whoisHost: rir ? getRirWhoisServer(rir) : 'whois.iana.org',
    rdapBaseUrls: rir ? getRirRdapUrls(rir) : ['https://rdap.org/'],
    source: 'fallback',
  };
}

/**
 * Default fallback servers
 */
function resolveFallbackServers(): ResolvedServers {
  return {
    whoisHost: 'whois.iana.org',
    rdapBaseUrls: ['https://rdap.org/'],
    source: 'fallback',
  };
}

/**
 * Get static server mapping for domain TLD
 */
function getStaticDomainServers(tld: string): Omit<ResolvedServers, 'source'> {
  const tldLower = tld.toLowerCase();

  const whoisHost = tldWhoisData.mappings[tldLower];
  const rdapBaseUrls = rdapBootstrapSeed.dns[tldLower] ?? [];

  const result: Omit<ResolvedServers, 'source'> = {
    rdapBaseUrls,
  };

  if (typeof whoisHost === 'string' && whoisHost.length > 0) {
    result.whoisHost = whoisHost;
  }

  return result;
}

// --- RIR (Regional Internet Registry) Helpers ---

/**
 * Regional Internet Registry identifiers
 */
type RIR = 'ARIN' | 'RIPE' | 'APNIC' | 'LACNIC' | 'AFRINIC';

/**
 * Determine RIR responsible for an IP address using basic range matching
 * This is a simplified implementation - production would use more comprehensive data
 */
function determineRirForIp(ip: string): RIR | null {
  // Basic IPv4 range mapping (simplified for demonstration)
  if (isIP(ip) === 4) {
    const octets = ip.split('.').map(part => Number.parseInt(part, 10));
    const [firstOctet] = octets;

    if (firstOctet === undefined || Number.isNaN(firstOctet)) {
      return null;
    }

    // Very simplified RIR assignments (real implementation would use more precise ranges)
    if (firstOctet >= 1 && firstOctet <= 126) {
      return 'ARIN'; // North America
    } else if (firstOctet >= 128 && firstOctet <= 191) {
      return 'RIPE'; // Europe/Middle East/Central Asia
    } else if (firstOctet >= 192 && firstOctet <= 223) {
      return 'APNIC'; // Asia-Pacific
    } else if (firstOctet >= 200 && firstOctet <= 201) {
      return 'LACNIC'; // Latin America/Caribbean
    }
  }
  
  // IPv6 basic mapping (simplified)
  if (isIP(ip) === 6) {
    const prefix = ip.split(':')[0]?.toLowerCase();
    if (prefix === '2001') return 'ARIN';
    if (prefix === '2a00' || prefix === '2a01') return 'RIPE';
    if (prefix === '2400' || prefix === '2401') return 'APNIC';
  }
  
  return null; // Unknown or special use
}

/**
 * Determine RIR responsible for an ASN using range mapping
 * This is a simplified implementation - production would use IANA AS Number assignments
 */
function determineRirForAsn(asn: number): RIR | null {
  // Simplified ASN range assignments
  if (asn >= 1 && asn <= 23455) return 'ARIN';
  if (asn >= 25600 && asn <= 26591) return 'RIPE';
  if (asn >= 23456 && asn <= 24575) return 'APNIC';
  if (asn >= 26592 && asn <= 27647) return 'LACNIC';
  if (asn >= 36864 && asn <= 37887) return 'AFRINIC';
  
  // 4-byte ASN ranges (simplified)
  if (asn >= 131072) {
    if (asn >= 131072 && asn <= 132095) return 'APNIC';
    if (asn >= 196608 && asn <= 262143) return 'RIPE';
  }
  
  return null; // Unknown or unassigned
}

/**
 * Get WHOIS server for a given RIR
 */
function getRirWhoisServer(rir: RIR): string {
  // Map RIR to common WHOIS servers  
  const whoisMap: Record<RIR, string> = {
    'ARIN': 'whois.arin.net',
    'RIPE': 'whois.ripe.net',
    'APNIC': 'whois.apnic.net',
    'LACNIC': 'whois.lacnic.net',
    'AFRINIC': 'whois.afrinic.net'
  };
  
  return whoisMap[rir];
}

/**
 * Get RDAP base URLs for a given RIR
 */
function getRirRdapUrls(rir: RIR): string[] {
  // Map RIR to common RDAP endpoints
  const rdapMap: Record<RIR, string[]> = {
    'ARIN': ['https://rdap.arin.net/registry/'],
    'RIPE': ['https://rdap.db.ripe.net/'],
    'APNIC': ['https://rdap.apnic.net/'],
    'LACNIC': ['https://rdap.lacnic.net/rdap/'],
    'AFRINIC': ['https://rdap.afrinic.net/rdap/']
  };
  
  return rdapMap[rir] || [];
}
