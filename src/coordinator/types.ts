/**
 * RDAP-first Fallback Coordinator Types
 * 
 * This module defines the TypeScript interfaces and types for the coordinator
 * system that implements RDAP-first lookup with WHOIS and metadata fallback.
 */

import type { WhoisError } from '../errors.js';

// ============================================================================
// Transport Protocol Types
// ============================================================================

/**
 * Supported transport protocols in priority order
 */
export type TransportProtocol = 'rdap' | 'whois' | 'metadata';

/**
 * Base transport options shared across all protocols
 */
export interface BaseTransportOptions {
  /** Request timeout in milliseconds */
  timeoutMs?: number;
  
  /** Maximum number of retries */
  retries?: number;
  
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
  
  /** Custom user agent or identifier */
  userAgent?: string;
}

/**
 * RDAP-specific transport options
 */
export interface RdapTransportOptions extends BaseTransportOptions {
  /** RDAP endpoint URL */
  endpoint: string;
  
  /** Custom HTTP headers */
  headers?: Record<string, string>;
  
  /** Whether to follow HTTP redirects */
  followRedirects?: boolean;
}

/**
 * WHOIS-specific transport options  
 */
export interface WhoisTransportOptions extends BaseTransportOptions {
  /** WHOIS server hostname */
  server: string;
  
  /** WHOIS server port (default: 43) */
  port?: number;
  
  /** Connection timeout in milliseconds */
  connectTimeoutMs?: number;
  
  /** Response timeout in milliseconds */
  responseTimeoutMs?: number;
}

/**
 * Metadata-specific transport options
 */
export interface MetadataTransportOptions extends BaseTransportOptions {
  /** Metadata service URLs to try */
  endpoints?: string[];
  
  /** Custom HTTP headers */
  headers?: Record<string, string>;
}

// ============================================================================
// Transport Results
// ============================================================================

/**
 * Metadata about a single transport attempt
 */
export interface TransportAttemptMetadata {
  /** Transport protocol used */
  protocol: TransportProtocol;
  
  /** Server or endpoint contacted */
  server: string;
  
  /** Port used (for TCP connections) */
  port?: number;
  
  /** Timestamp when attempt started */
  startTime: number;
  
  /** Timestamp when attempt completed */
  endTime: number;
  
  /** Duration in milliseconds */
  durationMs: number;
  
  /** Number of retry attempts made */
  retries: number;
  
  /** Whether the attempt succeeded */
  success: boolean;
  
  /** Error if attempt failed */
  error?: WhoisError;
  
  /** Additional metadata specific to the transport */
  metadata?: Record<string, unknown>;
}

/**
 * Result from a single transport attempt
 */
export interface TransportResult {
  /** Whether the transport succeeded */
  success: boolean;
  
  /** Protocol used */
  protocol: TransportProtocol;
  
  /** Raw data returned (UTF-8 text for all protocols) */
  data?: string;
  
  /** Transport attempt metadata */
  attempt: TransportAttemptMetadata;
  
  /** Structured data (for RDAP responses) */
  structured?: unknown;
}

// ============================================================================
// TLD Eligibility
// ============================================================================

/**
 * Information about TLD support for different protocols
 */
export interface TldEligibility {
  /** The extracted TLD */
  tld: string;
  
  /** Whether RDAP is available for this TLD */
  rdapAvailable: boolean;
  
  /** Available RDAP endpoints (in preference order) */
  rdapEndpoints: string[];
  
  /** Whether WHOIS is available for this TLD */
  whoisAvailable: boolean;
  
  /** Available WHOIS servers (in preference order) */
  whoisServers: string[];
  
  /** Fallback order to attempt */
  fallbackOrder: TransportProtocol[];
  
  /** Whether this TLD has special handling requirements */
  specialHandling?: {
    /** Requires specific query format */
    queryFormat?: string;
    
    /** Has rate limiting */
    rateLimited?: boolean;
    
    /** Requires authentication */
    requiresAuth?: boolean;
    
    /** Additional notes */
    notes?: string;
  };
}

// ============================================================================
// Coordinator Configuration
// ============================================================================

/**
 * Configuration options for the coordinator
 */
export interface CoordinatorOptions {
  /** Overall timeout for the entire lookup process */
  timeoutMs?: number;
  
  /** Maximum retries per transport */
  maxRetries?: number;
  
  /** Whether to prefer RDAP over WHOIS when both are available */
  preferRdap?: boolean;
  
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
  
  /** Whether to include debug information in results */
  includeDebugInfo?: boolean;
  
  /** Custom transport-specific options */
  transports?: {
    rdap?: Partial<RdapTransportOptions>;
    whois?: Partial<WhoisTransportOptions>; 
    metadata?: Partial<MetadataTransportOptions>;
  };
  
  /** Custom fallback order (overrides TLD-based logic) */
  customFallbackOrder?: TransportProtocol[];
  
  /** Whether to fail fast on first transport success */
  failFast?: boolean;
}

// ============================================================================
// Coordinator Results
// ============================================================================

/**
 * Complete result from the coordinator
 */
export interface CoordinatorResult {
  /** Original query string */
  query: string;
  
  /** Detected TLD */
  tld: string;
  
  /** Transport that provided the successful result */
  source: TransportProtocol;
  
  /** UTF-8 normalized response data */
  data: string;
  
  /** Whether the lookup succeeded */
  success: boolean;
  
  /** Error if lookup failed */
  error?: WhoisError;
  
  /** Total time for the entire lookup process */
  totalDurationMs: number;
  
  /** Detailed information about all transport attempts */
  attempts: TransportAttemptMetadata[];
  
  /** TLD eligibility information used */
  eligibility: TldEligibility;
  
  /** Structured data (when available from RDAP) */
  structured?: unknown;
  
  /** Additional metadata and debug information */
  metadata: {
    /** Number of transports attempted */
    transportsAttempted: number;
    
    /** Number of total retry attempts across all transports */
    totalRetries: number;
    
    /** Whether the result was served from cache */
    fromCache?: boolean;
    
    /** Warnings encountered during lookup */
    warnings?: string[];
    
    /** Debug information (if includeDebugInfo was true) */
    debug?: {
      /** TLD extraction details */
      tldExtraction?: any;
      
      /** Server resolution details */
      serverResolution?: any;
      
      /** Transport selection logic */
      transportSelection?: any;
    };
  };
}

// ============================================================================
// Transport Interface
// ============================================================================

/**
 * Common interface for all transport implementations
 */
export interface Transport {
  /** Protocol identifier */
  readonly protocol: TransportProtocol;
  
  /**
   * Execute a query using this transport
   * @param query - The domain/IP/ASN to query
   * @param options - Transport-specific options
   * @returns Promise resolving to transport result
   */
  query(query: string, options: any): Promise<TransportResult>;
  
  /**
   * Check if this transport can handle the given query
   * @param query - The query to check
   * @param eligibility - TLD eligibility information
   * @returns Whether this transport can handle the query
   */
  canHandle(query: string, eligibility: TldEligibility): boolean;
  
  /**
   * Get priority for this transport given the eligibility
   * @param eligibility - TLD eligibility information
   * @returns Priority (higher = preferred)
   */
  getPriority(eligibility: TldEligibility): number;
}

// ============================================================================
// Observability and Metrics
// ============================================================================

/**
 * Statistics for a specific server/endpoint
 */
export interface ServerStats {
  /** Server identifier */
  server: string;
  
  /** Protocol */
  protocol: TransportProtocol;
  
  /** Total number of attempts */
  totalAttempts: number;
  
  /** Number of successful attempts */
  successfulAttempts: number;
  
  /** Number of failed attempts */
  failedAttempts: number;
  
  /** Average response time in milliseconds */
  averageResponseTime: number;
  
  /** Timestamp of last attempt */
  lastAttemptTime: number;
  
  /** Last error encountered */
  lastError?: WhoisError;
  
  /** Success rate (0-1) */
  successRate: number;
}

/**
 * Interface for tracking transport attempts and server performance
 */
export interface AttemptTracker {
  /**
   * Record a transport attempt
   * @param attempt - Attempt metadata to record
   */
  recordAttempt(attempt: TransportAttemptMetadata): void;
  
  /**
   * Get statistics for all servers
   * @returns Array of server statistics
   */
  getServerStats(): ServerStats[];
  
  /**
   * Get statistics for a specific server
   * @param server - Server identifier
   * @param protocol - Protocol used
   * @returns Server statistics or undefined if not found
   */
  getServerStats(server: string, protocol: TransportProtocol): ServerStats | undefined;
  
  /**
   * Reset statistics (useful for testing)
   */
  reset(): void;
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Domain extraction result
 */
export interface DomainInfo {
  /** Full domain name */
  domain: string;
  
  /** Extracted TLD */
  tld: string;
  
  /** Domain labels (subdomains) */
  labels: string[];
  
  /** Whether this appears to be a valid domain */
  isValid: boolean;
  
  /** Whether this is an internationalized domain */
  isInternationalized: boolean;
}

/**
 * Query classification result
 */
export interface QueryInfo {
  /** Original query */
  query: string;
  
  /** Detected query type */
  type: 'domain' | 'ipv4' | 'ipv6' | 'asn' | 'unknown';
  
  /** Normalized query value */
  normalized: string;
  
  /** Domain information (if type is 'domain') */
  domainInfo?: DomainInfo;
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * Coordinator-specific error codes
 */
export type CoordinatorErrorCode = 
  | 'tld_not_supported'
  | 'no_transports_available'
  | 'all_transports_failed'
  | 'coordination_timeout'
  | 'invalid_query'
  | 'configuration_error';

/**
 * Extended error for coordinator operations
 */
export interface CoordinatorError extends Error {
  /** Error code */
  code: CoordinatorErrorCode;
  
  /** Original query that failed */
  query?: string;
  
  /** TLD that was being processed */
  tld?: string;
  
  /** Transport attempts made before failure */
  attempts?: TransportAttemptMetadata[];
  
  /** Underlying cause */
  cause?: Error;
}

// ============================================================================
// Mock and Testing Types
// ============================================================================

/**
 * Configuration for mocking transport behavior
 */
export interface MockTransportConfig {
  /** Protocol to mock */
  protocol: TransportProtocol;
  
  /** Predefined responses */
  responses: Array<{
    /** Server pattern to match */
    server?: string | RegExp;
    
    /** Domain pattern to match */
    domain?: string | RegExp;
    
    /** Whether this response should succeed */
    success: boolean;
    
    /** Data to return on success */
    data?: string;
    
    /** Error to return on failure */
    error?: WhoisError;
    
    /** Artificial delay in milliseconds */
    delay?: number;
    
    /** Structured data (for RDAP) */
    structured?: unknown;
  }>;
  
  /** Global delay for all requests */
  globalDelay?: number;
  
  /** Whether all requests should fail */
  shouldFail?: boolean;
  
  /** Default response when no specific match is found */
  defaultResponse?: {
    success: boolean;
    data?: string;
    error?: WhoisError;
  };
}