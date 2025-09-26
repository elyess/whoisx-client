/**
 * Service Merging and Conflict Resolution
 * 
 * Combines services from multiple sources with intelligent deduplication
 * and prioritization based on source reliability and verification status.
 */

import type { TldServer, TldService, SourceOrigin, VerificationStatus } from '../schema.js';

import type { NormalizedTld } from './normalize.js';

/**
 * Service deduplication key
 */
interface ServiceKey {
  protocol: string;
  normalizedHost: string;
  port: number;
}

/**
 * Merge options
 */
export interface MergeOptions {
  /** Whether to keep multiple services per protocol when they differ significantly */
  allowMultiplePerProtocol?: boolean;
  
  /** Maximum number of services to keep per TLD */
  maxServicesPerTld?: number;
  
  /** Whether to include debug information in merged services */
  includeDebugNotes?: boolean;
  
  /** Custom source origin priority overrides */
  sourcePriorityOverrides?: Partial<Record<SourceOrigin, number>>;
}

const DEFAULT_MERGE_OPTIONS: Required<MergeOptions> = {
  allowMultiplePerProtocol: true,
  maxServicesPerTld: 10,
  includeDebugNotes: false,
  sourcePriorityOverrides: {},
};

/**
 * Merge normalized TLD data into final TldServer objects
 */
export function mergeNormalizedTlds(
  normalizedTlds: Map<string, NormalizedTld>,
  options: MergeOptions = {}
): Map<string, TldServer> {
  const opts = { ...DEFAULT_MERGE_OPTIONS, ...options };
  const merged = new Map<string, TldServer>();
  
  for (const [tld, normalizedTld] of normalizedTlds) {
    const mergedServices = mergeServices(normalizedTld.services, opts);
    
    // Determine default service ID (highest priority service)
    const defaultServiceId = mergedServices.length > 0 ? mergedServices[0]?.id || '' : '';
    
    merged.set(tld, {
      tld: normalizedTld.tld,
      services: mergedServices,
      defaultServiceId,
      lastUpdated: normalizedTld.lastUpdated,
      notes: generateTldNotes(mergedServices, opts) || '',
    });
  }
  
  return merged;
}

/**
 * Merge services for a single TLD with deduplication and prioritization
 */
function mergeServices(services: TldService[], options: Required<MergeOptions>): TldService[] {
  if (services.length === 0) return [];
  
  // Group services by deduplication key
  const serviceGroups = new Map<string, TldService[]>();
  
  for (const service of services) {
    const key = createServiceKey(service);
    const keyString = serializeServiceKey(key);
    
    if (!serviceGroups.has(keyString)) {
      serviceGroups.set(keyString, []);
    }
    serviceGroups.get(keyString)!.push(service);
  }
  
  // Select best service from each group
  const mergedServices: TldService[] = [];
  
  for (const [keyString, groupServices] of serviceGroups) {
    const bestService = selectBestService(groupServices, options);
    if (bestService) {
      mergedServices.push(bestService);
    }
  }
  
  // Sort merged services by priority
  mergedServices.sort((a, b) => compareServicePriority(a, b, options));
  
  // Apply service limits
  const limitedServices = mergedServices.slice(0, options.maxServicesPerTld);
  
  // Filter by protocol if not allowing multiples
  if (!options.allowMultiplePerProtocol) {
    return deduplicateByProtocol(limitedServices);
  }
  
  return limitedServices;
}

/**
 * Create a deduplication key for a service
 */
function createServiceKey(service: TldService): ServiceKey {
  return {
    protocol: service.protocol,
    normalizedHost: normalizeHost(service.host),
    port: service.port || getDefaultPort(service.protocol),
  };
}

/**
 * Serialize service key for Map usage
 */
function serializeServiceKey(key: ServiceKey): string {
  return `${key.protocol}:${key.normalizedHost}:${key.port}`;
}

/**
 * Normalize host for comparison
 */
function normalizeHost(host: string): string {
  let normalized = host.toLowerCase().trim();
  
  // Remove protocol if present
  normalized = normalized.replace(/^https?:\/\//, '');
  
  // Remove trailing slash and path for URL-style hosts
  if (normalized.includes('/')) {
    const url = new URL(`http://${  normalized}`);
    normalized = url.hostname;
  }
  
  // Remove www prefix for comparison
  normalized = normalized.replace(/^www\./, '');
  
  return normalized;
}

/**
 * Get default port for protocol
 */
function getDefaultPort(protocol: string): number {
  switch (protocol) {
    case 'whois':
      return 43;
    case 'rdap':
    case 'http':
      return 443; // Assume HTTPS by default
    default:
      return 0;
  }
}

/**
 * Select the best service from a group of similar services
 */
function selectBestService(
  services: TldService[], 
  options: Required<MergeOptions>
): TldService | null {
  if (services.length === 0) return null;
  if (services.length === 1) return services[0] || null;
  
  // Sort by priority and pick the best
  const sorted = [...services].sort((a, b) => compareServicePriority(a, b, options));
  const best = sorted[0];
  
  // Merge metadata from other services if they have useful information
  const serviceToMerge = best || services[0];
  return serviceToMerge ? mergeServiceMetadata(serviceToMerge, sorted.slice(1), options) : null;
}

/**
 * Compare service priority for sorting
 */
function compareServicePriority(
  a: TldService,
  b: TldService,
  options: Required<MergeOptions>
): number {
  // 1. Source origin priority (with overrides)
  const priorityA = options.sourcePriorityOverrides[a.source.origin] ?? a.source.priority;
  const priorityB = options.sourcePriorityOverrides[b.source.origin] ?? b.source.priority;
  
  if (priorityA !== priorityB) {
    return priorityB - priorityA; // Higher priority first
  }
  
  // 2. Verification status
  const statusPriorityA = getVerificationStatusPriority(a.status);
  const statusPriorityB = getVerificationStatusPriority(b.status);
  
  if (statusPriorityA !== statusPriorityB) {
    return statusPriorityB - statusPriorityA; // Higher status priority first
  }
  
  // 3. Reliability score
  if (a.source.reliabilityScore !== b.source.reliabilityScore) {
    return b.source.reliabilityScore - a.source.reliabilityScore; // Higher reliability first
  }
  
  // 4. Weight (if present)
  const weightA = a.weight || 0;
  const weightB = b.weight || 0;
  
  if (weightA !== weightB) {
    return weightB - weightA; // Higher weight first
  }
  
  // 5. Recency of data (more recent first)
  const timeA = new Date(a.source.retrievedAt).getTime();
  const timeB = new Date(b.source.retrievedAt).getTime();
  
  return timeB - timeA;
}

/**
 * Get priority value for verification status
 */
function getVerificationStatusPriority(status: VerificationStatus): number {
  switch (status) {
    case 'verified':
      return 3;
    case 'unknown':
      return 2;
    case 'deprecated':
      return 1;
    case 'unreachable':
      return 0;
    default:
      return 2;
  }
}

/**
 * Merge metadata from similar services into the best service
 */
function mergeServiceMetadata(
  best: TldService,
  others: TldService[],
  options: Required<MergeOptions>
): TldService {
  if (others.length === 0) return best;
  
  const merged = { ...best };
  
  // Combine notes if debug mode is enabled
  if (options.includeDebugNotes) {
    const allNotes = [best.source.notes, ...others.map(s => s.source.notes)]
      .filter(Boolean) as string[];
    
    if (allNotes.length > 1) {
      merged.source = {
        ...merged.source,
        notes: `${allNotes[0]}; merged with ${others.length} similar services`,
      };
    }
  }
  
  // For RDAP services, merge metadata if available
  if (best.protocol === 'rdap' && best.rdap) {
    for (const other of others) {
      if (other.protocol === 'rdap' && other.rdap) {
        // Merge help URLs
        const combinedHelpUrls = Array.from(new Set([
          ...best.rdap.helpUrls,
          ...other.rdap.helpUrls,
        ]));
        
        // Merge notices
        const combinedNotices = Array.from(new Set([
          ...best.rdap.notices,
          ...other.rdap.notices,
        ]));
        
        // Merge conformance levels
        const combinedConformance = Array.from(new Set([
          ...best.rdap.rdapConformance,
          ...other.rdap.rdapConformance,
        ]));
        
        merged.rdap = {
          baseUrl: merged.rdap?.baseUrl || other.rdap.baseUrl || best.rdap.baseUrl,
          helpUrls: combinedHelpUrls,
          notices: combinedNotices,
          rdapConformance: combinedConformance,
          // Take the first non-null value for other fields
          termsOfServiceUrl: merged.rdap?.termsOfServiceUrl || other.rdap.termsOfServiceUrl || '',
          rateLimitPolicy: merged.rdap?.rateLimitPolicy || other.rdap.rateLimitPolicy || '',
          supportsSearch: merged.rdap?.supportsSearch || other.rdap.supportsSearch || false,
        };
      }
    }
  }
  
  return merged;
}

/**
 * Remove duplicate services by protocol, keeping only the highest priority
 */
function deduplicateByProtocol(services: TldService[]): TldService[] {
  const byProtocol = new Map<string, TldService>();
  
  for (const service of services) {
    const existing = byProtocol.get(service.protocol);
    if (!existing || compareServicePriority(service, existing, DEFAULT_MERGE_OPTIONS) < 0) {
      byProtocol.set(service.protocol, service);
    }
  }
  
  return Array.from(byProtocol.values());
}

/**
 * Generate notes for a TLD based on its services
 */
function generateTldNotes(services: TldService[], options: Required<MergeOptions>): string | undefined {
  if (!options.includeDebugNotes) return undefined;
  
  const protocolCounts = services.reduce((acc, service) => {
    acc[service.protocol] = (acc[service.protocol] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const sourceOrigins = Array.from(new Set(services.map(s => s.source.origin)));
  
  const protocolSummary = Object.entries(protocolCounts)
    .map(([protocol, count]) => `${count} ${protocol}`)
    .join(', ');
  
  const sourceSummary = sourceOrigins.join(', ');
  
  return `${protocolSummary} services from ${sourceSummary}`;
}

/**
 * Validate merged TLD data
 */
export function validateMergedTld(tld: TldServer): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!tld.tld) {
    errors.push('TLD name is required');
  }
  
  if (!Array.isArray(tld.services)) {
    errors.push('Services must be an array');
  }
  
  // Check for duplicate service IDs
  const serviceIds = new Set<string>();
  for (const [index, service] of tld.services.entries()) {
    if (serviceIds.has(service.id)) {
      errors.push(`Duplicate service ID: ${service.id}`);
    }
    serviceIds.add(service.id);
    
    // Validate service structure
    if (!service.host) {
      errors.push(`Service ${index}: host is required`);
    }
    
    if (service.protocol === 'whois' && !service.port) {
      errors.push(`Service ${index}: WHOIS service requires port`);
    }
  }
  
  // Validate default service ID
  if (tld.defaultServiceId) {
    const hasDefaultService = tld.services.some(s => s.id === tld.defaultServiceId);
    if (!hasDefaultService) {
      errors.push(`Default service ID ${tld.defaultServiceId} not found in services`);
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get merge statistics
 */
export function getMergeStats(merged: Map<string, TldServer>): {
  totalTlds: number;
  totalServices: number;
  averageServicesPerTld: number;
  servicesByProtocol: Record<string, number>;
  servicesByOrigin: Record<string, number>;
  tldsWithDefaultService: number;
  tldsWithoutServices: number;
} {
  let totalServices = 0;
  let tldsWithDefaultService = 0;
  let tldsWithoutServices = 0;
  const servicesByProtocol: Record<string, number> = {};
  const servicesByOrigin: Record<string, number> = {};
  
  for (const tld of merged.values()) {
    if (tld.services.length === 0) {
      tldsWithoutServices++;
    }
    
    if (tld.defaultServiceId) {
      tldsWithDefaultService++;
    }
    
    totalServices += tld.services.length;
    
    for (const service of tld.services) {
      servicesByProtocol[service.protocol] = (servicesByProtocol[service.protocol] || 0) + 1;
      servicesByOrigin[service.source.origin] = (servicesByOrigin[service.source.origin] || 0) + 1;
    }
  }
  
  return {
    totalTlds: merged.size,
    totalServices,
    averageServicesPerTld: merged.size > 0 ? totalServices / merged.size : 0,
    servicesByProtocol,
    servicesByOrigin,
    tldsWithDefaultService,
    tldsWithoutServices,
  };
}