/**
 * Data Normalization Module
 * 
 * Converts raw source data from IANA, RDAP Bootstrap, and community sources
 * into the unified TldService schema with proper SourceInfo metadata.
 */

import type { TldService, SourceOrigin, SourceInfo, RdapMetadata, RetryPolicy, VerificationStatus } from '../schema.js';
import { 
  DEFAULT_RETRY_POLICY, 
  DEFAULT_TIMEOUT_MS, 
  DEFAULT_WHOIS_PORT,
  SOURCE_PRIORITIES,
  INITIAL_RELIABILITY_SCORES,
} from '../schema.js';

import type { CommunityWhoisServer } from './sources/community.js';
import type { IanaTld, RdapBootstrapRegistry, RdapBootstrapService } from './sources/iana.js';

// Re-export for compatibility with tests
export { DEFAULT_RETRY_POLICY } from '../schema.js';

/**
 * Normalized TLD entry with services from all sources
 */
export interface NormalizedTld {
  tld: string;
  services: TldService[];
  lastUpdated: string;
}

/**
 * Normalization options
 */
export interface NormalizationOptions {
  /** Whether to include debug information in notes */
  includeDebugNotes?: boolean;
  
  /** Custom timeout override */
  defaultTimeout?: number;
  
  /** Custom retry policy override */
  defaultRetryPolicy?: RetryPolicy;
}

// Type aliases for test compatibility
export interface IanaTldData {
  tlds: string[];
  fetchedAt: string;
}

export interface IanaRdapData {
  version: string;
  services: Array<[string[], string[]]>;
  description: string;
  publication: string;
  fetchedAt: string;
}

export interface CommunityWhoisData {
  tld: string;
  host: string;
  port?: number;
  notes?: string;
  source?: string;
}

/**
 * Normalize IANA TLD data (without services)
 */
export function normalizeIanaTlds(input: IanaTldData, options: NormalizationOptions = {}): Map<string, NormalizedTld> {
  const normalized = new Map<string, NormalizedTld>();
  
  for (const tld of input.tlds) {
    normalized.set(tld.toLowerCase(), {
      tld: tld.toLowerCase(),
      services: [], // Will be populated by RDAP and community sources
      lastUpdated: input.fetchedAt,
    });
  }
  
  return normalized;
}

/**
 * Create RDAP services from RDAP Bootstrap registry
 */
export function createRdapServices(
  registry: RdapBootstrapRegistry, 
  tld: string,
  options: NormalizationOptions = {}
): TldService[] {
  const services: TldService[] = [];
  const retrievedAt = registry.retrievedAt;
  
  // Find RDAP services for this TLD
  const rdapServices = registry.services.filter(service =>
    service.patterns.some(pattern => matchesPattern(tld, pattern))
  );
  
  for (const rdapService of rdapServices) {
    for (const [index, baseUrl] of rdapService.baseUrls.entries()) {
      const serviceId = `rdap-${tld}-${index}`;
      
      // Parse base URL to extract host
      let host: string;
      try {
        const url = new URL(baseUrl);
        host = url.origin + url.pathname.replace(/\/$/, ''); // Keep path, remove trailing slash
      } catch {
        // If URL parsing fails, use as-is
        host = baseUrl;
      }
      
      const rdapMetadata: RdapMetadata = {
        baseUrl,
        rdapConformance: ['rdap_level_0'], // Default conformance level
        helpUrls: [],
        notices: [],
        supportsSearch: false, // Conservative default
      };
      
      const sourceInfo: SourceInfo = {
        origin: 'rdap',
        priority: SOURCE_PRIORITIES.rdap,
        retrievedAt,
        verificationStatus: 'unknown',
        reliabilityScore: INITIAL_RELIABILITY_SCORES.rdap,
        sourceUrl: registry.sourceUrl,
        notes: options.includeDebugNotes ? `Generated from RDAP Bootstrap registry` : '',
      };
      
      services.push({
        id: serviceId,
        protocol: 'rdap',
        host,
        timeoutMs: options.defaultTimeout || DEFAULT_TIMEOUT_MS,
        retry: options.defaultRetryPolicy || DEFAULT_RETRY_POLICY,
        rdap: rdapMetadata,
        source: sourceInfo,
        status: 'unknown',
        weight: 100 - index, // Earlier URLs get higher weight
      });
    }
  }
  
  return services;
}

/**
 * Create WHOIS services from community data
 */
export function createCommunityWhoisServices(
  servers: CommunityWhoisServer[],
  tld: string,
  options: NormalizationOptions = {}
): TldService[] {
  const services: TldService[] = [];
  
  const matchingServers = servers.filter(server => server.tld === tld);
  
  for (const [index, server] of matchingServers.entries()) {
    const serviceId = `whois-community-${tld}-${index}`;
    
    const sourceInfo: SourceInfo = {
      origin: 'community',
      priority: SOURCE_PRIORITIES.community,
      retrievedAt: server.retrievedAt,
      verificationStatus: 'unknown',
      reliabilityScore: INITIAL_RELIABILITY_SCORES.community,
      sourceUrl: server.sourceUrl,
      notes: combineNotes([
        options.includeDebugNotes ? `From ${server.sourceName}` : '',
        server.notes || '',
      ]) || '',
    };
    
    services.push({
      id: serviceId,
      protocol: 'whois',
      host: server.host,
      port: server.port,
      timeoutMs: server.timeoutMs || options.defaultTimeout || DEFAULT_TIMEOUT_MS,
      retry: options.defaultRetryPolicy || DEFAULT_RETRY_POLICY,
      source: sourceInfo,
      status: 'unknown',
      weight: server.supportsReferrals ? 120 : 100, // Boost for referral support
    });
  }
  
  return services;
}

/**
 * Create manual override services (placeholder for future manual data)
 */
export function createManualServices(
  tld: string,
  manualOverrides: Record<string, any> = {},
  options: NormalizationOptions = {}
): TldService[] {
  const services: TldService[] = [];
  
  const overrides = manualOverrides[tld];
  if (!overrides) return services;
  
  // Handle manual WHOIS overrides
  if (overrides.whois) {
    const serviceId = `whois-manual-${tld}`;
    
    const sourceInfo: SourceInfo = {
      origin: 'manual',
      priority: SOURCE_PRIORITIES.manual,
      retrievedAt: new Date().toISOString(),
      verificationStatus: 'unknown',
      reliabilityScore: INITIAL_RELIABILITY_SCORES.manual,
      notes: combineNotes([
        options.includeDebugNotes ? 'Manual override' : '',
        overrides.whois.notes || '',
      ]) || '',
    };
    
    services.push({
      id: serviceId,
      protocol: 'whois',
      host: overrides.whois.host,
      port: overrides.whois.port || DEFAULT_WHOIS_PORT,
      timeoutMs: overrides.whois.timeout || options.defaultTimeout || DEFAULT_TIMEOUT_MS,
      retry: options.defaultRetryPolicy || DEFAULT_RETRY_POLICY,
      source: sourceInfo,
      status: 'unknown',
      weight: 200, // High weight for manual overrides
    });
  }
  
  // Handle manual RDAP overrides
  if (overrides.rdap) {
    const serviceId = `rdap-manual-${tld}`;
    
    const rdapMetadata: RdapMetadata = {
      baseUrl: overrides.rdap.baseUrl,
      rdapConformance: overrides.rdap.conformance || ['rdap_level_0'],
      helpUrls: overrides.rdap.helpUrls || [],
      notices: overrides.rdap.notices || [],
      termsOfServiceUrl: overrides.rdap.termsOfServiceUrl,
      rateLimitPolicy: overrides.rdap.rateLimitPolicy,
      supportsSearch: overrides.rdap.supportsSearch,
    };
    
    const sourceInfo: SourceInfo = {
      origin: 'manual',
      priority: SOURCE_PRIORITIES.manual,
      retrievedAt: new Date().toISOString(),
      verificationStatus: 'unknown',
      reliabilityScore: INITIAL_RELIABILITY_SCORES.manual,
      notes: combineNotes([
        options.includeDebugNotes ? 'Manual RDAP override' : '',
        overrides.rdap.notes || '',
      ]) || '',
    };
    
    services.push({
      id: serviceId,
      protocol: 'rdap',
      host: overrides.rdap.baseUrl,
      timeoutMs: overrides.rdap.timeout || options.defaultTimeout || DEFAULT_TIMEOUT_MS,
      retry: options.defaultRetryPolicy || DEFAULT_RETRY_POLICY,
      rdap: rdapMetadata,
      source: sourceInfo,
      status: 'unknown',
      weight: 200, // High weight for manual overrides
    });
  }
  
  return services;
}

/**
 * Normalize all sources for a single TLD
 */
export function normalizeTldServices(
  tld: string,
  rdapRegistry: RdapBootstrapRegistry,
  communityServers: CommunityWhoisServer[],
  manualOverrides: Record<string, any> = {},
  options: NormalizationOptions = {}
): TldService[] {
  const services: TldService[] = [];
  
  // Add RDAP services
  services.push(...createRdapServices(rdapRegistry, tld, options));
  
  // Add community WHOIS services
  services.push(...createCommunityWhoisServices(communityServers, tld, options));
  
  // Add manual overrides (highest priority)
  services.push(...createManualServices(tld, manualOverrides, options));
  
  return services;
}

/**
 * Normalize all TLDs with their services
 */
export function normalizeAllTlds(
  ianaTlds: IanaTld[],
  rdapRegistry: RdapBootstrapRegistry,
  communityServers: CommunityWhoisServer[],
  manualOverrides: Record<string, any> = {},
  options: NormalizationOptions = {}
): Map<string, NormalizedTld> {
  const normalized = new Map<string, NormalizedTld>();
  
  // Start with all IANA TLDs to ensure complete coverage
  for (const ianaTld of ianaTlds) {
    const services = normalizeTldServices(
      ianaTld.tld,
      rdapRegistry,
      communityServers,
      manualOverrides,
      options
    );
    
    normalized.set(ianaTld.tld, {
      tld: ianaTld.tld,
      services,
      lastUpdated: new Date().toISOString(),
    });
  }
  
  // Add any community TLDs not in IANA list (edge cases)
  for (const server of communityServers) {
    if (!normalized.has(server.tld)) {
      const services = normalizeTldServices(
        server.tld,
        rdapRegistry,
        communityServers,
        manualOverrides,
        options
      );
      
      normalized.set(server.tld, {
        tld: server.tld,
        services,
        lastUpdated: new Date().toISOString(),
      });
    }
  }
  
  return normalized;
}

/**
 * Check if TLD matches RDAP pattern
 */
function matchesPattern(tld: string, pattern: string): boolean {
  const normalizedTld = tld.toLowerCase();
  const normalizedPattern = pattern.toLowerCase();
  
  // Exact match
  if (normalizedPattern === normalizedTld) {
    return true;
  }
  
  // Wildcard patterns
  if (normalizedPattern.includes('*')) {
    const regex = new RegExp(`^${  normalizedPattern.replace(/\*/g, '.*')  }$`);
    return regex.test(normalizedTld);
  }
  
  return false;
}

/**
 * Combine multiple notes into a single string
 */
function combineNotes(notes: (string | undefined)[]): string | undefined {
  const validNotes = notes.filter((note): note is string => Boolean(note));
  return validNotes.length > 0 ? validNotes.join('; ') : undefined;
}

/**
 * Validate normalized TLD data
 */
export function validateNormalizedTld(tld: NormalizedTld): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!tld.tld || tld.tld.length === 0) {
    errors.push('TLD name is required');
  }
  
  if (!Array.isArray(tld.services)) {
    errors.push('Services must be an array');
  }
  
  // Validate each service
  for (const [index, service] of tld.services.entries()) {
    if (!service.id) {
      errors.push(`Service ${index}: id is required`);
    }
    
    if (!service.host) {
      errors.push(`Service ${index}: host is required`);
    }
    
    if (!['whois', 'rdap', 'http'].includes(service.protocol)) {
      errors.push(`Service ${index}: invalid protocol ${service.protocol}`);
    }
    
    if (service.protocol === 'whois' && !service.port) {
      errors.push(`Service ${index}: WHOIS service requires port`);
    }
    
    if (service.timeoutMs <= 0) {
      errors.push(`Service ${index}: timeout must be positive`);
    }
    
    if (service.source.reliabilityScore < 0 || service.source.reliabilityScore > 1) {
      errors.push(`Service ${index}: reliability score must be between 0 and 1`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get normalization statistics
 */
export function getNormalizationStats(normalized: Map<string, NormalizedTld>): {
  totalTlds: number;
  totalServices: number;
  servicesByProtocol: Record<string, number>;
  servicesByOrigin: Record<string, number>;
  tldsWithoutServices: number;
  averageServicesPerTld: number;
} {
  let totalServices = 0;
  let tldsWithoutServices = 0;
  const servicesByProtocol: Record<string, number> = {};
  const servicesByOrigin: Record<string, number> = {};
  
  for (const tld of normalized.values()) {
    if (tld.services.length === 0) {
      tldsWithoutServices++;
    }
    
    totalServices += tld.services.length;
    
    for (const service of tld.services) {
      servicesByProtocol[service.protocol] = (servicesByProtocol[service.protocol] || 0) + 1;
      servicesByOrigin[service.source.origin] = (servicesByOrigin[service.source.origin] || 0) + 1;
    }
  }
  
  return {
    totalTlds: normalized.size,
    totalServices,
    servicesByProtocol,
    servicesByOrigin,
    tldsWithoutServices,
    averageServicesPerTld: normalized.size > 0 ? totalServices / normalized.size : 0,
  };
}

// Functions for test compatibility - convert from test data format to Map format

/**
 * Normalize IANA RDAP data for tests
 */
export function normalizeIanaRdap(data: IanaRdapData): Map<string, TldService[]> {
  const result = new Map<string, TldService[]>();
  
  for (const [patterns, baseUrls] of data.services) {
    for (const pattern of patterns) {
      const services: TldService[] = [];
      
      for (const [index, baseUrl] of baseUrls.entries()) {
        const serviceId = `${pattern}-rdap-iana-${index}`;
        
        const sourceInfo: SourceInfo = {
          origin: 'rdap',
          priority: 95,
          retrievedAt: data.fetchedAt,
          verificationStatus: 'unknown',
          reliabilityScore: 0.95,
          sourceUrl: 'https://data.iana.org/rdap/dns.json',
          notes: '',
        };
        
        services.push({
          id: serviceId,
          protocol: 'rdap',
          host: baseUrl,
          timeoutMs: DEFAULT_TIMEOUT_MS,
          retry: DEFAULT_RETRY_POLICY,
          rdap: {
            baseUrl,
            rdapConformance: ['rdap_level_0'],
            helpUrls: [],
            notices: [],
            supportsSearch: false,
          },
          source: sourceInfo,
          status: 'unknown',
          weight: 100 - index,
        });
      }
      
      result.set(pattern, services);
    }
  }
  
  return result;
}

/**
 * Normalize community WHOIS data for tests
 */
export function normalizeCommunityWhois(data: CommunityWhoisData[]): Map<string, TldService[]> {
  const result = new Map<string, TldService[]>();
  
  for (const server of data) {
    const serviceId = `${server.tld}-whois-community`;
    
    const sourceInfo: SourceInfo = {
      origin: 'community',
      priority: SOURCE_PRIORITIES.community,
      retrievedAt: new Date().toISOString(),
      verificationStatus: 'unknown',
      reliabilityScore: INITIAL_RELIABILITY_SCORES.community,
      notes: server.notes || '',
    };
    
    const service: TldService = {
      id: serviceId,
      protocol: 'whois',
      host: server.host,
      port: server.port || DEFAULT_WHOIS_PORT,
      timeoutMs: DEFAULT_TIMEOUT_MS,
      retry: DEFAULT_RETRY_POLICY,
      source: sourceInfo,
      status: 'unknown',
      weight: 100,
    };
    
    const existing = result.get(server.tld) || [];
    existing.push(service);
    result.set(server.tld, existing);
  }
  
  return result;
}
