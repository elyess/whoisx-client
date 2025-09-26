/**
 * TypeScript contracts for the unified decoding pipeline
 * 
 * This module defines the core types used across the decoding infrastructure
 * to ensure consistent handling of encoding detection, normalization, and
 * metadata preservation across WHOIS and RDAP transports.
 */

/**
 * Normalization profiles for different protocols
 */
export type NormalizationProfile = 'whois' | 'rdap';

/**
 * Source of encoding detection/determination
 */
export type EncodingSource = 
  | 'bom'              // Byte Order Mark detected
  | 'http-header'      // Content-Type charset parameter
  | 'whois-fallback'   // WHOIS-specific fallback encodings
  | 'ml-detect'        // Statistical/ML detection
  | 'assumed-utf8'     // No detection possible, assumed UTF-8
  | 'latin1-fallback'  // Final fallback to preserve bytes as chars
  | 'gbk-fallback'     // Fallback for Chinese content
  | 'unknown';         // Could not determine source

/**
 * Comprehensive result of text decoding with metadata
 */
export interface DecodedText {
  /** Normalized UTF-8 text content */
  text: string;
  
  /** Detected or determined encoding name (canonical form) */
  detectedEncoding: string;
  
  /** How the encoding was determined */
  source?: EncodingSource;
  
  /** Detection confidence score (0..1) if available */
  confidence?: number;
  
  /** Whether decoding errors were encountered and repaired */
  hadErrors?: boolean;
  
  /** Whether input was transcoded from non-UTF-8 to UTF-8 */
  wasTranscoded?: boolean;
  
  /** Original charset from header or server hint */
  originalCharset?: string | null;
}

/**
 * Options for the decoding process
 */
export interface DecodeOptions {
  /** Charset hint from HTTP Content-Type header */
  headerCharset?: string | null;
  
  /** Normalization profile to apply */
  normalization?: NormalizationProfile;
  
  /** TLD hint for encoding selection (e.g., 'ru' might favor Cyrillic) */
  tldHint?: string;
  
  /** Server hostname hint for encoding selection */
  serverHint?: string;
}

/**
 * Enhanced encoding metadata for API responses
 */
export interface EncodingMetadata {
  /** ML-detected or fallback encoding */
  detected: string;
  
  /** charset from Content-Type header (WHOIS rarely has this) */
  fromHeader?: string | null;
  
  /** How the encoding was determined */
  source?: EncodingSource;
  
  /** 0..1 detection confidence if available */
  confidence?: number;
  
  /** Decoding errors encountered/repaired */
  hadErrors?: boolean;
  
  /** Input encoding != UTF-8, transcoded */
  wasTranscoded?: boolean;
}

/**
 * Timing metadata for transport operations
 */
export interface TransportTiming {
  /** Operation start timestamp (performance.now()) */
  startedAt?: number;
  
  /** Total operation duration in milliseconds */
  totalMs?: number;
  
  /** DNS resolution time if available */
  dnsMs?: number;
  
  /** Connection establishment time if available */
  connectMs?: number;
  
  /** Time to first byte if available */
  ttfbMs?: number;
}

/**
 * Enhanced RDAP HTTP transport result (internal)
 * 
 * Breaking change from current implementation - now returns Buffer
 * instead of parsed JSON to allow centralized decoding.
 */
export interface RdapHttpResult {
  /** Raw response bytes (post-decompression is OK) */
  buffer: Buffer;
  
  /** HTTP status code */
  status: number;
  
  /** Final URL (after redirects) */
  url: string;
  
  /** Redirect chain if any */
  redirects: string[];
  
  /** Response headers (normalized to lowercase keys) */
  headers: Record<string, string>;
  
  /** Parsed Content-Type header value */
  contentType?: string;
  
  /** Extracted charset from Content-Type header */
  charsetFromHeader?: string | null;
  
  /** HTTP version if available */
  httpVersion?: string;
  
  /** Remote IP address if available */
  remoteIp?: string;
  
  /** Timing breakdown */
  timing?: TransportTiming;
}

/**
 * WHOIS API response with enhanced encoding metadata
 * 
 * Backward compatible - only adds new fields.
 */
export interface WhoisApiResponse {
  /** Original query string (normalized) */
  query: string;
  
  /** Detected query type */
  type: 'domain' | 'ip' | 'asn' | 'unknown';
  
  /** Final protocol used for successful lookup */
  source: 'whois';
  
  /** Complete metadata across all transports used */
  meta: {
    query: string;
    type: 'domain' | 'ip' | 'asn' | 'unknown';
    serverChain: string[];
    transportHistory: Array<{
      transport: 'whois';
      server: string;
      port?: number;
      startedAt: string;
      durationMs?: number;
      bytesSent?: number;
      bytesReceived?: number;
      status?: 'ok' | 'timeout' | 'error' | 'not_found' | 'unsupported';
      note?: string;
    }>;
    detectedEncoding?: string;
  };
  
  /** UTF-8 WHOIS text (existing field) */
  whoisText?: string;
  
  // NEW FIELDS (additive, backward-compatible):
  
  /** Normalized UTF-8 content (same as whoisText, but consistently named) */
  text: string;
  
  /** Comprehensive encoding metadata */
  encoding: EncodingMetadata;
  
  /** Original response bytes */
  raw: Buffer;
}

/**
 * RDAP API response with enhanced encoding metadata
 * 
 * Backward compatible - only adds new fields.
 */
export interface RdapApiResponse {
  /** Normalized query string */
  query: string;
  
  /** Final protocol used for successful lookup */
  protocol: 'rdap';
  
  /** Formatted WHOIS-like text (existing field, unchanged) */
  raw: string;
  
  /** Source URL */
  source: string;
  
  /** RDAP metadata (existing field) */
  meta: Record<string, unknown> & {
    elapsedMs?: number;
  };
  
  // NEW FIELDS (additive, backward-compatible):
  
  /** Parsed RDAP JSON object */
  json: any;
  
  /** Decoded UTF-8 text used for JSON parsing */
  text: string;
  
  /** Comprehensive encoding metadata */
  encoding: EncodingMetadata;
  
  /** Original response bytes */
  buffer: Buffer;
  
  /** HTTP status code */
  status: number;
  
  /** Response headers */
  headers: Record<string, string>;
  
  /** Final URL (after redirects) */
  url: string;
  
  /** Redirect chain if any */
  redirects: string[];
}

/**
 * Legacy result from current LookupResult type for backward compatibility
 */
export interface LegacyLookupResult {
  /** Normalized query string */
  query: string;
  
  /** Detected query type */
  type: 'domain' | 'ip' | 'asn' | 'unknown';
  
  /** Final protocol used for successful lookup */
  source: 'rdap' | 'whois';
  
  /** RDAP JSON data (when available) */
  rdap?: unknown;
  
  /** UTF-8 WHOIS text (when source='whois') */
  whoisText?: string;
  
  /** Complete metadata across all transports used */
  meta: {
    query: string;
    type: 'domain' | 'ip' | 'asn' | 'unknown';
    serverChain: string[];
    transportHistory: Array<{
      transport: 'rdap' | 'whois';
      server: string;
      port?: number;
      startedAt: string;
      durationMs?: number;
      bytesSent?: number;
      bytesReceived?: number;
      status?: 'ok' | 'timeout' | 'error' | 'not_found' | 'unsupported';
      note?: string;
    }>;
    detectedEncoding?: string;
  };
}