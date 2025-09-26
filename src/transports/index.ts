/**
 * Transport layer implementations for WHOIS queries
 */

import { WhoisError } from '../errors.js';

// Re-export the main TCP transport and its types
export { whoisTcp } from './whoisTcp.js';
export type { 
  WhoisTcpOptions, 
  WhoisTcpResult, 
  Referral
} from './types.js';
export { WHOIS_TCP_DEFAULTS } from './types.js';
export { parseReferral, extractReferralHost } from './referral.js';

// Re-export RDAP HTTP transport
export { rdapHttp } from './rdapHttp.js';
export type { RdapHttpOptions } from './rdapHttp.js';

// Legacy interface for backward compatibility
export interface TransportOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface TransportResult {
  data: Buffer;
  source: string;
}

/**
 * Legacy TCP transport wrapper for backward compatibility
 * 
 * @deprecated Use whoisTcp directly instead
 */
export async function tcpTransport(
  host: string,
  port: number,
  query: string,
  options?: TransportOptions
): Promise<TransportResult> {
  const { whoisTcp } = await import('./whoisTcp.js');
  
  const result = await whoisTcp(host, query, {
    port,
    responseTimeoutMs: options?.timeoutMs,
    signal: options?.signal,
  });
  
  return {
    data: result.buffer,
    source: `${host}:${port}`,
  };
}

/**
 * HTTPS transport stub - not yet implemented
 */
export async function httpsTransport(
  url: string,
  options?: TransportOptions
): Promise<TransportResult> {
  throw new WhoisError('transport_failure', 'HTTPS transport not yet implemented', {
    server: url,
    attempt: 1,
  });
}
