/**
 * WHOIS TCP transport layer implementation
 */

import * as net from 'node:net';
import { performance } from 'node:perf_hooks';

import { 
  createTimeoutError,
  createRetryExhaustedError,
  mapToWhoisError 
} from '../errors.js';
import { retryWithJitter } from '../util/retryWithJitter.js';
import { normalizeQuery, toWhoisQuery, resolveServers } from '../whois/queryFormat.js';

import { parseReferral } from './referral.js';
import type { WhoisTcpOptions, WhoisTcpResult } from './types.js';

type ResolvedWhoisTcpOptions = Required<Omit<WhoisTcpOptions, 'maxBytes' | 'signal'>> &
  Pick<WhoisTcpOptions, 'maxBytes' | 'signal'>;

/**
 * Default configuration values
 */
const DEFAULTS = {
  port: 43,
  connectTimeoutMs: 2500,
  responseTimeoutMs: 10000, 
  retries: 2,
  backoffMs: 250,
  queryTerminator: '\r\n',
} as const;

/**
 * Network error codes that should trigger retries
 */
const RETRYABLE_ERROR_CODES = new Set([
  'ETIMEDOUT',
  'ECONNRESET', 
  'EHOSTUNREACH',
  'ECONNREFUSED',
  'EPIPE',
  'ENOTFOUND',
  'EAI_AGAIN',
]);

/**
 * Checks if an error should trigger a retry attempt
 */
function shouldRetryError(error: unknown): boolean {
  const anyErr = error as { code?: string; name?: string; message?: string };
  const code = anyErr?.code;
  
  // Don't retry abort errors
  if (anyErr?.name === 'AbortError') {
    return false;
  }
  
  // Don't retry max size exceeded errors
  if (code === 'EMAXSIZE' || anyErr?.message?.includes('max size')) {
    return false;
  }
  
  // Retry known network error codes
  if (code && RETRYABLE_ERROR_CODES.has(code)) {
    return true;
  }
  
  // Retry timeout errors
  if (anyErr?.name === 'TimeoutError' || code === 'ETIMEOUT') {
    return true;
  }
  
  return false;
}

/**
 * Establishes TCP connection and performs WHOIS query
 * 
 * @param host Target WHOIS server hostname
 * @param query Query string to send
 * @param options Configuration options
 * @returns Promise resolving to WHOIS TCP result with raw buffer and metadata
 */
async function performTcpQuery(
  host: string,
  query: string,
  options: ResolvedWhoisTcpOptions,
  attempt: number
): Promise<WhoisTcpResult> {
  const startTime = performance.now();
  const { port, connectTimeoutMs, responseTimeoutMs, maxBytes, queryTerminator, signal } = options;
  
  return new Promise<WhoisTcpResult>((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    let responseBytes = 0;
    const chunks: Buffer[] = [];
    let truncated = false;
    let responseTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let connectTimeoutId: ReturnType<typeof setTimeout> | null = null;
    
    // Track if we've cleaned up to avoid double cleanup
    let cleaned = false;
    
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      
      if (connectTimeoutId) clearTimeout(connectTimeoutId);
      if (responseTimeoutId) clearTimeout(responseTimeoutId);
      
      // Remove all listeners to prevent memory leaks
      socket.removeAllListeners();
      
      // Destroy socket if still connected
      if (!socket.destroyed) {
        socket.destroy();
      }
    };
    
    const resetResponseTimeout = () => {
      if (responseTimeoutId) clearTimeout(responseTimeoutId);
      responseTimeoutId = setTimeout(() => {
        const error = createTimeoutError('response', responseTimeoutMs, host, attempt);
        cleanup();
        reject(error);
      }, responseTimeoutMs);
    };
    
    // Set connect timeout
    connectTimeoutId = setTimeout(() => {
      const error = createTimeoutError('connect', connectTimeoutMs, host, attempt);
      cleanup();
      reject(error);
    }, connectTimeoutMs);
    
    // Handle AbortSignal
    const onAbort = () => {
      cleanup();
      const reason = (signal as { reason?: Error })?.reason ?? new Error('Operation was aborted');
      reject(mapToWhoisError(reason, { 
        code: 'aborted', 
        message: 'WHOIS TCP query was aborted',
        server: `${host}:${port}`,
        attempt 
      }));
    };
    
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
    
    // Connection established
    socket.once('connect', () => {
      // Clear connect timeout - we're connected
      if (connectTimeoutId) {
        clearTimeout(connectTimeoutId);
        connectTimeoutId = null;
      }
      
      // Set socket options for optimal performance
      socket.setNoDelay(true);
      socket.setKeepAlive(true);
      
      // Send the query
      const queryLine = query + queryTerminator;
      socket.write(queryLine, 'utf8');
      
      // Start response timeout
      resetResponseTimeout();
    });
    
    // Handle incoming data
    socket.on('data', (chunk: Buffer) => {
      // Reset response timeout on each data chunk
      resetResponseTimeout();
      
      responseBytes += chunk.length;
      
      // Check for max size limit
      if (maxBytes && responseBytes > maxBytes) {
        truncated = true;
        const availableBytes = maxBytes - (responseBytes - chunk.length);
        if (availableBytes > 0) {
          chunks.push(chunk.subarray(0, availableBytes));
        }
        
        // Immediately close and resolve with truncated data
        cleanup();
        const elapsedMs = performance.now() - startTime;
        const buffer = Buffer.concat(chunks);
        const referral = parseReferral(buffer, host);
        
        resolve({
          buffer,
          elapsedMs,
          referralHost: referral?.host ?? null,
          referral,
          truncated: true,
          remote: { host, port },
          attempt,
        });
        return;
      }
      
      chunks.push(chunk);
    });
    
    // Connection ended normally
    socket.once('end', () => {
      cleanup();
      const elapsedMs = performance.now() - startTime;
      const buffer = Buffer.concat(chunks);
      const referral = parseReferral(buffer, host);
      
      resolve({
        buffer,
        elapsedMs,
        referralHost: referral?.host ?? null,
        referral,
        truncated,
        remote: { host, port },
        attempt,
      });
    });
    
    // Handle connection errors
    socket.once('error', (err: Error) => {
      cleanup();
      
      // Enhance error with context
      const enhancedError = mapToWhoisError(err, {
        code: 'transport_failure',
        message: `TCP connection failed: ${err.message}`,
        server: `${host}:${port}`,
        attempt,
      });
      
      reject(enhancedError);
    });
    
    // Handle unexpected close
    socket.once('close', (hadError) => {
      cleanup();
      
      // If we already resolved/rejected, don't do anything
      if (cleaned) return;
      
      if (hadError) {
        reject(mapToWhoisError(new Error('Socket closed with error'), {
          code: 'transport_failure',
          message: 'TCP connection closed unexpectedly',
          server: `${host}:${port}`,
          attempt,
        }));
      } else {
        // Normal close - treat as end
        const elapsedMs = performance.now() - startTime;
        const buffer = Buffer.concat(chunks);
        const referral = parseReferral(buffer, host);
        
        resolve({
          buffer,
          elapsedMs,
          referralHost: referral?.host ?? null,
          referral,
          truncated,
          remote: { host, port },
          attempt,
        });
      }
    });
  });
}

/**
 * High-level WHOIS query function using centralized query helpers
 * 
 * Automatically normalizes the input, resolves the appropriate server,
 * and performs the WHOIS query.
 * 
 * @param input Query input (domain, IP, ASN, etc.)
 * @param options Configuration options
 * @returns Promise resolving to WHOIS result with raw buffer and metadata
 * 
 * @example
 * ```typescript
 * const result = await whoisQuery('example.com');
 * console.log(result.referralHost); // e.g., 'whois.example.com'
 * console.log(result.buffer.toString('utf8')); // Raw WHOIS response
 * ```
 */
export async function whoisQuery(
  input: string,
  options: WhoisTcpOptions = {}
): Promise<WhoisTcpResult> {
  // Normalize the input using centralized helper
  const normalized = normalizeQuery(input);
  
  // Resolve the appropriate WHOIS server
  const servers = resolveServers(normalized);
  
  if (!servers.whoisHost) {
    throw mapToWhoisError(new Error('No WHOIS server available for this query'), {
      code: 'transport_failure',
      message: `No WHOIS server found for query: ${input}`,
      server: 'unknown',
      attempt: 1
    });
  }
  
  // Generate the properly formatted WHOIS query
  const queryString = toWhoisQuery(normalized);
  
  // Perform the low-level TCP query
  return whoisTcp(servers.whoisHost, queryString, options);
}

/**
 * Low-level WHOIS TCP query function
 * 
 * Performs WHOIS query over TCP with timeout, retry, and referral parsing.
 * Most users should use whoisQuery() instead for automatic server resolution.
 * 
 * @param host Target WHOIS server hostname
 * @param query Query string (domain, IP, ASN, etc.)
 * @param options Configuration options
 * @returns Promise resolving to WHOIS result with raw buffer and metadata
 * 
 * @example
 * ```typescript
 * const result = await whoisTcp('whois.verisign-grs.com', 'example.com');
 * console.log(result.referralHost); // e.g., 'whois.example.com'
 * console.log(result.buffer.toString('utf8')); // Raw WHOIS response
 * ```
 */
export async function whoisTcp(
  host: string,
  query: string,
  options: WhoisTcpOptions = {}
): Promise<WhoisTcpResult> {
  // Merge with defaults
  const config: ResolvedWhoisTcpOptions = {
    port: options.port ?? DEFAULTS.port,
    connectTimeoutMs: options.connectTimeoutMs ?? DEFAULTS.connectTimeoutMs,
    responseTimeoutMs: options.responseTimeoutMs ?? DEFAULTS.responseTimeoutMs,
    retries: options.retries ?? DEFAULTS.retries,
    backoffMs: options.backoffMs ?? DEFAULTS.backoffMs,
    queryTerminator: options.queryTerminator ?? DEFAULTS.queryTerminator,
  };

  if (options.maxBytes !== undefined) {
    config.maxBytes = options.maxBytes;
  }

  if (options.signal) {
    config.signal = options.signal;
  }
  
  try {
    return await retryWithJitter(
      async (attempt: number) => {
        return await performTcpQuery(host, query, config, attempt);
      },
      {
        retries: config.retries - 1, // retryWithJitter counts additional attempts
        minDelay: config.backoffMs,
        shouldRetry: (error: unknown) => shouldRetryError(error),
        onRetry: (_error: unknown, _ctx) => {
          // Optional: could add logging here in the future
          // console.debug(`WHOIS TCP retry ${ctx.attempt} for ${host}:${config.port} after ${ctx.nextDelay}ms, error:`, error);
        },
        ...(config.signal ? { signal: config.signal } : {}),
      }
    );
  } catch (error) {
    // If retries are exhausted, wrap in retry exhausted error
    if (shouldRetryError(error)) {
      throw createRetryExhaustedError(
        error as Error,
        config.retries,
        `${host}:${config.port}`
      );
    }
    
    // Otherwise re-throw the original error
    throw error;
  }
}
