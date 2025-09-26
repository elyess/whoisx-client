/**
 * IANA TLD List and RDAP Bootstrap Source Fetchers
 * 
 * Fetches authoritative TLD data from IANA including:
 * - Official TLD list from tlds-alpha-by-domain.txt
 * - RDAP Bootstrap registry from dns.json
 */

import { fetchWithCache, type FetchOptions } from '../fetch.js';

/**
 * IANA TLD list entry (simple string format)
 */
export interface IanaTld {
  tld: string;
  retrievedAt: string;
  sourceUrl: string;
}

/**
 * RDAP Bootstrap service entry
 */
export interface RdapBootstrapService {
  /** TLD patterns covered by this service */
  patterns: string[];
  
  /** RDAP base URLs for this service */
  baseUrls: string[];
  
  /** Additional service metadata */
  metadata?: {
    description?: string;
    publication?: string;
    version?: string;
  };
}

/**
 * RDAP Bootstrap registry structure
 */
export interface RdapBootstrapRegistry {
  /** Registry version */
  version: string;
  
  /** Publication date */
  publication: string;
  
  /** Registry description */
  description: string;
  
  /** Service entries */
  services: RdapBootstrapService[];
  
  /** Metadata about the fetch */
  retrievedAt: string;
  sourceUrl: string;
}

// IANA data source URLs
const IANA_TLD_LIST_URL = 'https://data.iana.org/TLD/tlds-alpha-by-domain.txt';
const IANA_RDAP_BOOTSTRAP_URL = 'https://data.iana.org/rdap/dns.json';

/**
 * Fetch official IANA TLD list
 */
export async function fetchIanaTldList(options: FetchOptions = {}): Promise<IanaTld[]> {
  console.log('Fetching IANA TLD list...');
  
  const result = await fetchWithCache(IANA_TLD_LIST_URL, {
    ...options,
    headers: {
      'Accept': 'text/plain',
      ...options.headers,
    },
  });
  
  const lines = result.data.split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#')); // Remove comments and empty lines
  
  const tlds: IanaTld[] = lines.map(tld => ({
    tld: tld.toLowerCase(),
    retrievedAt: new Date().toISOString(),
    sourceUrl: IANA_TLD_LIST_URL,
  }));
  
  console.log(`Retrieved ${tlds.length} TLDs from IANA${result.fromCache ? ' (cached)' : ''}`);
  
  return tlds;
}

/**
 * Fetch IANA RDAP Bootstrap registry
 */
export async function fetchRdapBootstrap(options: FetchOptions = {}): Promise<RdapBootstrapRegistry> {
  console.log('Fetching IANA RDAP Bootstrap registry...');
  
  const result = await fetchWithCache(IANA_RDAP_BOOTSTRAP_URL, {
    ...options,
    headers: {
      'Accept': 'application/json',
      ...options.headers,
    },
  });
  
  let bootstrap: any;
  try {
    bootstrap = JSON.parse(result.data);
  } catch (error) {
    throw new Error(`Invalid JSON in RDAP bootstrap: ${error}`);
  }
  
  // Validate bootstrap structure
  if (!bootstrap.services || !Array.isArray(bootstrap.services)) {
    throw new Error('Invalid RDAP bootstrap format: missing services array');
  }
  
  const services: RdapBootstrapService[] = [];
  
  for (const serviceEntry of bootstrap.services) {
    if (!Array.isArray(serviceEntry) || serviceEntry.length < 2) {
      console.warn('Skipping invalid RDAP service entry:', serviceEntry);
      continue;
    }
    
    const [patterns, baseUrls, metadata] = serviceEntry;
    
    if (!Array.isArray(patterns) || !Array.isArray(baseUrls)) {
      console.warn('Skipping RDAP service with invalid patterns/URLs:', serviceEntry);
      continue;
    }
    
    services.push({
      patterns: patterns.map((p: string) => p.toLowerCase()),
      baseUrls: baseUrls.filter((url: string) => typeof url === 'string' && url.startsWith('http')),
      metadata: metadata || {},
    });
  }
  
  const registry: RdapBootstrapRegistry = {
    version: bootstrap.version || '1.0',
    publication: bootstrap.publication || new Date().toISOString(),
    description: bootstrap.description || 'RDAP Bootstrap Registry',
    services,
    retrievedAt: new Date().toISOString(),
    sourceUrl: IANA_RDAP_BOOTSTRAP_URL,
  };
  
  console.log(`Retrieved ${services.length} RDAP services from IANA${result.fromCache ? ' (cached)' : ''}`);
  
  return registry;
}

/**
 * Get RDAP services for a specific TLD
 */
export function getRdapServicesForTld(registry: RdapBootstrapRegistry, tld: string): RdapBootstrapService[] {
  const normalizedTld = tld.toLowerCase();
  
  return registry.services.filter(service => 
    service.patterns.some(pattern => {
      // Handle exact matches and wildcard patterns
      if (pattern === normalizedTld) {
        return true;
      }
      
      // Handle patterns like "*.example"
      if (pattern.startsWith('*.')) {
        const suffix = pattern.slice(2);
        return normalizedTld.endsWith(`.${  suffix}`) || normalizedTld === suffix;
      }
      
      // Handle patterns with wildcards
      if (pattern.includes('*')) {
        const regex = new RegExp(`^${  pattern.replace(/\*/g, '.*')  }$`);
        return regex.test(normalizedTld);
      }
      
      return false;
    })
  );
}

/**
 * Validate TLD format
 */
export function isValidTld(tld: string): boolean {
  // Basic TLD validation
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
 * Get TLD classification based on patterns and known lists
 */
export function classifyTld(tld: string): 'gtld' | 'cctld' | 'sponsored' | 'infrastructure' {
  const normalizedTld = tld.toLowerCase();
  
  // Infrastructure TLDs
  if (['arpa'].includes(normalizedTld)) {
    return 'infrastructure';
  }
  
  // Country code TLDs (two letters)
  if (normalizedTld.length === 2 && /^[a-z]{2}$/.test(normalizedTld)) {
    return 'cctld';
  }
  
  // Known sponsored TLDs
  const sponsoredTlds = new Set([
    'aero', 'asia', 'cat', 'coop', 'edu', 'gov', 'int', 'jobs', 
    'mil', 'mobi', 'museum', 'name', 'post', 'tel', 'travel'
  ]);
  
  if (sponsoredTlds.has(normalizedTld)) {
    return 'sponsored';
  }
  
  // Everything else is likely a gTLD
  return 'gtld';
}

/**
 * Fetch both IANA TLD list and RDAP bootstrap data
 */
export async function fetchAllIanaData(options: FetchOptions = {}): Promise<{
  tlds: IanaTld[];
  rdapRegistry: RdapBootstrapRegistry;
}> {
  console.log('Fetching all IANA data sources...');
  
  // Fetch both sources in parallel
  const [tlds, rdapRegistry] = await Promise.all([
    fetchIanaTldList(options),
    fetchRdapBootstrap(options),
  ]);
  
  console.log(`Fetched ${tlds.length} TLDs and ${rdapRegistry.services.length} RDAP services from IANA`);
  
  return { tlds, rdapRegistry };
}

/**
 * Combine IANA data with RDAP mappings
 */
export function combineIanaData(tlds: IanaTld[], rdapRegistry: RdapBootstrapRegistry): Array<{
  tld: string;
  classification: 'gtld' | 'cctld' | 'sponsored' | 'infrastructure';
  rdapServices: RdapBootstrapService[];
  retrievedAt: string;
  sources: string[];
}> {
  return tlds
    .filter(tld => isValidTld(tld.tld))
    .map(tld => ({
      tld: tld.tld,
      classification: classifyTld(tld.tld),
      rdapServices: getRdapServicesForTld(rdapRegistry, tld.tld),
      retrievedAt: tld.retrievedAt,
      sources: [tld.sourceUrl, rdapRegistry.sourceUrl],
    }));
}