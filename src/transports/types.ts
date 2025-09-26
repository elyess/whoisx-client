/**
 * WHOIS TCP transport layer type definitions
 */

/**
 * Configuration options for WHOIS TCP transport
 */
export interface WhoisTcpOptions {
  /** TCP port (default: 43) */
  port?: number;
  
  /** Connection timeout in ms (default: 2500) */
  connectTimeoutMs?: number;
  
  /** Response idle timeout in ms (default: 10000) */
  responseTimeoutMs?: number;
  
  /** Total retry attempts (default: 2) */
  retries?: number;
  
  /** Base backoff delay in ms (default: 250) */
  backoffMs?: number;
  
  /** Maximum response size in bytes (default: undefined = no limit) */
  maxBytes?: number;
  
  /** Query line terminator (default: "\r\n") */
  queryTerminator?: string;
  
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
}

/**
 * Structured referral information parsed from WHOIS response
 */
export interface Referral {
  /** Referral hostname (lowercase, no port/scheme) */
  host: string;
  
  /** Protocol scheme: 'whois' | 'http' | 'rwhois' | null */
  scheme: 'whois' | 'http' | 'rwhois' | null;
  
  /** Source classification: 'iana' | 'registry' | 'registrar' | 'notice' | 'other' */
  source: 'iana' | 'registry' | 'registrar' | 'notice' | 'other';
  
  /** Original matched line from response */
  raw: string;
}

/**
 * Result from WHOIS TCP transport operation
 */
export interface WhoisTcpResult {
  /** Raw response buffer */
  buffer: Buffer;
  
  /** Total elapsed time in milliseconds */
  elapsedMs: number;
  
  /** Referral hostname for convenience (null if no referral) */
  referralHost: string | null;
  
  /** Structured referral data (null if no referral) */
  referral: Referral | null;
  
  /** True if response was truncated due to maxBytes */
  truncated: boolean;
  
  /** Remote connection info */
  remote: {
    host: string;
    port: number;
  };
  
  /** Successful attempt number (1-based) */
  attempt: number;
}

/**
 * Default configuration values for WHOIS TCP transport
 */
export const WHOIS_TCP_DEFAULTS = {
  port: 43,
  connectTimeoutMs: 2500,
  responseTimeoutMs: 10000, 
  retries: 2,
  backoffMs: 250,
  queryTerminator: '\r\n',
} as const;