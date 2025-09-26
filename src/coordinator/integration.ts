/**
 * Coordinator Integration Module
 * 
 * Provides a unified interface that integrates the new coordinator system
 * with the existing codebase, maintaining backward compatibility while
 * adding new RDAP-first capabilities.
 */

import { Coordinator, lookup as coordinatorLookup, createCoordinator } from './index.js';
import type { 
  CoordinatorOptions, 
  CoordinatorResult,
  QueryInfo,
  TransportProtocol 
} from './types.js';
import { checkTldEligibility, classifyQuery } from './tldEligibility.js';

// ============================================================================
// Unified API Interface
// ============================================================================

/**
 * Options for unified lookup operations
 */
export interface UnifiedLookupOptions {
  /** Prefer RDAP over WHOIS when both are available (default: true) */
  preferRdap?: boolean;
  
  /** Total timeout for the entire lookup operation in milliseconds (default: 30000) */
  timeout?: number;
  
  /** Maximum number of transport attempts (default: 3) */
  maxAttempts?: number;
  
  /** Enable fallback between transports (default: true) */
  enableFallback?: boolean;
  
  /** Custom fallback order (default: ['rdap', 'whois', 'metadata']) */
  fallbackOrder?: TransportProtocol[];
  
  /** Collect detailed metadata about the lookup process (default: true) */
  collectMetadata?: boolean;
  
  /** Legacy compatibility mode - returns data in original format (default: false) */
  legacyMode?: boolean;
}

/**
 * Unified lookup result that works with both new and legacy systems
 */
export interface UnifiedLookupResult {
  /** Whether the lookup was successful */
  success: boolean;
  
  /** The raw response data */
  data: any;
  
  /** Which protocol was used for the successful response */
  protocol: 'rdap' | 'whois' | 'metadata';
  
  /** Server that provided the response */
  server: string;
  
  /** Total time taken for the lookup */
  totalTime: number;
  
  /** Query information */
  query: {
    input: string;
    type: 'domain' | 'ipv4' | 'ipv6' | 'asn' | 'unknown';
    normalized: string;
  };
  
  /** Error information if unsuccessful */
  error?: {
    type: string;
    message: string;
    protocol?: string;
    context?: any;
  };
  
  /** Detailed metadata (if collectMetadata is enabled) */
  metadata?: {
    attempts: Array<{
      protocol: string;
      attempt: number;
      success: boolean;
      error?: any;
    }>;
    eligibility?: any;
    coordinatorVersion: string;
  };
  
  // Legacy compatibility fields (when legacyMode is true)
  /** @deprecated Use data.raw instead */
  raw?: string;
  
  /** @deprecated Use server instead */
  server_used?: string;
  
  /** @deprecated Use totalTime instead */
  query_time?: number;
  
  /** @deprecated Use metadata.attempts instead */
  referral_chain?: string[];
  
  /** @deprecated Use metadata instead */
  encoding?: string;
  
  /** @deprecated Use metadata instead */
  truncated?: boolean;
}

// ============================================================================
// Main Unified Interface
// ============================================================================

/**
 * Unified lookup function that provides RDAP-first lookups with WHOIS fallback
 * 
 * This function serves as the main entry point for the new coordinator system,
 * while maintaining compatibility with existing code.
 * 
 * @param query - Domain, IP address, or ASN to lookup
 * @param options - Lookup configuration options
 * @returns Promise resolving to unified lookup result
 */
export async function unifiedLookup(
  query: string, 
  options: UnifiedLookupOptions = {}
): Promise<UnifiedLookupResult> {
  // Convert options to coordinator format
  const coordinatorOptions: CoordinatorOptions = {
    preferRdap: options.preferRdap,
    timeout: options.timeout,
    maxAttempts: options.maxAttempts,
    enableFallback: options.enableFallback,
    fallbackOrder: options.fallbackOrder,
    collectMetadata: options.collectMetadata,
  };

  try {
    // Use the coordinator for the lookup
    const result = await coordinatorLookup(query, coordinatorOptions);
    
    // Convert to unified format
    return convertCoordinatorResult(result, options);
    
  } catch (error) {
    // Handle unexpected errors
    return {
      success: false,
      data: null,
      protocol: 'metadata',
      server: 'unknown',
      totalTime: 0,
      query: {
        input: query,
        type: 'unknown',
        normalized: query,
      },
      error: {
        type: 'unexpected_error',
        message: error instanceof Error ? error.message : String(error),
        context: { originalError: error },
      },
    };
  }
}

/**
 * Convert coordinator result to unified format
 */
function convertCoordinatorResult(
  result: CoordinatorResult, 
  options: UnifiedLookupOptions
): UnifiedLookupResult {
  const unified: UnifiedLookupResult = {
    success: result.success,
    data: result.data,
    protocol: result.protocol as any,
    server: result.server,
    totalTime: result.totalTime,
    query: {
      input: result.query.query,
      type: result.query.type,
      normalized: result.query.normalized,
    },
  };

  // Add error if present
  if (result.error) {
    unified.error = {
      type: result.error.type,
      message: result.error.message,
      protocol: result.error.protocol,
      context: result.error.context,
    };
  }

  // Add metadata if requested
  if (options.collectMetadata !== false && result.metadata) {
    unified.metadata = {
      attempts: result.attempts.map(attempt => ({
        protocol: attempt.protocol,
        attempt: attempt.attempt,
        success: attempt.result.success,
        error: attempt.result.error,
      })),
      eligibility: result.eligibility,
      coordinatorVersion: '1.0.0',
    };
  }

  // Add legacy fields if requested
  if (options.legacyMode) {
    unified.raw = typeof result.data === 'object' ? 
      (result.data?.raw || JSON.stringify(result.data)) : 
      String(result.data);
    unified.server_used = result.server;
    unified.query_time = result.totalTime;
    unified.referral_chain = result.attempts
      .filter(a => a.result.success)
      .map(a => a.result.metadata?.endpoint || 'unknown');
    unified.encoding = result.metadata?.transportMetadata?.detectedEncoding || 'utf-8';
    unified.truncated = result.metadata?.transportMetadata?.truncated || false;
  }

  return unified;
}

// ============================================================================
// Specialized Lookup Functions
// ============================================================================

/**
 * Perform RDAP-only lookup (no WHOIS fallback)
 */
export async function rdapLookup(query: string, options: UnifiedLookupOptions = {}): Promise<UnifiedLookupResult> {
  return unifiedLookup(query, {
    ...options,
    fallbackOrder: ['rdap'],
    enableFallback: false,
  });
}

/**
 * Perform WHOIS-only lookup (no RDAP)
 */
export async function whoisLookup(query: string, options: UnifiedLookupOptions = {}): Promise<UnifiedLookupResult> {
  return unifiedLookup(query, {
    ...options,
    fallbackOrder: ['whois'],
    enableFallback: false,
  });
}

/**
 * Perform metadata-only lookup (DNS and analysis)
 */
export async function metadataLookup(query: string, options: UnifiedLookupOptions = {}): Promise<UnifiedLookupResult> {
  return unifiedLookup(query, {
    ...options,
    fallbackOrder: ['metadata'],
    enableFallback: false,
  });
}

/**
 * Get comprehensive information about a domain's TLD capabilities
 */
export function getTldCapabilities(domain: string) {
  const eligibility = checkTldEligibility(domain);
  const queryInfo = classifyQuery(domain);
  
  return {
    domain,
    queryType: queryInfo.type,
    tld: eligibility.tld,
    rdapAvailable: eligibility.rdapAvailable,
    rdapEndpoints: eligibility.rdapEndpoints,
    whoisAvailable: eligibility.whoisAvailable,
    whoisServers: eligibility.whoisServers,
    fallbackOrder: eligibility.fallbackOrder,
    specialHandling: eligibility.specialHandling,
    recommendedProtocol: eligibility.fallbackOrder[0] || 'metadata',
  };
}

// ============================================================================
// Batch Operations
// ============================================================================

/**
 * Perform lookups for multiple queries efficiently
 */
export async function batchLookup(
  queries: string[], 
  options: UnifiedLookupOptions = {}
): Promise<UnifiedLookupResult[]> {
  // Process queries in parallel with a reasonable concurrency limit
  const concurrency = Math.min(queries.length, 10);
  const results: UnifiedLookupResult[] = [];
  
  for (let i = 0; i < queries.length; i += concurrency) {
    const batch = queries.slice(i, i + concurrency);
    const batchPromises = batch.map(query => unifiedLookup(query, options));
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
  }
  
  return results;
}

/**
 * Analyze multiple domains and provide TLD capability summary
 */
export function analyzeTldCapabilities(domains: string[]) {
  const analysis = domains.map(domain => getTldCapabilities(domain));
  
  const summary = {
    totalDomains: domains.length,
    rdapSupported: analysis.filter(a => a.rdapAvailable).length,
    whoisSupported: analysis.filter(a => a.whoisAvailable).length,
    specialHandlingRequired: analysis.filter(a => a.specialHandling).length,
    uniqueTlds: new Set(analysis.map(a => a.tld)).size,
    recommendedProtocols: {
      rdap: analysis.filter(a => a.recommendedProtocol === 'rdap').length,
      whois: analysis.filter(a => a.recommendedProtocol === 'whois').length,
      metadata: analysis.filter(a => a.recommendedProtocol === 'metadata').length,
    },
    details: analysis,
  };
  
  return summary;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Check if a lookup result indicates the resource is active/registered
 */
export function isResourceActive(result: UnifiedLookupResult): boolean {
  if (!result.success) {
    return false;
  }
  
  const data = result.data;
  
  switch (result.protocol) {
    case 'rdap':
      // RDAP status check
      return !data.status || !data.status.some((status: string) => 
        status.toLowerCase().includes('delete') || 
        status.toLowerCase().includes('inactive')
      );
      
    case 'whois':
      // WHOIS text analysis
      if (typeof data.raw === 'string') {
        const text = data.raw.toLowerCase();
        const inactiveIndicators = [
          'no match', 'not found', 'no data found',
          'available for registration', 'not registered'
        ];
        return !inactiveIndicators.some(indicator => text.includes(indicator));
      }
      return !!(data.created || data.registrar || data.nameservers?.length);
      
    case 'metadata':
      // Metadata analysis
      return data.isDnsActive === true || data.hasReverseDns === true;
      
    default:
      return false;
  }
}

/**
 * Extract a simple summary from any lookup result
 */
export function extractSimpleSummary(result: UnifiedLookupResult): any {
  if (!result.success) {
    return {
      query: result.query.input,
      success: false,
      error: result.error?.message,
    };
  }
  
  const summary: any = {
    query: result.query.input,
    success: true,
    protocol: result.protocol,
    server: result.server,
    active: isResourceActive(result),
  };
  
  const data = result.data;
  
  // Add protocol-specific summary fields
  if (result.protocol === 'rdap') {
    summary.name = data.name;
    summary.registrar = data.entities?.find((e: any) => e.roles?.includes('registrar'))?.name;
    summary.created = data.events?.find((e: any) => e.action === 'registration')?.date;
    summary.expires = data.events?.find((e: any) => e.action === 'expiration')?.date;
  } else if (result.protocol === 'whois') {
    summary.registrar = data.registrar;
    summary.created = data.created;
    summary.expires = data.expires;
    summary.nameservers = data.nameservers?.length || 0;
  } else if (result.protocol === 'metadata') {
    summary.dnsActive = data.isDnsActive;
    summary.reverseDns = data.hasReverseDns;
  }
  
  return summary;
}

// ============================================================================
// Configuration Management
// ============================================================================

/**
 * Create a configured coordinator instance for reuse
 */
export function createConfiguredCoordinator(options: UnifiedLookupOptions = {}): Coordinator {
  const coordinatorOptions: CoordinatorOptions = {
    preferRdap: options.preferRdap,
    timeout: options.timeout,
    maxAttempts: options.maxAttempts,
    enableFallback: options.enableFallback,
    fallbackOrder: options.fallbackOrder,
    collectMetadata: options.collectMetadata,
  };
  
  return createCoordinator(coordinatorOptions);
}

// Re-export main coordinator components
export { Coordinator, createCoordinator } from './index.js';
export type { 
  CoordinatorOptions, 
  CoordinatorResult 
} from './types.js';
export { checkTldEligibility, classifyQuery } from './tldEligibility.js';