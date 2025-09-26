/**
 * Shared types and interfaces for community WHOIS server sources
 */

// Re-export types from the main schema
export type {
  TldService,
  SourceInfo,
  VerificationStatus,
  RetryPolicy,
  DEFAULT_RETRY_POLICY,
  DEFAULT_TIMEOUT_MS,
  DEFAULT_WHOIS_PORT,
  SOURCE_PRIORITIES,
  INITIAL_RELIABILITY_SCORES
} from '../../../../src/tlds/schema.js';

/**
 * Warning categories for data quality issues
 */
export type WarningCategory = 
  | 'invalid-hostname'
  | 'invalid-port'  
  | 'invalid-tld'
  | 'unknown-format'
  | 'empty-service'
  | 'normalization'
  | 'duplicate-service'
  | 'skipped-entry';

/**
 * A single warning with category and context
 */
export interface Warning {
  category: WarningCategory;
  message: string;
  tld?: string;
  sourceId?: string;
  data?: any;
}

/**
 * Collection of warnings with categorization
 */
export interface WarningsCollector {
  warnings: Warning[];
  addWarning: (warning: Omit<Warning, 'sourceId'>, sourceId?: string) => void;
  getCountsByCategory: () => Record<WarningCategory, number>;
  getCountsBySource: () => Record<string, number>;
  getSummary: () => WarningsSummary;
  clear: () => void;
}

/**
 * Summary of warnings for reporting
 */
export interface WarningsSummary {
  total: number;
  byCategory: Record<WarningCategory, number>;
  bySource: Record<string, number>;
  examples: Record<WarningCategory, Warning[]>;
}

/**
 * Hostname validation result
 */
export interface HostnameValidationResult {
  valid: boolean;
  normalizedHost: string;
  port?: number;
  reasons: string[];
}

/**
 * TLD validation result  
 */
export interface TldValidationResult {
  valid: boolean;
  normalizedTld: string;
  reasons: string[];
}

/**
 * Raw payload from a community source (before parsing)
 */
export type CommunityRawPayload = string | Record<string, any> | any[];

/**
 * Fetch options for community sources
 */
export interface CommunityFetchOptions {
  offline?: boolean;
  forceRefresh?: boolean;
  timeout?: number;
}

/**
 * Parsed entry from a community source
 */
export interface ParsedCommunityEntry {
  tld: string;
  services: TldService[];
  warnings: Warning[];
}

/**
 * Context provided to parsers
 */
export interface ParseContext {
  sourceId: string;
  sourceUrl: string;
  fetchedAt: string;
  warningsCollector: WarningsCollector;
}

/**
 * Definition of a community source
 */
export interface CommunitySource {
  /** Unique identifier for this source (e.g., "weppos") */
  id: string;
  
  /** Human-readable label */
  label: string;
  
  /** Homepage URL for this source */
  homepage: string;
  
  /** Data URL to fetch from */
  dataUrl: string;
  
  /** Fetch raw data with caching support */
  fetch: (options?: CommunityFetchOptions) => Promise<CommunityRawPayload>;
  
  /** Parse raw payload into TLD service entries */
  parse: (payload: CommunityRawPayload, context: ParseContext) => Promise<ParsedCommunityEntry[]>;
}

/**
 * Aggregated output format
 */
export interface CommunityAggregatedOutput {
  tlds: Record<string, {
    services: TldService[];
  }>;
  meta: {
    schemaVersion: number;
    generatedAt: string;
    sources: Pick<SourceInfo, 'origin' | 'sourceUrl' | 'retrievedAt'>[];
    totalTlds: number;
    totalServices: number;
    warningCounts: Record<WarningCategory, number>;
  };
}

/**
 * Processing statistics
 */
export interface ProcessingStats {
  totalSources: number;
  totalTlds: number;
  totalServices: number;
  invalidSkipped: number;
  duplicatesSkipped: number;
  warningsTotal: number;
}