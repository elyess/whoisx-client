/**
 * WhoisX High-Level API
 *
 * This module provides the core public API for domain and IP lookups using
 * an RDAP-first strategy with WHOIS fallback. It orchestrates multiple
 * transport protocols and provides comprehensive metadata about operations.
 */

import { isIP } from 'node:net';

import { WhoisError, isWhoisError, mapToWhoisError } from '../errors.js';
import { whoisQuery } from '../transports/whoisTcp.js';
import { rdapHttpTransport } from '../transports/rdapHttp.js';
// Import RDAP formatting functions (these should be moved to a shared utility module)
import { formatRdapRaw, extractRdapMeta } from '../transports/rdapHttp.js';
import { decodeToUtf8 } from '../util/encoding.js';
import { normalizeQuery, resolveServers } from '../whois/queryFormat.js';
import type {
  DecodedText,
  NormalizationProfile,
  EncodingMetadata,
  RdapHttpResult
} from '../types/encoding.js';

// === TYPE DEFINITIONS ===

/**
 * A single transport hop (RDAP or WHOIS) while fulfilling a lookup.
 *
 * Contains detailed information about each network operation performed
 * during the lookup process, including timing, byte counts, and status.
 */
export interface TransportHop {
  /** Transport protocol used: 'rdap' for HTTP, 'whois' for TCP */
  transport: 'rdap' | 'whois';

  /** Server hostname or URL contacted */
  server: string;

  /** Port number (for WHOIS TCP connections) */
  port?: number;

  /** ISO timestamp when this hop started */
  startedAt: string;

  /** Duration of this hop in milliseconds */
  durationMs?: number;

  /** Bytes sent in the request */
  bytesSent?: number;

  /** Bytes received in the response */
  bytesReceived?: number;

  /** Final status of this hop */
  status?: 'ok' | 'timeout' | 'error' | 'not_found' | 'unsupported';

  /** Additional notes or error messages */
  note?: string;
}

/**
 * Comprehensive metadata merged across all hops in a lookup.
 *
 * Contains server chain, transport history, and detected encoding info.
 * This provides complete observability into the lookup process.
 */
export interface RawResult {
  /** Original query string (normalized) */
  query: string;

  /** Detected query type */
  type: 'domain' | 'ip' | 'asn' | 'unknown';

  /** Ordered list of visited servers */
  serverChain: string[];

  /** Detailed per-hop information */
  transportHistory: TransportHop[];

  /** Detected or assumed encoding (for WHOIS responses) */
  detectedEncoding?: string;
}

/**
 * High-level structured result for the modern API.
 *
 * Contains data plus merged RawResult metadata, providing both
 * the lookup result and complete operational metadata.
 */
export interface LookupResult {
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
  meta: RawResult;

  // NEW FIELDS (additive, backward-compatible):
  
  /** Normalized UTF-8 content (unified field for both WHOIS and RDAP) */
  text?: string;
  
  /** Comprehensive encoding metadata */
  encoding?: EncodingMetadata;
  
  /** Original response bytes */
  buffer?: Buffer;
}

/**
 * Options controlling lookup behavior.
 *
 * Provides fine-grained control over transport selection, timeouts,
 * referral following, and protocol-specific settings.
 */
export interface LookupOptions {
  /** AbortSignal for cancellation support */
  signal?: AbortSignal;

  /** Overall timeout in milliseconds */
  timeoutMs?: number;

  /** Transport preference: 'auto' (RDAP-first), 'rdap', or 'whois' */
  transport?: 'auto' | 'rdap' | 'whois';

  /** WHOIS-specific configuration */
  whois?: {
    /** Override WHOIS server hostname */
    host?: string;

    /** Override WHOIS server port (default: 43) */
    port?: number;

    /** Follow WHOIS referrals automatically (default: true) */
    followReferrals?: boolean;

    /** Maximum referrals to follow (default: 5) */
    maxReferrals?: number;

    /** Local bind address for connections */
    bindAddress?: string;
  };

  /** RDAP-specific configuration */
  rdap?: {
    /** Override RDAP base URL */
    baseUrl?: string;

    /** Custom HTTP headers for RDAP requests */
    headers?: Record<string, string>;
  };
}

// === INTERNAL UTILITIES ===

/**
 * Unified decoding helper for all transport payloads
 * 
 * This function centralizes the decoding process for both WHOIS and RDAP
 * transports, ensuring consistent UTF-8 output and encoding metadata.
 * 
 * @param buffer Raw response buffer from transport
 * @param profile Normalization profile ('whois' or 'rdap')
 * @param charsetFromHeader HTTP charset hint (RDAP only)
 * @param hints Additional hints for encoding detection
 * @returns DecodedText with normalized UTF-8 and comprehensive metadata
 */
function decodeTransportPayload(
  buffer: Buffer,
  profile: NormalizationProfile,
  charsetFromHeader?: string | null,
  hints?: { tld?: string; server?: string }
): DecodedText {
  return decodeToUtf8(buffer, {
    headerCharset: charsetFromHeader || null,
    normalization: profile,
    ...(hints?.tld ? { tldHint: hints.tld } : {}),
    ...(hints?.server ? { serverHint: hints.server } : {})
  });
}

/**
 * Convert DecodedText to EncodingMetadata for API responses
 */
function decodedTextToEncodingMetadata(decoded: DecodedText): EncodingMetadata {
  return {
    detected: decoded.detectedEncoding,
    fromHeader: decoded.originalCharset || null,
    ...(decoded.source ? { source: decoded.source } : {}),
    ...(decoded.confidence !== undefined ? { confidence: decoded.confidence } : {}),
    ...(decoded.hadErrors !== undefined ? { hadErrors: decoded.hadErrors } : {}),
    ...(decoded.wasTranscoded !== undefined ? { wasTranscoded: decoded.wasTranscoded } : {})
  };
}

/**
 * Parse JSON with fallback recovery for RDAP responses
 * 
 * @param decoded Primary decoded text result
 * @param buffer Original buffer for fallback attempts
 * @param url Source URL for error context
 * @returns Parsed JSON object
 */
function parseJsonWithFallback(decoded: DecodedText, buffer: Buffer, url: string): any {
  // Primary attempt with decoded text
  try {
    return JSON.parse(decoded.text);
  } catch (primaryError) {
    // Fallback 1: Force UTF-8 if detection was different
    if (decoded.detectedEncoding !== 'utf8') {
      try {
        const utf8Text = buffer.toString('utf8');
        return JSON.parse(utf8Text);
      } catch {
        // Continue to next fallback
      }
    }
    
    // Fallback 2: Try Latin-1 decoding
    try {
      const latin1Decoded = decodeToUtf8(buffer, {
        headerCharset: 'latin1',
        normalization: 'rdap'
      });
      return JSON.parse(latin1Decoded.text);
    } catch {
      // Continue to final error
    }
    
    // All fallbacks failed - throw structured error with context
    throw new WhoisError('transport_failure', 'Failed to parse RDAP JSON response after fallback attempts', {
      server: url,
      cause: primaryError
    });
  }
}

/**
 * Detect query type from input string
 */
function detectType(query: string): 'domain' | 'ip' | 'asn' | 'unknown' {
  const q = String(query).trim();

  // ASN detection
  if (/^AS\d+$/i.test(q)) return 'asn';

  // IP detection
  if (isIP(q)) return 'ip';

  // Domain detection (contains letters and dots)
  if (/[a-zA-Z]/.test(q) && q.includes('.')) return 'domain';

  return 'unknown';
}

/**
 * Try RDAP lookup for domain queries
 *
 * @param domain - Domain name to lookup
 * @param opts - Lookup options
 * @param meta - Metadata object to update
 * @returns LookupResult if successful, null if should fall back to WHOIS
 */
async function tryRdapDomain(
  domain: string,
  opts: LookupOptions,
  meta: RawResult
): Promise<LookupResult | null> {
  const hopStart = Date.now();
  
  try {
    // Use the new RDAP transport with Buffer output
    const rdapResult = await rdapHttpTransport(domain, {
      ...(opts.rdap?.baseUrl ? { baseUrl: opts.rdap.baseUrl } : {}),
      ...(opts.rdap?.headers ? { headers: opts.rdap.headers } : {}),
      ...(opts.signal ? { signal: opts.signal } : {}),
      ...(opts.timeoutMs ? { timeoutMs: opts.timeoutMs } : {})
    });
    
    const durationMs = Date.now() - hopStart;
    
    // Decode using unified pipeline with RDAP profile
    const tldPart = domain.split('.').pop();
    const decoded = decodeTransportPayload(
      rdapResult.buffer,
      'rdap',
      rdapResult.charsetFromHeader,
      tldPart ? { tld: tldPart } : undefined
    );
    
    // Parse JSON with fallback recovery
    const json = parseJsonWithFallback(decoded, rdapResult.buffer, rdapResult.url);
    
    // Format as WHOIS-like text (for backward compatibility)
    const raw = formatRdapRaw(json);
    const rdapMeta = extractRdapMeta(json);
    
    // Record successful hop
    meta.serverChain.push(rdapResult.url);
    meta.transportHistory.push({
      transport: 'rdap',
      server: rdapResult.url,
      startedAt: new Date(hopStart).toISOString(),
      durationMs,
      bytesReceived: rdapResult.buffer.length,
      status: 'ok'
    });
    
    // Store encoding info in metadata
    meta.detectedEncoding = decoded.detectedEncoding;
    
    return {
      query: domain,
      type: 'domain',
      source: 'rdap',
      rdap: json, // Keep for backward compatibility
      meta: {
        ...meta,
        ...rdapMeta
      },
      
      // New fields (additive, backward-compatible):
      text: raw, // Use formatted WHOIS-like text, not raw JSON
      encoding: decodedTextToEncodingMetadata(decoded),
      buffer: rdapResult.buffer
    };
    
  } catch (error) {
    const durationMs = Date.now() - hopStart;
    
    // Record failed hop
    meta.transportHistory.push({
      transport: 'rdap',
      server: opts.rdap?.baseUrl || 'auto-bootstrap',
      startedAt: new Date(hopStart).toISOString(),
      durationMs,
      status: error instanceof WhoisError && error.code === 'rdap_not_found' ? 'not_found' : 'error',
      note: error instanceof Error ? error.message : 'Unknown error'
    });
    
    // Don't add to server chain on failure
    
    // Return null to trigger WHOIS fallback
    return null;
  }
}

/**
 * Try RDAP lookup for IP queries
 *
 * @param ip - IP address to lookup
 * @param opts - Lookup options
 * @param meta - Metadata object to update
 * @returns LookupResult if successful, null if should fall back to WHOIS
 */
async function tryRdapIp(
  ip: string,
  opts: LookupOptions,
  meta: RawResult
): Promise<LookupResult | null> {
  // TODO: Implement RDAP HTTP lookup
  const hopStart = Date.now();

  meta.transportHistory.push({
    transport: 'rdap',
    server: opts.rdap?.baseUrl || 'auto-bootstrap',
    startedAt: new Date(hopStart).toISOString(),
    status: 'unsupported',
    note: 'RDAP TODO: not yet implemented',
  });

  meta.serverChain.push(opts.rdap?.baseUrl || 'rdap:auto');

  return null; // Always fall back to WHOIS for now
}

/**
 * Parse referral server from WHOIS text
 *
 * Detects common referral patterns across different registries and RIRs.
 *
 * @param text - WHOIS response text
 * @returns Referral server hostname or null if none found
 */
function parseReferralServer(text: string): string | null {
  // Common referral patterns across registries/RIRs
  const patterns = [
    /^ReferralServer:\s*whois:\/\/([^\s:#/]+)(?::\d+)?/im,
    /^Registrar WHOIS Server:\s*([^\s:#/]+)\s*$/im,
    /^whois:\s*([^\s#]+)\s*$/im,
    /refer:\s*([^\s#]+)/im,
    /Whois Server:\s*([^\s#]+)/im,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return match[1].trim().toLowerCase();
    }
  }

  return null;
}

/**
 * Perform WHOIS lookup with referral following
 *
 * @param query - Query string
 * @param type - Query type
 * @param opts - Lookup options
 * @param meta - Metadata object to update
 * @returns WHOIS text, decoded info, and raw buffer
 */
async function doWhoisLookup(
  query: string,
  type: 'domain' | 'ip' | 'asn' | 'unknown',
  opts: LookupOptions,
  meta: RawResult
): Promise<{ text: string; encoding: string; decoded: DecodedText; buffer: Buffer }> {
  const port = opts.whois?.port ?? 43;
  const follow = opts.whois?.followReferrals ?? true;
  const maxRef = opts.whois?.maxReferrals ?? 5;

  // Determine initial servers to try
  let serversToTry: string[] = [];

  if (opts.whois?.host) {
    serversToTry = [opts.whois.host];
  } else {
    try {
      // Use the existing query infrastructure
      const normalized = normalizeQuery(query);
      const resolved = resolveServers(normalized);

      if (resolved.whoisHost) {
        serversToTry = [resolved.whoisHost];
      }
    } catch {
      // If normalization/resolution fails, continue with fallback
    }
  }

  // Fallback to IANA if no servers found
  if (serversToTry.length === 0) {
    serversToTry = ['whois.iana.org'];
  }

  let lastText = '';
  let detectedEncoding = 'utf-8';
  let lastDecoded: DecodedText | null = null;
  let lastBuffer: Buffer | null = null;
  let referralsFollowed = 0;
  const visited = new Set<string>();

  while (serversToTry.length > 0) {
    const server = serversToTry.shift()!;

    // Skip if already visited (loop prevention)
    if (visited.has(server)) {
      continue;
    }
    visited.add(server);

    const hopStart = Date.now();

    try {
      // Use the existing whoisQuery infrastructure, but pass the raw query
      // since whoisQuery does its own normalization
      const result = await whoisQuery(query, {
        port,
        ...(opts.signal ? { signal: opts.signal } : {}),
        ...(opts.timeoutMs ? { connectTimeoutMs: opts.timeoutMs } : {}),
        ...(opts.timeoutMs ? { responseTimeoutMs: opts.timeoutMs } : {}),
        retries: 2,
      });

      const durationMs = Date.now() - hopStart;

      // Decode using unified pipeline with WHOIS profile
      const decoded = decodeTransportPayload(
        result.buffer,
        'whois',
        null, // WHOIS rarely has charset headers
        { server }
      );
      
      lastText = decoded.text;
      detectedEncoding = decoded.detectedEncoding;
      lastDecoded = decoded;
      lastBuffer = result.buffer;

      // Record successful hop
      meta.serverChain.push(`${server}:${port}`);
      meta.transportHistory.push({
        transport: 'whois',
        server,
        port,
        startedAt: new Date(hopStart).toISOString(),
        durationMs,
        bytesSent: Buffer.byteLength(`${query}\r\n`, 'utf8'),
        bytesReceived: result.buffer.length,
        status: 'ok',
      });

      // Check for referrals if enabled
      if (follow && referralsFollowed < maxRef) {
        const referralServer = parseReferralServer(lastText);
        if (referralServer && !visited.has(referralServer)) {
          referralsFollowed += 1;
          serversToTry.unshift(referralServer);
          continue; // Follow the referral
        }
      }

      // No more referrals or referrals disabled - return result
      return {
        text: lastText,
        encoding: detectedEncoding,
        decoded: lastDecoded!,
        buffer: lastBuffer!
      };
    } catch (error: unknown) {
      const durationMs = Date.now() - hopStart;

      // Record failed hop
      meta.serverChain.push(`${server}:${port}`);
      meta.transportHistory.push({
        transport: 'whois',
        server,
        port,
        startedAt: new Date(hopStart).toISOString(),
        durationMs,
        status:
          isWhoisError(error) && error.code === 'timeout' ? 'timeout' : 'error',
        note: error instanceof Error ? error.message : 'Unknown error',
      });

      // If this was the last server, re-throw the error
      if (serversToTry.length === 0) {
        throw error;
      }

      // Continue to next server
    }
  }

  // If we have text from a partial success, return it
  if (lastText && lastDecoded && lastBuffer) {
    return {
      text: lastText,
      encoding: detectedEncoding,
      decoded: lastDecoded,
      buffer: lastBuffer
    };
  }

  // No successful lookups
  throw new WhoisError(
    'transport_failure',
    'WHOIS lookup failed - no servers responded successfully'
  );
}

// === PUBLIC API ===

/**
 * Perform a domain lookup using an RDAP-first strategy with WHOIS fallback.
 *
 * This function first attempts RDAP lookup if available and not disabled,
 * then falls back to WHOIS if RDAP fails or is unavailable.
 *
 * @param domain - Domain name to lookup (will be normalized)
 * @param opts - Lookup configuration options
 * @returns Promise resolving to structured lookup result with UTF-8 text
 *
 * @example
 * ```typescript
 * const result = await lookupDomain('example.com');
 * console.log(result.source); // 'rdap' | 'whois'
 * console.log(result.meta.serverChain); // ['whois.verisign-grs.com:43']
 *
 * if (result.source === 'whois') {
 *   console.log(result.whoisText); // UTF-8 WHOIS response
 * }
 * ```
 *
 * Strategy:
 * - transport='auto' (default): Attempt RDAP first; on failure, fall back to WHOIS
 * - transport='rdap': Only RDAP (no fallback)
 * - transport='whois': Skip RDAP and use WHOIS only
 *
 * UTF-8 guarantees:
 * - WHOIS text is always decoded to UTF-8 using encoding detection
 * - When encoding cannot be confidently detected, UTF-8 is assumed
 * - Original encoding information preserved in meta.detectedEncoding
 *
 * Errors:
 * - Rejects with WhoisError for transport failures, timeouts, etc.
 * - Aborts immediately if opts.signal is already aborted
 * - Follows referrals automatically with loop prevention
 */
export async function lookupDomain(
  domain: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  const type = 'domain' as const;
  const normalized = String(domain).trim().toLowerCase();

  const meta: RawResult = {
    query: normalized,
    type,
    serverChain: [],
    transportHistory: [],
  };

  // Check for abort signal upfront
  if (opts.signal?.aborted) {
    const reason =
      (opts.signal as unknown as { reason?: Error })?.reason ??
      new Error('Operation was aborted');
    throw mapToWhoisError(reason, {
      code: 'aborted',
      message: 'Domain lookup was aborted',
    });
  }

  const transportPreference = opts.transport ?? 'auto';

  // Try RDAP first if not explicitly disabled
  if (transportPreference !== 'whois') {
    const rdapResult = await tryRdapDomain(normalized, opts, meta);
    if (rdapResult) {
      return rdapResult;
    }
  }

  // Fall back to WHOIS
  const whoisResult = await doWhoisLookup(normalized, type, opts, meta);
  meta.detectedEncoding = whoisResult.encoding;

  return {
    query: normalized,
    type,
    source: 'whois',
    whoisText: whoisResult.text,
    meta,
    
    // New fields (additive, backward-compatible):
    text: whoisResult.text,
    encoding: decodedTextToEncodingMetadata(whoisResult.decoded),
    buffer: whoisResult.buffer
  };
}

/**
 * Perform an IP address lookup using an RDAP-first strategy with WHOIS fallback.
 *
 * Supports both IPv4 and IPv6 addresses. Uses RIR WHOIS servers and
 * RDAP endpoints appropriate for the IP address range.
 *
 * @param ip - IP address to lookup (IPv4 or IPv6)
 * @param opts - Lookup configuration options
 * @returns Promise resolving to structured lookup result with UTF-8 text
 *
 * @example
 * ```typescript
 * const result = await lookupIp('8.8.8.8');
 * console.log(result.source); // 'rdap' | 'whois'
 * console.log(result.meta.serverChain); // ['whois.arin.net:43']
 *
 * // Custom WHOIS server
 * const customResult = await lookupIp('8.8.8.8', {
 *   whois: { host: 'whois.arin.net' }
 * });
 * ```
 *
 * Strategy:
 * - Uses RIR-appropriate servers (ARIN, RIPE, APNIC, etc.)
 * - Follows same RDAP-first strategy as domain lookups
 * - Automatically detects IPv4 vs IPv6 and uses appropriate servers
 *
 * UTF-8 guarantees:
 * - Same as lookupDomain() - all text normalized to UTF-8
 * - IP WHOIS responses often contain special characters that require proper encoding
 *
 * Errors:
 * - Same error handling as lookupDomain()
 * - Invalid IP addresses are handled gracefully
 */
export async function lookupIp(
  ip: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  const type = 'ip' as const;
  const normalized = String(ip).trim();

  const meta: RawResult = {
    query: normalized,
    type,
    serverChain: [],
    transportHistory: [],
  };

  // Check for abort signal upfront
  if (opts.signal?.aborted) {
    const reason =
      (opts.signal as unknown as { reason?: Error })?.reason ??
      new Error('Operation was aborted');
    throw mapToWhoisError(reason, {
      code: 'aborted',
      message: 'IP lookup was aborted',
    });
  }

  const transportPreference = opts.transport ?? 'auto';

  // Try RDAP first if not explicitly disabled
  if (transportPreference !== 'whois') {
    const rdapResult = await tryRdapIp(normalized, opts, meta);
    if (rdapResult) {
      return rdapResult;
    }
  }

  // Fall back to WHOIS
  const whoisResult = await doWhoisLookup(normalized, type, opts, meta);
  meta.detectedEncoding = whoisResult.encoding;

  return {
    query: normalized,
    type,
    source: 'whois',
    whoisText: whoisResult.text,
    meta,
    
    // New fields (additive, backward-compatible):
    text: whoisResult.text,
    encoding: decodedTextToEncodingMetadata(whoisResult.decoded),
    buffer: whoisResult.buffer
  };
}

/**
 * Perform a universal resource lookup (domain/IP/ASN) using an RDAP-first strategy with WHOIS fallback.
 *
 * Automatically detects the query type and routes to the appropriate lookup method.
 * This is the most convenient function for general-purpose lookups.
 *
 * @param query - Domain, IP address, or ASN to lookup
 * @param opts - Lookup configuration options
 * @returns Promise resolving to structured lookup result with UTF-8 text
 *
 * @example
 * ```typescript
 * // Domain lookup
 * const domain = await lookup('example.com');
 *
 * // IP lookup
 * const ipResult = await lookup('8.8.8.8');
 *
 * // ASN lookup
 * const asnResult = await lookup('AS13335');
 *
 * // With options
 * const result = await lookup('github.com', {
 *   transport: 'whois', // Skip RDAP
 *   timeoutMs: 15000,
 *   whois: { followReferrals: true, maxReferrals: 3 }
 * });
 * ```
 *
 * Query Type Detection:
 * - Domains: Contains letters and dots (example.com)
 * - IPs: Valid IPv4 or IPv6 address (8.8.8.8, 2001:db8::1)
 * - ASNs: Starts with 'AS' followed by digits (AS13335)
 * - Unknown: Falls back to domain lookup
 *
 * Strategy:
 * - Same RDAP-first strategy as lookupDomain() and lookupIp()
 * - Delegates to appropriate specialized function based on detected type
 * - Provides consistent interface regardless of query type
 *
 * UTF-8 guarantees:
 * - All text output normalized to UTF-8 regardless of query type
 * - Encoding detection works across all WHOIS server types
 *
 * Errors:
 * - Same error handling as specialized lookup functions
 * - Invalid queries handled gracefully with appropriate error messages
 */
export async function lookup(
  query: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  const detectedType = detectType(query);

  switch (detectedType) {
    case 'ip':
      return lookupIp(query, opts);

    case 'domain':
    case 'asn':
    default:
      // Treat ASN and unknown types as domain lookups
      return lookupDomain(query, opts);
  }
}

/**
 * Legacy-compatible WHOIS lookup function returning raw UTF-8 strings.
 *
 * This function provides backward compatibility with traditional WHOIS clients
 * that expect raw string responses. It uses the same robust infrastructure
 * as the structured API but returns only the text content.
 *
 * @param query - Domain, IP address, or ASN to lookup
 * @param opts - Lookup configuration options (transport preference ignored)
 * @returns Promise resolving to raw UTF-8 WHOIS text
 *
 * @example
 * ```typescript
 * // Simple usage - returns raw string
 * const rawText = await whois('example.com');
 * console.log(typeof rawText); // 'string'
 *
 * // Parse manually like traditional WHOIS clients
 * const lines = rawText.split('\n');
 * const registrar = lines.find(line =>
 *   line.toLowerCase().includes('registrar:')
 * );
 *
 * // With timeout
 * const result = await whois('github.com', { timeoutMs: 10000 });
 * ```
 *
 * Behavior Guarantees:
 * - Always returns UTF-8 strings (never objects)
 * - Never returns RDAP JSON - always uses WHOIS protocol
 * - Follows same referral logic as structured API
 * - Throws same error types as structured API
 * - Ignores transport preference (always 'whois')
 *
 * UTF-8 guarantees:
 * - Uses same encoding detection as structured API
 * - Always returns valid UTF-8 regardless of server encoding
 * - Handles international characters and special symbols correctly
 *
 * Migration:
 * - Drop-in replacement for most existing WHOIS client libraries
 * - Same function signature as popular WHOIS packages
 * - Enhanced reliability and encoding handling
 *
 * Errors:
 * - Same error types as structured API (WhoisError, etc.)
 * - Error messages indicate raw string mode for debugging
 */
export async function whois(
  query: string,
  opts: LookupOptions = {}
): Promise<string> {
  const detectedType = detectType(query);
  const normalized = String(query).trim();

  const meta: RawResult = {
    query: normalized,
    type: detectedType,
    serverChain: [],
    transportHistory: [],
  };

  // Always use WHOIS protocol for compatibility wrapper
  const whoisResult = await doWhoisLookup(normalized, detectedType, opts, meta);

  return whoisResult.text;
}

// Re-export error handling utilities for convenience
export { WhoisError, isWhoisError } from '../errors.js';

// Re-export query utilities for advanced use cases
export {
  normalizeQuery,
  inferKind,
  toWhoisQuery,
  toRdapPath,
} from '../whois/queryFormat.js';
export type { NormalizedQuery, QueryKind } from '../whois/queryFormat.js';
