/**
 * TLD Eligibility Checker
 * 
 * This module provides functionality to determine RDAP and WHOIS availability
 * for domains by consulting the TLD index and handling compound TLDs properly.
 */

import { 
  TLD_INDEX, 
  getTLDServer, 
  isSupportedTld,
  type TLD,
  type TldRecord 
} from '../tlds/index.js';
import type { 
  TldEligibility, 
  DomainInfo, 
  QueryInfo, 
  TransportProtocol 
} from './types.js';

// ============================================================================
// Domain and TLD Extraction
// ============================================================================

/**
 * Known compound TLDs that require special handling
 * These are ordered by length (longest first) for proper matching
 */
const COMPOUND_TLDS = [
  // UK compound TLDs
  'co.uk', 'ac.uk', 'gov.uk', 'ltd.uk', 'me.uk', 'net.uk', 'nhs.uk',
  'org.uk', 'plc.uk', 'police.uk', 'sch.uk',
  
  // Other common compound TLDs
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.jp', 'ac.jp', 'ad.jp', 'ed.jp', 'go.jp', 'gr.jp', 'lg.jp', 'ne.jp', 'or.jp',
  'co.nz', 'net.nz', 'org.nz', 'ac.nz', 'govt.nz', 'geek.nz', 'gen.nz', 'kiwi.nz', 'maori.nz', 'mil.nz', 'school.nz',
  'com.br', 'net.br', 'org.br', 'gov.br', 'edu.br', 'mil.br',
  'co.za', 'net.za', 'org.za', 'gov.za', 'edu.za', 'mil.za', 'nom.za',
  'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'mil.cn', 'ac.cn',
  'com.ar', 'net.ar', 'org.ar', 'gov.ar', 'edu.ar', 'mil.ar',
  'co.in', 'net.in', 'org.in', 'gov.in', 'edu.in', 'mil.in', 'ac.in', 'firm.in', 'gen.in', 'ind.in', 'nic.in', 'res.in',
  
  // French territories
  'com.fr', 'asso.fr', 'nom.fr', 'prd.fr', 'presse.fr', 'tm.fr', 'aeroport.fr', 'avocat.fr',
  
  // Add more as needed...
].sort((a, b) => b.length - a.length); // Longest first

/**
 * Extract TLD from a domain, handling compound TLDs correctly
 * @param domain - Domain name to extract TLD from
 * @returns Extracted TLD or null if invalid
 */
export function extractTld(domain: string): string | null {
  if (!domain || typeof domain !== 'string') {
    return null;
  }

  // Normalize domain
  const normalized = normalizeDomain(domain);
  if (!normalized) {
    return null;
  }

  // Try compound TLDs first (longest match wins)
  for (const compoundTld of COMPOUND_TLDS) {
    if (normalized.endsWith('.' + compoundTld) || normalized === compoundTld) {
      return compoundTld;
    }
  }

  // Fall back to simple TLD extraction
  const parts = normalized.split('.');
  if (parts.length < 2) {
    return null;
  }

  const simpleTld = parts[parts.length - 1];
  
  // Check if it's a supported TLD
  if (isSupportedTld(simpleTld)) {
    return simpleTld;
  }

  return simpleTld; // Return even if not in our index - might be new
}

/**
 * Normalize a domain name for consistent processing
 * @param domain - Raw domain input
 * @returns Normalized domain or null if invalid
 */
export function normalizeDomain(domain: string): string | null {
  if (!domain || typeof domain !== 'string') {
    return null;
  }

  let normalized = domain.trim().toLowerCase();

  // Remove protocol if present
  normalized = normalized.replace(/^https?:\/\//, '');
  
  // Remove www. prefix
  normalized = normalized.replace(/^www\./, '');
  
  // Remove trailing slash and port
  normalized = normalized.replace(/\/.*$/, '');
  normalized = normalized.replace(/:\d+$/, '');
  
  // Remove trailing dots
  normalized = normalized.replace(/\.+$/, '');
  
  // Basic validation - should contain at least one dot and valid characters
  if (!normalized.includes('.') || !/^[a-z0-9.-]+$/.test(normalized)) {
    return null;
  }
  
  // Check for consecutive dots or invalid patterns
  if (normalized.includes('..') || normalized.startsWith('.') || normalized.endsWith('.')) {
    return null;
  }

  return normalized;
}

/**
 * Extract comprehensive domain information
 * @param domain - Domain to analyze
 * @returns Domain information object
 */
export function extractDomainInfo(domain: string): DomainInfo | null {
  const normalized = normalizeDomain(domain);
  if (!normalized) {
    return null;
  }

  const tld = extractTld(normalized);
  if (!tld) {
    return null;
  }

  const labels = normalized.split('.');
  const isInternationalized = /[^\x00-\x7F]/.test(domain) || domain.includes('xn--');

  return {
    domain: normalized,
    tld,
    labels,
    isValid: true,
    isInternationalized,
  };
}

/**
 * Classify and normalize a query
 * @param query - Raw query input
 * @returns Query information
 */
export function classifyQuery(query: string): QueryInfo {
  const trimmed = query.trim();
  
  // Check for IPv4
  const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(trimmed)) {
    return {
      query,
      type: 'ipv4',
      normalized: trimmed,
    };
  }
  
  // Check for IPv6
  const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::(ffff:)?([0-9a-fA-F]{1,4}:)*[0-9a-fA-F]{1,4}$/;
  if (ipv6Regex.test(trimmed) || (trimmed.includes(':') && trimmed.split(':').length > 2)) {
    return {
      query,
      type: 'ipv6',
      normalized: trimmed,
    };
  }
  
  // Check for ASN
  const asnRegex = /^AS\d+$/i;
  if (asnRegex.test(trimmed) || /^\d+$/.test(trimmed)) {
    return {
      query,
      type: 'asn',
      normalized: trimmed.toUpperCase().startsWith('AS') ? trimmed.toUpperCase() : `AS${trimmed}`,
    };
  }
  
  // Check for domain
  const domainInfo = extractDomainInfo(trimmed);
  if (domainInfo) {
    return {
      query,
      type: 'domain',
      normalized: domainInfo.domain,
      domainInfo,
    };
  }
  
  return {
    query,
    type: 'unknown',
    normalized: trimmed,
  };
}

// ============================================================================
// TLD Eligibility Determination
// ============================================================================

/**
 * Check TLD eligibility and determine transport availability
 * @param domain - Domain name to check
 * @returns TLD eligibility information
 */
export function checkTldEligibility(domain: string): TldEligibility {
  const domainInfo = extractDomainInfo(domain);
  
  if (!domainInfo) {
    // Return empty eligibility for invalid domains
    return createEmptyEligibility(domain, 'unknown');
  }

  const tld = domainInfo.tld;
  const record = getTLDServer(tld);
  
  if (!record) {
    // TLD not in our index - return fallback eligibility
    return createFallbackEligibility(tld);
  }

  return createEligibilityFromRecord(tld, record);
}

/**
 * Create eligibility info for unsupported/unknown TLDs
 * @param domain - Original domain query
 * @param tld - Extracted TLD (or 'unknown')
 * @returns Fallback eligibility
 */
function createEmptyEligibility(domain: string, tld: string): TldEligibility {
  return {
    tld,
    rdapAvailable: false,
    rdapEndpoints: [],
    whoisAvailable: false,
    whoisServers: [],
    fallbackOrder: ['metadata'], // Only metadata as last resort
    specialHandling: {
      notes: `TLD ${tld} not recognized or invalid domain format`,
    },
  };
}

/**
 * Create fallback eligibility for TLDs not in our index
 * @param tld - TLD that's not in the index
 * @returns Fallback eligibility with generic servers
 */
function createFallbackEligibility(tld: string): TldEligibility {
  return {
    tld,
    rdapAvailable: true, // Try RDAP aggregator
    rdapEndpoints: [
      'https://rdap.org',           // RDAP.org aggregator
      'https://rdap.iana.org',     // IANA RDAP
    ],
    whoisAvailable: true, // Try IANA fallback
    whoisServers: [
      'whois.iana.org',  // IANA WHOIS for TLD info
    ],
    fallbackOrder: ['rdap', 'whois', 'metadata'],
    specialHandling: {
      notes: `TLD ${tld} not in local index - using fallback servers`,
    },
  };
}

/**
 * Create eligibility info from a TLD record
 * @param tld - The TLD
 * @param record - TLD record from the index
 * @returns Eligibility information
 */
function createEligibilityFromRecord(tld: string, record: TldRecord): TldEligibility {
  const rdapEndpoints = record.rdap ? [...record.rdap] : [];
  const whoisServers = record.whois ? [...record.whois] : [];
  
  const rdapAvailable = rdapEndpoints.length > 0;
  const whoisAvailable = whoisServers.length > 0;
  
  // Determine fallback order based on availability
  const fallbackOrder: TransportProtocol[] = [];
  
  if (rdapAvailable) {
    fallbackOrder.push('rdap');
  }
  
  if (whoisAvailable) {
    fallbackOrder.push('whois');
  }
  
  // Always add metadata as final fallback
  fallbackOrder.push('metadata');
  
  // Check for special handling requirements
  const specialHandling = getSpecialHandling(tld, record);
  
  return {
    tld,
    rdapAvailable,
    rdapEndpoints,
    whoisAvailable,
    whoisServers,
    fallbackOrder,
    specialHandling,
  };
}

/**
 * Determine if a TLD requires special handling
 * @param tld - The TLD
 * @param record - TLD record from the index
 * @returns Special handling info or undefined
 */
function getSpecialHandling(tld: string, record: TldRecord): TldEligibility['specialHandling'] {
  // Check for known special cases
  const specialCases: Record<string, TldEligibility['specialHandling']> = {
    // German registry requires special query format
    'de': {
      queryFormat: '-T dn,ace %s',
      notes: 'German registry requires special query format',
    },
    
    // Danish registry
    'dk': {
      queryFormat: '--show-handles %s',
      notes: 'Danish registry requires handle display flag',
    },
    
    // Some registries are rate limited
    'cn': {
      rateLimited: true,
      notes: 'Chinese registry has strict rate limiting',
    },
    
    // UK has complex subdomain structure
    'uk': {
      notes: 'UK has complex subdomain structure, use specific subdomain TLDs when possible',
    },
  };
  
  return specialCases[tld];
}

// ============================================================================
// Eligibility Utilities
// ============================================================================

/**
 * Get the best transport protocol for a given eligibility
 * @param eligibility - TLD eligibility information
 * @param preferRdap - Whether to prefer RDAP over WHOIS
 * @returns Best transport protocol to try first
 */
export function getBestTransport(
  eligibility: TldEligibility, 
  preferRdap = true
): TransportProtocol | null {
  if (eligibility.fallbackOrder.length === 0) {
    return null;
  }
  
  if (!preferRdap) {
    // If not preferring RDAP, try to put WHOIS first
    const whoisIndex = eligibility.fallbackOrder.indexOf('whois');
    if (whoisIndex !== -1) {
      return 'whois';
    }
  }
  
  return eligibility.fallbackOrder[0];
}

/**
 * Get fallback order with custom preferences applied
 * @param eligibility - TLD eligibility information
 * @param customOrder - Custom fallback order to apply
 * @returns Effective fallback order
 */
export function getEffectiveFallbackOrder(
  eligibility: TldEligibility,
  customOrder?: TransportProtocol[]
): TransportProtocol[] {
  if (customOrder) {
    // Filter custom order to only include available transports
    return customOrder.filter(protocol => 
      eligibility.fallbackOrder.includes(protocol)
    );
  }
  
  return eligibility.fallbackOrder;
}

/**
 * Check if a TLD supports a specific transport
 * @param eligibility - TLD eligibility information
 * @param transport - Transport to check
 * @returns Whether the transport is supported
 */
export function supportsTransport(
  eligibility: TldEligibility,
  transport: TransportProtocol
): boolean {
  switch (transport) {
    case 'rdap':
      return eligibility.rdapAvailable;
    case 'whois':
      return eligibility.whoisAvailable;
    case 'metadata':
      return true; // Metadata is always available as fallback
    default:
      return false;
  }
}

/**
 * Get servers/endpoints for a specific transport
 * @param eligibility - TLD eligibility information
 * @param transport - Transport protocol
 * @returns Array of servers/endpoints
 */
export function getTransportEndpoints(
  eligibility: TldEligibility,
  transport: TransportProtocol
): string[] {
  switch (transport) {
    case 'rdap':
      return eligibility.rdapEndpoints;
    case 'whois':
      return eligibility.whoisServers;
    case 'metadata':
      return [
        'https://whois.domaintools.com',
        'https://api.hackertarget.com/whois',
      ]; // Generic metadata endpoints
    default:
      return [];
  }
}

// ============================================================================
// Batch Processing
// ============================================================================

/**
 * Check eligibility for multiple domains efficiently
 * @param domains - Array of domains to check
 * @returns Map of domain to eligibility
 */
export function batchCheckEligibility(domains: string[]): Map<string, TldEligibility> {
  const results = new Map<string, TldEligibility>();
  
  for (const domain of domains) {
    results.set(domain, checkTldEligibility(domain));
  }
  
  return results;
}

/**
 * Get unique TLDs from a list of domains
 * @param domains - Array of domains
 * @returns Set of unique TLDs found
 */
export function extractUniqueTlds(domains: string[]): Set<string> {
  const tlds = new Set<string>();
  
  for (const domain of domains) {
    const tld = extractTld(domain);
    if (tld) {
      tlds.add(tld);
    }
  }
  
  return tlds;
}

// ============================================================================
// Validation
// ============================================================================

/**
 * Validate that an eligibility object is properly formed
 * @param eligibility - Eligibility to validate
 * @returns Validation errors (empty array if valid)
 */
export function validateEligibility(eligibility: TldEligibility): string[] {
  const errors: string[] = [];
  
  if (!eligibility.tld) {
    errors.push('Missing TLD');
  }
  
  if (eligibility.rdapAvailable && eligibility.rdapEndpoints.length === 0) {
    errors.push('RDAP marked as available but no endpoints provided');
  }
  
  if (eligibility.whoisAvailable && eligibility.whoisServers.length === 0) {
    errors.push('WHOIS marked as available but no servers provided');
  }
  
  if (eligibility.fallbackOrder.length === 0) {
    errors.push('No fallback order specified');
  }
  
  // Validate endpoint URLs
  for (const endpoint of eligibility.rdapEndpoints) {
    try {
      new URL(endpoint);
    } catch {
      errors.push(`Invalid RDAP endpoint URL: ${endpoint}`);
    }
  }
  
  return errors;
}