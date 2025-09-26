/**
 * Community WHOIS Server Sources
 * 
 * Fetches WHOIS server data from community-maintained sources including:
 * - whois-server-list repository
 * - weppos whois-servers dataset
 * - Other curated community sources
 */

import { fetchWithCache, type FetchOptions } from '../fetch.js';

/**
 * Community WHOIS server entry
 */
export interface CommunityWhoisServer {
  tld: string;
  host: string;
  port: number;
  rateLimitMs?: number;
  timeoutMs?: number;
  encoding?: string;
  notes?: string;
  supportsReferrals?: boolean;
  retrievedAt: string;
  sourceUrl: string;
  sourceName: string;
}

/**
 * Raw community source data structure
 */
interface CommunitySourceEntry {
  [tld: string]: {
    host?: string;
    server?: string;
    whois_server?: string;
    port?: number | string;
    timeout?: number | string;
    rate_limit?: number | string;
    encoding?: string;
    referrals?: boolean | string;
    notes?: string;
  };
}

// Community source URLs
const COMMUNITY_SOURCES = [
  {
    name: 'whois-server-list',
    url: 'https://raw.githubusercontent.com/whois-server-list/whois-server-list/master/whois.json',
    type: 'json' as const,
  },
  {
    name: 'weppos-whois-servers', 
    url: 'https://raw.githubusercontent.com/weppos/whois/master/data/tld.json',
    type: 'json' as const,
  },
  {
    name: 'iana-whois-servers',
    url: 'https://raw.githubusercontent.com/davidc/whoisd/master/tlds.txt',
    type: 'text' as const,
  },
] as const;

/**
 * Fetch all community WHOIS server sources
 */
export async function fetchCommunityWhoisServers(options: FetchOptions = {}): Promise<CommunityWhoisServer[]> {
  console.log('Fetching community WHOIS server sources...');
  
  const allServers: CommunityWhoisServer[] = [];
  
  for (const source of COMMUNITY_SOURCES) {
    try {
      console.log(`Fetching ${source.name} from ${source.url}...`);
      
      const result = await fetchWithCache(source.url, {
        ...options,
        headers: {
          'Accept': source.type === 'json' ? 'application/json' : 'text/plain',
          ...options.headers,
        },
      });
      
      const servers = await parseCommunitySource(source, result.data);
      allServers.push(...servers);
      
      console.log(`Retrieved ${servers.length} servers from ${source.name}${result.fromCache ? ' (cached)' : ''}`);
      
    } catch (error) {
      console.warn(`Failed to fetch ${source.name}:`, error);
      // Continue with other sources
    }
  }
  
  // Deduplicate servers by TLD, preferring entries with more complete data
  const serversByTld = new Map<string, CommunityWhoisServer>();
  
  for (const server of allServers) {
    const existing = serversByTld.get(server.tld);
    if (!existing || isMoreComplete(server, existing)) {
      serversByTld.set(server.tld, server);
    }
  }
  
  const uniqueServers = Array.from(serversByTld.values());
  console.log(`Total unique community servers: ${uniqueServers.length}`);
  
  return uniqueServers;
}

/**
 * Parse community source data
 */
async function parseCommunitySource(
  source: typeof COMMUNITY_SOURCES[number], 
  data: string
): Promise<CommunityWhoisServer[]> {
  const servers: CommunityWhoisServer[] = [];
  const retrievedAt = new Date().toISOString();
  
  if (source.type === 'json') {
    let parsed: any;
    try {
      parsed = JSON.parse(data);
    } catch (error) {
      throw new Error(`Invalid JSON from ${source.name}: ${error}`);
    }
    
    // Handle different JSON structures
    const entries: CommunitySourceEntry = 
      source.name === 'weppos-whois-servers' ? parsed :
      source.name === 'whois-server-list' ? parsed :
      parsed;
    
    for (const [tld, config] of Object.entries(entries)) {
      if (!config || typeof config !== 'object') continue;
      
      const normalizedTld = tld.toLowerCase().replace(/^\./, '');
      if (!isValidTld(normalizedTld)) continue;
      
      const host = extractHost(config);
      if (!host) continue;
      
      servers.push({
        tld: normalizedTld,
        host,
        port: extractPort(config),
        rateLimitMs: extractRateLimit(config) || 1000,
        timeoutMs: extractTimeout(config) || 10000,
        encoding: config.encoding || 'utf-8',
        notes: config.notes || '',
        supportsReferrals: extractReferrals(config) || false,
        retrievedAt,
        sourceUrl: source.url,
        sourceName: source.name,
      });
    }
    
  } else if (source.type === 'text') {
    // Parse simple text format (e.g., "com whois.verisign-grs.com")
    const lines = data.split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#'));
    
    for (const line of lines) {
      const parts = line.split(/\s+/);
      if (parts.length < 2) continue;
      
      const tld = parts[0]?.toLowerCase().replace(/^\./, '') || '';
      const host = parts[1] || '';
      
      if (!isValidTld(tld) || !host) continue;
      
      servers.push({
        tld,
        host,
        port: 43, // Default WHOIS port
        timeoutMs: 10000, // Default timeout
        retrievedAt,
        sourceUrl: source.url,
        sourceName: source.name,
      });
    }
  }
  
  return servers;
}

/**
 * Extract host from various config formats
 */
function extractHost(config: any): string | null {
  const hostFields = ['host', 'server', 'whois_server', 'whois', 'hostname'];
  
  for (const field of hostFields) {
    if (config[field] && typeof config[field] === 'string') {
      let host = config[field].trim();
      
      // Remove protocol if present
      host = host.replace(/^https?:\/\//, '');
      
      // Remove path if present
      host = host?.split('/')[0] || '';
      
      // Remove port if present in hostname
      host = host?.split(':')[0] || '';
      
      if (host && isValidHostname(host)) {
        return host;
      }
    }
  }
  
  return null;
}

/**
 * Extract port from config
 */
function extractPort(config: any): number {
  const portFields = ['port', 'whois_port'];
  
  for (const field of portFields) {
    if (config[field] !== undefined) {
      const port = parseInt(String(config[field]), 10);
      if (port > 0 && port <= 65535) {
        return port;
      }
    }
  }
  
  return 43; // Default WHOIS port
}

/**
 * Extract rate limit from config
 */
function extractRateLimit(config: any): number | undefined {
  const rateLimitFields = ['rate_limit', 'rateLimit', 'delay', 'throttle'];
  
  for (const field of rateLimitFields) {
    if (config[field] !== undefined) {
      const rateLimit = parseInt(String(config[field]), 10);
      if (rateLimit > 0) {
        return rateLimit;
      }
    }
  }
  
  return undefined;
}

/**
 * Extract timeout from config
 */
function extractTimeout(config: any): number | undefined {
  const timeoutFields = ['timeout', 'connect_timeout', 'read_timeout'];
  
  for (const field of timeoutFields) {
    if (config[field] !== undefined) {
      const timeout = parseInt(String(config[field]), 10);
      if (timeout > 0) {
        return timeout;
      }
    }
  }
  
  return undefined;
}

/**
 * Extract referrals support from config
 */
function extractReferrals(config: any): boolean | undefined {
  const referralFields = ['referrals', 'supports_referrals', 'followReferrals'];
  
  for (const field of referralFields) {
    if (config[field] !== undefined) {
      if (typeof config[field] === 'boolean') {
        return config[field];
      }
      const str = String(config[field]).toLowerCase();
      if (str === 'true' || str === '1' || str === 'yes') {
        return true;
      }
      if (str === 'false' || str === '0' || str === 'no') {
        return false;
      }
    }
  }
  
  return undefined;
}

/**
 * Check if one server entry is more complete than another
 */
function isMoreComplete(a: CommunityWhoisServer, b: CommunityWhoisServer): boolean {
  let scoreA = 0;
  let scoreB = 0;
  
  // Score based on available metadata
  if (a.rateLimitMs !== undefined) scoreA++;
  if (a.timeoutMs !== undefined) scoreA++;
  if (a.encoding !== undefined) scoreA++;
  if (a.notes !== undefined) scoreA++;
  if (a.supportsReferrals !== undefined) scoreA++;
  
  if (b.rateLimitMs !== undefined) scoreB++;
  if (b.timeoutMs !== undefined) scoreB++;
  if (b.encoding !== undefined) scoreB++;
  if (b.notes !== undefined) scoreB++;
  if (b.supportsReferrals !== undefined) scoreB++;
  
  return scoreA > scoreB;
}

/**
 * Validate TLD format
 */
function isValidTld(tld: string): boolean {
  const tldPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  const normalizedTld = tld.toLowerCase().trim();
  
  return (
    normalizedTld.length >= 2 &&
    normalizedTld.length <= 63 &&
    tldPattern.test(normalizedTld) &&
    !normalizedTld.startsWith('-') &&
    !normalizedTld.endsWith('-') &&
    !normalizedTld.includes('--')
  );
}

/**
 * Validate hostname format
 */
function isValidHostname(hostname: string): boolean {
  if (!hostname || hostname.length > 253) return false;
  
  const hostnamePattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/i;
  
  return hostnamePattern.test(hostname) && 
         !hostname.includes('..') &&
         !hostname.startsWith('.') &&
         !hostname.endsWith('.');
}

/**
 * Get community servers for specific TLDs
 */
export function filterCommunityServers(
  servers: CommunityWhoisServer[], 
  tlds: string[]
): CommunityWhoisServer[] {
  const tldSet = new Set(tlds.map(tld => tld.toLowerCase()));
  return servers.filter(server => tldSet.has(server.tld));
}

/**
 * Get statistics about community sources
 */
export function getCommunitySourceStats(servers: CommunityWhoisServer[]): {
  totalServers: number;
  sourceBreakdown: Record<string, number>;
  tldsWithMetadata: {
    rateLimit: number;
    timeout: number;
    encoding: number;
    referrals: number;
    notes: number;
  };
} {
  const sourceBreakdown: Record<string, number> = {};
  let withRateLimit = 0;
  let withTimeout = 0;
  let withEncoding = 0;
  let withReferrals = 0;
  let withNotes = 0;
  
  for (const server of servers) {
    sourceBreakdown[server.sourceName] = (sourceBreakdown[server.sourceName] || 0) + 1;
    
    if (server.rateLimitMs !== undefined) withRateLimit++;
    if (server.timeoutMs !== undefined) withTimeout++;
    if (server.encoding !== undefined) withEncoding++;
    if (server.supportsReferrals !== undefined) withReferrals++;
    if (server.notes !== undefined) withNotes++;
  }
  
  return {
    totalServers: servers.length,
    sourceBreakdown,
    tldsWithMetadata: {
      rateLimit: withRateLimit,
      timeout: withTimeout,
      encoding: withEncoding,
      referrals: withReferrals,
      notes: withNotes,
    },
  };
}