/**
 * RDAP/WHOIS Coordinator
 * 
 * Main coordinator that orchestrates RDAP, WHOIS, and metadata transports
 * with intelligent fallback strategies based on TLD eligibility and error conditions.
 */

import { 
  checkTldEligibility, 
  classifyQuery, 
  getBestTransport,
  getEffectiveFallbackOrder,
  supportsTransport,
  getTransportEndpoints 
} from './tldEligibility.js';
import { 
  TransportFactory, 
  isRetryableError, 
  isRateLimited 
} from './transport.js';
import { RdapTransport } from './transports/rdap.js';
import { WhoisTransport } from './transports/whois.js';  
import { MetadataTransport } from './transports/metadata.js';
import type {
  CoordinatorOptions,
  CoordinatorResult,
  QueryInfo,
  TldEligibility,
  TransportProtocol,
  TransportResult,
  TransportAttempt,
  CoordinatorError,
} from './types.js';

// ============================================================================
// Coordinator Implementation
// ============================================================================

export class Coordinator {
  private readonly options: Required<CoordinatorOptions>;

  constructor(options: CoordinatorOptions = {}) {
    this.options = {
      preferRdap: options.preferRdap ?? true,
      timeout: options.timeout ?? 30000,
      maxAttempts: options.maxAttempts ?? 3,
      enableFallback: options.enableFallback ?? true,
      fallbackOrder: options.fallbackOrder || ['rdap', 'whois', 'metadata'],
      retryableErrors: options.retryableErrors ?? true,
      rateLimitBackoff: options.rateLimitBackoff ?? 5000,
      collectMetadata: options.collectMetadata ?? true,
    };

    // Register transport implementations
    this.setupTransports();
  }

  /**
   * Main query method - coordinates lookups across all available transports
   */
  async lookup(query: string, options: Partial<CoordinatorOptions> = {}): Promise<CoordinatorResult> {
    const startTime = Date.now();
    const mergedOptions = { ...this.options, ...options };
    
    // Classify and validate the query
    const queryInfo = classifyQuery(query);
    if (queryInfo.type === 'unknown') {
      return this.createErrorResult(
        queryInfo,
        {
          type: 'invalid_query',
          message: `Unable to classify query: ${query}`,
          protocol: 'coordinator',
          context: { query, queryInfo },
          timestamp: new Date().toISOString(),
        },
        [],
        startTime
      );
    }

    // Check TLD eligibility for domain queries
    let eligibility: TldEligibility | null = null;
    if (queryInfo.type === 'domain' && queryInfo.domainInfo) {
      eligibility = checkTldEligibility(queryInfo.domainInfo.domain);
    }

    // Determine transport order
    const transportOrder = this.getTransportOrder(eligibility, mergedOptions);
    if (transportOrder.length === 0) {
      return this.createErrorResult(
        queryInfo,
        {
          type: 'no_transports',
          message: 'No suitable transports available for this query',
          protocol: 'coordinator',
          context: { query, queryInfo, eligibility },
          timestamp: new Date().toISOString(),
        },
        [],
        startTime
      );
    }

    // Execute transport attempts
    const attempts: TransportAttempt[] = [];
    let lastError: CoordinatorError | null = null;

    for (const protocol of transportOrder) {
      const attempt = await this.attemptTransport(
        protocol,
        queryInfo,
        eligibility,
        mergedOptions,
        attempts.length + 1
      );

      attempts.push(attempt);

      // If successful, return result
      if (attempt.result.success) {
        return this.createSuccessResult(
          queryInfo,
          attempt.result,
          attempts,
          startTime,
          eligibility
        );
      }

      // Track the error
      lastError = this.convertToCoordinatorError(attempt.result.error!, protocol);

      // Check if we should stop trying (non-retryable error)
      if (!this.shouldContinueAfterError(attempt.result, mergedOptions)) {
        break;
      }

      // Apply backoff for rate limiting
      if (isRateLimited(attempt.result) && mergedOptions.rateLimitBackoff > 0) {
        await this.sleep(mergedOptions.rateLimitBackoff);
      }
    }

    // All transports failed
    return this.createErrorResult(
      queryInfo,
      lastError || {
        type: 'all_transports_failed',
        message: 'All transport attempts failed',
        protocol: 'coordinator',
        context: { attempts: attempts.length },
        timestamp: new Date().toISOString(),
      },
      attempts,
      startTime
    );
  }

  /**
   * Get detailed eligibility information for a domain
   */
  getTldEligibility(domain: string): TldEligibility {
    return checkTldEligibility(domain);
  }

  /**
   * Get supported query types
   */
  getSupportedQueryTypes(): QueryInfo['type'][] {
    return ['domain', 'ipv4', 'ipv6', 'asn'];
  }

  /**
   * Setup transport factory with implementations
   */
  private setupTransports(): void {
    TransportFactory.register('rdap', () => new RdapTransport());
    TransportFactory.register('whois', () => new WhoisTransport());
    TransportFactory.register('metadata', () => new MetadataTransport());
  }

  /**
   * Determine transport order based on eligibility and options
   */
  private getTransportOrder(
    eligibility: TldEligibility | null,
    options: Required<CoordinatorOptions>
  ): TransportProtocol[] {
    if (eligibility) {
      // Use TLD-specific fallback order
      return getEffectiveFallbackOrder(eligibility, options.fallbackOrder);
    } else {
      // Use global fallback order for non-domain queries
      return options.fallbackOrder;
    }
  }

  /**
   * Attempt a single transport lookup
   */
  private async attemptTransport(
    protocol: TransportProtocol,
    queryInfo: QueryInfo,
    eligibility: TldEligibility | null,
    options: Required<CoordinatorOptions>,
    attemptNumber: number
  ): Promise<TransportAttempt> {
    const startTime = Date.now();
    
    try {
      const transport = TransportFactory.create(protocol);
      
      // Check if transport supports this query type
      if (!transport.supportsQueryType(queryInfo.type)) {
        return {
          protocol,
          attempt: attemptNumber,
          result: {
            success: false,
            data: null,
            error: {
              type: 'unsupported_query_type',
              message: `Transport ${transport.name} does not support query type: ${queryInfo.type}`,
              protocol,
              context: { queryInfo },
              timestamp: new Date().toISOString(),
            },
            metadata: {
              protocol,
              endpoint: 'unknown',
              startTime,
              endTime: Date.now(),
              duration: Date.now() - startTime,
            },
          },
        };
      }

      // Get appropriate endpoints for this transport
      const endpoints = this.getEndpoints(protocol, eligibility, queryInfo);
      if (endpoints.length === 0) {
        return {
          protocol,
          attempt: attemptNumber,
          result: {
            success: false,
            data: null,
            error: {
              type: 'no_endpoints',
              message: `No endpoints available for transport: ${protocol}`,
              protocol,
              context: { queryInfo, eligibility },
              timestamp: new Date().toISOString(),
            },
            metadata: {
              protocol,
              endpoint: 'unknown',
              startTime,
              endTime: Date.now(),
              duration: Date.now() - startTime,
            },
          },
        };
      }

      // Try each endpoint until one succeeds
      let lastError: any = null;
      for (const endpoint of endpoints) {
        try {
          const result = await transport.query(queryInfo, endpoint, {
            timeout: options.timeout,
            attemptNumber,
            retries: options.maxAttempts - 1,
          });

          return {
            protocol,
            attempt: attemptNumber,
            result,
          };

        } catch (error) {
          lastError = error;
          // Continue to next endpoint
        }
      }

      // All endpoints failed
      return {
        protocol,
        attempt: attemptNumber,
        result: {
          success: false,
          data: null,
          error: lastError || {
            type: 'unknown_error',
            message: 'All endpoints failed',
            protocol,
            context: { endpoints },
            timestamp: new Date().toISOString(),
          },
          metadata: {
            protocol,
            endpoint: endpoints[0] || 'unknown',
            startTime,
            endTime: Date.now(),
            duration: Date.now() - startTime,
          },
        },
      };

    } catch (error) {
      return {
        protocol,
        attempt: attemptNumber,
        result: {
          success: false,
          data: null,
          error: {
            type: 'transport_error',
            message: `Transport creation failed: ${error instanceof Error ? error.message : String(error)}`,
            protocol,
            context: { error },
            timestamp: new Date().toISOString(),
          },
          metadata: {
            protocol,
            endpoint: 'unknown',
            startTime,
            endTime: Date.now(),
            duration: Date.now() - startTime,
          },
        },
      };
    }
  }

  /**
   * Get endpoints for a specific transport protocol
   */
  private getEndpoints(
    protocol: TransportProtocol,
    eligibility: TldEligibility | null,
    queryInfo: QueryInfo
  ): string[] {
    if (eligibility) {
      // Use TLD-specific endpoints
      const endpoints = getTransportEndpoints(eligibility, protocol);
      if (endpoints.length > 0) {
        return endpoints;
      }
    }

    // Fallback to generic endpoints
    switch (protocol) {
      case 'rdap':
        return [
          'https://rdap.org',
          'https://rdap.iana.org',
        ];
      
      case 'whois':
        // Generic WHOIS fallbacks
        if (queryInfo.type === 'domain') {
          return ['whois.iana.org'];
        } else if (queryInfo.type === 'ipv4' || queryInfo.type === 'ipv6') {
          return ['whois.iana.org'];
        } else if (queryInfo.type === 'asn') {
          return ['whois.iana.org'];
        }
        break;
      
      case 'metadata':
        return ['dns-metadata', 'analysis-metadata'];
      
      default:
        return [];
    }

    return [];
  }

  /**
   * Check if we should continue after an error
   */
  private shouldContinueAfterError(
    result: TransportResult,
    options: Required<CoordinatorOptions>
  ): boolean {
    if (!options.enableFallback) {
      return false;
    }

    if (!result.error) {
      return true;
    }

    // Don't continue for client errors (user's fault)
    if (result.error.type === 'client_error' || result.error.type === 'invalid_query') {
      return false;
    }

    // Continue for retryable errors if retries are enabled
    if (options.retryableErrors && isRetryableError(result)) {
      return true;
    }

    // Continue for most other errors to try next transport
    return true;
  }

  /**
   * Convert transport error to coordinator error
   */
  private convertToCoordinatorError(
    transportError: any,
    protocol: TransportProtocol
  ): CoordinatorError {
    if (transportError && typeof transportError === 'object' && transportError.type) {
      return {
        ...transportError,
        protocol: protocol, // Ensure protocol is set correctly
      };
    }

    return {
      type: 'unknown_error',
      message: transportError?.message || String(transportError),
      protocol,
      context: { originalError: transportError },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Create successful coordinator result
   */
  private createSuccessResult(
    queryInfo: QueryInfo,
    result: TransportResult,
    attempts: TransportAttempt[],
    startTime: number,
    eligibility: TldEligibility | null
  ): CoordinatorResult {
    return {
      success: true,
      query: queryInfo,
      data: result.data,
      protocol: result.metadata?.protocol || 'unknown',
      server: result.metadata?.endpoint || 'unknown',
      attempts,
      totalTime: Date.now() - startTime,
      eligibility: eligibility || undefined,
      metadata: this.options.collectMetadata ? {
        transportMetadata: result.metadata,
        eligibilityInfo: eligibility,
        coordinatorVersion: '1.0.0',
      } : undefined,
      error: null,
    };
  }

  /**
   * Create error coordinator result
   */
  private createErrorResult(
    queryInfo: QueryInfo,
    error: CoordinatorError,
    attempts: TransportAttempt[],
    startTime: number
  ): CoordinatorResult {
    return {
      success: false,
      query: queryInfo,
      data: null,
      protocol: error.protocol || 'coordinator',
      server: 'unknown',
      attempts,
      totalTime: Date.now() - startTime,
      eligibility: undefined,
      metadata: undefined,
      error,
    };
  }

  /**
   * Sleep utility for backoff
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Create a coordinator instance with default configuration
 */
export function createCoordinator(options?: CoordinatorOptions): Coordinator {
  return new Coordinator(options);
}

/**
 * Perform a single lookup with default coordinator
 */
let defaultCoordinator: Coordinator | null = null;

export async function lookup(query: string, options?: CoordinatorOptions): Promise<CoordinatorResult> {
  if (!defaultCoordinator) {
    defaultCoordinator = new Coordinator();
  }
  
  return defaultCoordinator.lookup(query, options);
}

/**
 * Get TLD eligibility information
 */
export function getTldInfo(domain: string): TldEligibility {
  return checkTldEligibility(domain);
}

/**
 * Check if a result represents a successful lookup
 */
export function isSuccessful(result: CoordinatorResult): boolean {
  return result.success && result.data !== null;
}

/**
 * Check if an error is retryable
 */
export function isRetryableCoordinatorError(result: CoordinatorResult): boolean {
  return !result.success && result.error?.type !== 'client_error' && result.error?.type !== 'invalid_query';
}

/**
 * Extract a summary from coordinator result data
 */
export function extractSummary(result: CoordinatorResult): any {
  if (!result.success || !result.data) {
    return null;
  }

  // The data format depends on which transport succeeded
  const data = result.data;
  
  // Common fields
  const summary: any = {
    protocol: result.protocol,
    queryType: result.query.type,
  };

  // Extract protocol-specific summaries
  if (result.protocol === 'rdap') {
    summary.name = data.name || data.ldhName;
    summary.status = data.status;
    summary.registrar = data.entities?.find((e: any) => e.roles?.includes('registrar'))?.name;
    summary.created = data.events?.find((e: any) => e.action === 'registration')?.date;
    summary.expires = data.events?.find((e: any) => e.action === 'expiration')?.date;
    summary.nameservers = data.nameservers?.map((ns: any) => ns.name);
  } else if (result.protocol === 'whois') {
    summary.domain = data.domain;
    summary.status = data.status;
    summary.registrar = data.registrar;
    summary.created = data.created;
    summary.updated = data.updated;
    summary.expires = data.expires;
    summary.nameservers = data.nameservers;
  } else if (result.protocol === 'metadata') {
    summary.isDnsActive = data.isDnsActive;
    summary.hasReverseDns = data.hasReverseDns;
    summary.analysis = data.analysis;
  }

  return summary;
}

// Re-export types and utilities
export type {
  CoordinatorOptions,
  CoordinatorResult,
  QueryInfo,
  TldEligibility,
  TransportProtocol,
  TransportResult,
  TransportAttempt,
  CoordinatorError,
};

export {
  checkTldEligibility,
  classifyQuery,
} from './tldEligibility.js';