/**
 * @packageDocumentation
 * Unified TLD Schema for WHOIS and RDAP Services
 * 
 * This module defines the comprehensive data model for TLD server mappings,
 * supporting multiple protocols (WHOIS, RDAP, HTTP) with source attribution,
 * verification status, and metadata tracking.
 * 
 * ## Data Sources
 * 
 * The schema accommodates data from multiple authoritative sources:
 * - **IANA Root Zone Database**: Official list of TLDs and their operators
 * - **RDAP Bootstrap Registry**: RFC 7482 compliant RDAP endpoint mappings
 * - **Community-curated overrides**: Project-maintained corrections and annotations
 * 
 * ## Usage
 * 
 * This schema is used by the TLD generator pipeline to create typed artifacts
 * that power the library's server resolution logic. Generated files are excluded
 * from API docs but the schema types are part of the stable public API.
 * 
 * @version 1.0.0
 * @since 0.1.0
 */

/**
 * Current schema version for backward compatibility tracking.
 * 
 * This version number is incremented when breaking changes are made
 * to the schema structure that would require migration of existing data.
 */
export const SCHEMA_VERSION = 1;

/**
 * Supported protocols for TLD services.
 * 
 * @example
 * ```typescript
 * const protocols: TldProtocol[] = ['whois', 'rdap', 'http'];
 * ```
 */
export type TldProtocol = 'whois' | 'rdap' | 'http';

/**
 * Retry policy configuration for service connections
 */
export interface RetryPolicy {
  /** Maximum number of retry attempts (default: 3) */
  maxAttempts: number;
  
  /** Initial delay between attempts in milliseconds (default: 1000) */
  initialDelayMs: number;
  
  /** Maximum delay between attempts in milliseconds (default: 30000) */
  maxDelayMs: number;
  
  /** Backoff strategy for retry delays */
  backoffStrategy: 'exponential' | 'linear' | 'none';
  
  /** Whether to add random jitter to delays (default: true) */
  jitter: boolean;
}

/**
 * Service verification status
 */
export type VerificationStatus = 'unknown' | 'verified' | 'unreachable' | 'deprecated';

/**
 * Source origin for service information.
 * 
 * Indicates where the TLD service configuration was obtained:
 * - `iana`: Official IANA root zone database
 * - `rdap`: RDAP bootstrap registry (RFC 7482)
 * - `community`: Community-maintained corrections
 * - `manual`: Manually configured entries
 * - `heuristic`: Inferred from patterns or fallbacks
 * 
 * @example
 * ```typescript
 * const source: SourceOrigin = 'iana';
 * ```
 */
export type SourceOrigin = 'iana' | 'rdap' | 'community' | 'manual' | 'heuristic';

/**
 * Source attribution and reliability information
 */
export interface SourceInfo {
  /** Origin of the service information */
  origin: SourceOrigin;
  
  /** Priority score (1.0 = highest, 0.0 = lowest) */
  priority: number;
  
  /** When this information was retrieved (ISO 8601 string) */
  retrievedAt: string;
  
  /** When this service was last verified (optional, ISO 8601 string) */
  verifiedAt?: string;
  
  /** Current verification status */
  verificationStatus: VerificationStatus;
  
  /** Reliability score from 0.0 to 1.0 based on source and verification */
  reliabilityScore: number;
  
  /** Optional notes about this source or service */
  notes?: string;
  
  /** Source URL where this information was obtained */
  sourceUrl?: string;
}

/**
 * RDAP-specific metadata and capabilities
 */
export interface RdapMetadata {
  /** RDAP base URL (e.g., "https://rdap.verisign.com/net/v1/") */
  baseUrl: string;
  
  /** RDAP conformance levels supported */
  rdapConformance: string[];
  
  /** Help URLs provided by the RDAP service */
  helpUrls: string[];
  
  /** Notices from the RDAP service (can be strings or structured objects) */
  notices: string[];
  
  /** Terms of service URL if provided */
  termsOfServiceUrl?: string;
  
  /** Rate limiting policy description */
  rateLimitPolicy?: string;
  
  /** Whether the service supports search queries */
  supportsSearch?: boolean;
  
  /** Additional service URLs (e.g., for specific query types) */
  services?: string[];
}

/**
 * Single service endpoint configuration for a TLD.
 * 
 * Represents a complete service endpoint that can handle queries for a specific TLD,
 * including connection parameters, retry policies, and source attribution.
 * 
 * @example
 * ```typescript
 * const service: TldService = {
 *   id: 'com-whois-primary',
 *   protocol: 'whois',
 *   host: 'whois.verisign-grs.com',
 *   port: 43,
 *   timeoutMs: 10000,
 *   retry: { maxAttempts: 3, initialDelayMs: 1000, maxDelayMs: 30000, backoffStrategy: 'exponential', jitter: true },
 *   source: { origin: 'iana', priority: 1.0, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: 'verified', reliabilityScore: 0.95 },
 *   status: 'verified'
 * };
 * ```
 */
export interface TldService {
  /** 
   * Unique identifier for this service within the TLD.
   * Used to reference and prioritize services when multiple options exist.
   */
  id: string;
  
  /** 
   * Protocol used by this service.
   * Determines how queries are formatted and transmitted.
   */
  protocol: TldProtocol;
  
  /** 
   * Service host endpoint.
   * 
   * Format varies by protocol:
   * - WHOIS: hostname only (e.g., "whois.verisign-grs.com")
   * - RDAP: full URL with path (e.g., "https://rdap.verisign.com/net/v1/")
   * - HTTP: full URL or hostname for custom implementations
   */
  host: string;
  
  /** 
   * Port number - required for WHOIS (default: 43), optional for RDAP/HTTP 
   * RDAP and HTTP services typically use standard ports (443, 80)
   */
  port?: number;
  
  /** Connection timeout in milliseconds (default: 8000) */
  timeoutMs: number;
  
  /** Retry policy for failed connections */
  retry: RetryPolicy;
  
  /** RDAP-specific metadata (only present when protocol is 'rdap') */
  rdap?: RdapMetadata;
  
  /** Source attribution and reliability information */
  source: SourceInfo;
  
  /** Current verification status of this service */
  status: VerificationStatus;
  
  /** 
   * Optional weight for load balancing or preference (higher = preferred)
   * Used when multiple services exist for the same protocol
   */
  weight?: number;
  
  /** Reason why this service is disabled (if status is 'deprecated' or 'unreachable') */
  disabledReason?: string;
}

/**
 * Complete configuration for a single TLD
 */
export interface TldServer {
  /** The TLD (without leading dot, e.g., "com", "org") */
  tld: string;
  
  /** All available services for this TLD, ordered by priority */
  services: TldService[];
  
  /** ID of the default/preferred service (typically highest priority) */
  defaultServiceId?: string;
  
  /** When this TLD configuration was last updated (ISO 8601 string) */
  lastUpdated: string;
  
  /** Optional notes about this TLD or its services */
  notes?: string;
}

/**
 * Build-time metadata about the generated TLD data
 */
export interface GenerationMetadata {
  /** Schema version used to generate this data */
  schemaVersion: number;
  
  /** When this data was generated (ISO 8601 string) */
  generatedAt: string;
  
  /** Total number of TLDs in the dataset */
  totalTlds: number;
  
  /** Total number of services across all TLDs */
  totalServices: number;
  
  /** Service count by protocol */
  perProtocolCoverage: {
    whois: number;
    rdap: number;
    http: number;
  };
  
  /** Service count by source origin */
  perOriginCounts: {
    iana: number;
    rdap: number;
    community: number;
    manual: number;
    heuristic: number;
  };
  
  /** Verification status counts */
  verifiedCounts: {
    verified: number;
    unknown: number;
    unreachable: number;
    deprecated: number;
  };
  
  /** When each source was last refreshed */
  lastSourceRefresh: Record<string, string>;
  
  /** Any warnings or issues encountered during generation */
  warnings: string[];
}

/**
 * Default retry policy configuration
 */
export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffStrategy: 'exponential',
  jitter: true,
};

/**
 * Default timeout for service connections (8 seconds)
 */
export const DEFAULT_TIMEOUT_MS = 8000;

/**
 * Default WHOIS port
 */
export const DEFAULT_WHOIS_PORT = 43;

/**
 * Source priority mapping - higher values indicate higher priority
 */
export const SOURCE_PRIORITIES: Record<SourceOrigin, number> = {
  iana: 1.0,
  rdap: 0.95,
  manual: 0.9,
  community: 0.7,
  heuristic: 0.4,
};

/**
 * Initial reliability scores by source origin
 */
export const INITIAL_RELIABILITY_SCORES: Record<SourceOrigin, number> = {
  iana: 1.0,
  rdap: 0.95,
  manual: 0.9,
  community: 0.7,
  heuristic: 0.4,
};