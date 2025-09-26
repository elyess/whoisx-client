export type TransportKind = 'auto' | 'tcp' | 'https';

export interface LookupOptions {
  /** Timeout in milliseconds (default: 10000) */
  timeoutMs?: number;

  /** Transport preference (default: "auto") */
  transport?: TransportKind;

  /** Maximum referral follows (default: 3) */
  follow?: number;

  /** AbortSignal for cancellation */
  signal?: AbortSignal;

  /** Prefer RDAP over WHOIS when available (default: true) */
  preferRdap?: boolean;
  
  /** Number of retries on network failures (default: 2) */
  retries?: number;
  
  /** Maximum response size in bytes */
  maxResponseSize?: number;
  
  /** Maximum concurrent requests for batch operations (default: 3) */
  maxConcurrency?: number;
  
  /** Work offline using only static data (default: false) */
  offline?: boolean;
}

export interface LookupResult {
  /** Original query string */
  query: string;

  /** Protocol used: "rdap" or "whois" */
  protocol: 'rdap' | 'whois';

  /** TLD of the queried domain (if applicable) */
  tld?: string;

  /** Response text (always UTF-8 normalized) */
  raw: string;

  /** Encoding contract (always "utf-8") */
  encoding: 'utf-8';

  /** Source server/registry endpoint */
  source: string;

  /** Additional metadata */
  meta?: Record<string, unknown>;
}
