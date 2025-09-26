/**
 * @fileoverview Public API surface for @elyess/whoisx-client
 * 
 * This file defines the stable public API. Only exports from this file
 * are considered part of the library's public interface and semantic versioning contract.
 * Internal modules should not be imported directly by consumers.
 */

import { whoisQuery } from './transports/whoisTcp.js';
import type { LookupOptions, LookupResult } from './types/public.js';
import { decodeToUtf8 } from './util/encoding.js';
import { normalizeQuery, resolveServers, type QueryKind } from './whois/queryFormat.js';

/**
 * Internal unified lookup function using centralized query processing
 * 
 * Automatically detects query type, normalizes input, and routes to
 * appropriate RDAP or WHOIS servers with fallback strategy.
 */
async function lookupQuery(
  input: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  // Normalize and classify the input using centralized helpers
  const normalized = normalizeQuery(input);
  const servers = resolveServers(normalized, {
    offline: opts.offline,
    preferBootstrap: opts.preferRdap
  });
  
  let lastError: Error | null = null;
  
  // Try RDAP first if available and preferred
  if (opts.preferRdap !== false && servers.rdapBaseUrls.length > 0) {
    try {
      // TODO: Implement RDAP query using resolveRdapUrl and centralized helpers
      // const rdapUrl = resolveRdapUrl(normalized, servers.rdapBaseUrls[0]);
      // return await rdapQuery(rdapUrl, opts);
    } catch (error) {
      lastError = error as Error;
      // Continue to WHOIS fallback
    }
  }
  
  // Fallback to WHOIS if RDAP failed or not available
  if (servers.whoisHost) {
    try {
      const result = await whoisQuery(input, {
        signal: opts.signal,
        connectTimeoutMs: opts.timeoutMs,
        responseTimeoutMs: opts.timeoutMs,
        retries: opts.retries ?? 2,
        maxBytes: opts.maxResponseSize
      });
      
      // Convert to public API format
      const { text } = decodeToUtf8(result.buffer);
      const tld = extractTld(normalized);
      
      return {
        query: input,
        protocol: 'whois' as const,
        tld,
        raw: text,
        encoding: 'utf-8' as const, // Normalize to hyphenated form for API consistency
        source: servers.whoisHost,
        meta: {
          query_time: result.elapsedMs,
          referral_chain: result.referralHost ? [result.referralHost] : [],
          truncated: result.truncated,
        },
      };
    } catch (error) {
      lastError = error as Error;
    }
  }
  
  // If we get here, both RDAP and WHOIS failed
  if (lastError) {
    throw lastError;
  }
  
  throw new Error(`No servers available for query: ${input}`);
}

/**
 * Extract TLD from normalized query for backward compatibility
 */
function extractTld(normalized: { kind: QueryKind; value: string; labels?: string[] }): string {
  if (normalized.kind === 'domain' && normalized.labels && normalized.labels.length > 0) {
    return normalized.labels[normalized.labels.length - 1];
  }
  return normalized.kind; // Return query type for non-domains
}

/**
 * Lookup domain information using RDAP-first strategy with WHOIS fallback
 *
 * @param domain - Domain name to lookup (will be normalized)
 * @param opts - Lookup configuration options
 * @returns Promise resolving to normalized lookup result with UTF-8 text
 */
export async function lookupDomain(
  domain: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  return lookupQuery(domain, opts);
}

/**
 * Lookup IP address information using RDAP-first strategy with WHOIS fallback
 *
 * @param ip - IP address to lookup (IPv4 or IPv6)
 * @param opts - Lookup configuration options
 * @returns Promise resolving to normalized lookup result with UTF-8 text
 */
export async function lookupIp(
  ip: string,
  opts: LookupOptions = {}
): Promise<LookupResult> {
  return lookupQuery(ip, opts);
}

/**
 * Lookup multiple domains using RDAP-first strategy with WHOIS fallback
 *
 * @param domains - Array of domain names to lookup
 * @param opts - Shared lookup configuration options
 * @returns Promise resolving to array of normalized lookup results
 */
export async function lookupDomains(
  domains: string[],
  opts: LookupOptions = {}
): Promise<LookupResult[]> {
  // Execute lookups in parallel but limit concurrency to avoid overwhelming servers
  const concurrency = opts.maxConcurrency ?? 3;
  const results: LookupResult[] = [];

  for (let i = 0; i < domains.length; i += concurrency) {
    const batch = domains.slice(i, i + concurrency);
    const batchResults = await Promise.allSettled(
      batch.map(domain => lookupQuery(domain, opts))
    );

    // Collect results, throwing for any failures
    for (let j = 0; j < batchResults.length; j++) {
      const result = batchResults[j];
      if (result?.status === 'fulfilled') {
        results.push(result.value);
      } else if (result?.status === 'rejected') {
        throw new Error(
          `Batch lookup failed for ${batch[j]}: ${result.reason}`
        );
      } else {
        throw new Error(`Batch lookup failed for ${batch[j]}: Unknown error`);
      }
    }
  }

  return results;
}

// Export centralized query processing utilities
export {
  normalizeQuery,
  inferKind,
  resolveServers,
  toRdapPath,
  toWhoisQuery
} from './whois/queryFormat.js';
export type { QueryKind, NormalizedQuery, ResolvedServers, ResolveOptions } from './whois/queryFormat.js';

// Export transport functions
export { whoisQuery, whoisTcp } from './transports/whoisTcp.js';
export { resolveRdapUrl } from './transports/rdapHttp.js';

// Export error handling utilities for public API consumers
export { WhoisError, isWhoisError } from './errors.js';

// Export high-level modern API
export { 
  lookup, 
  lookupDomain as lookupDomainV2, 
  lookupIp as lookupIpV2, 
  whois 
} from './api/index.js';
export type {
  LookupOptions as LookupOptionsV2,
  LookupResult as LookupResultV2,
  RawResult,
  TransportHop
} from './api/index.js';

// Export types for public API consumers
export type {
  LookupOptions,
  LookupResult,
  TransportKind,
} from './types/public.js';
