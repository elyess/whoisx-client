/**
 * Legacy compatibility wrapper for existing WhoisClient API
 *
 * This module provides a compatibility layer that maps the new public API
 * (LookupOptions -> LookupResult) to the existing WhoisClient implementation,
 * allowing existing code to continue working while we transition to the
 * modular API surface.
 */

import type { LookupOptions, LookupResult } from '../types/public.js';
import { decodeToUtf8 } from '../util/encoding.js';

// NOTE: This is currently a stub implementation
// TODO: Wire up to actual legacy client once dependencies are resolved

/**
 * Legacy-compatible whois lookup function
 *
 * @deprecated This compatibility wrapper is for internal use only.
 * Use the public API from the main module instead:
 * ```
 * import { lookupDomain } from 'whoisx-client';
 * const result = await lookupDomain('example.com');
 * ```
 *
 * This function provides compatibility with the existing WhoisClient API
 * while conforming to the new public interface. It:
 * 1. Maps LookupOptions to WhoisQuery format
 * 2. Uses the existing WhoisClient implementation
 * 3. Normalizes output encoding to UTF-8 using the toUtf8() utility
 * 4. Returns LookupResult conforming to the new public API
 *
 * @param domain - Domain name to lookup
 * @param options - Lookup configuration options
 * @returns Promise resolving to normalized lookup result
 */
export async function legacyWhoisLookup(
  domain: string,
  options: LookupOptions = {}
): Promise<LookupResult> {
  // Runtime deprecation warning
  if (process.env['NODE_ENV'] !== 'test') {
    console.warn(
      '[whoisx-client] WARNING: Using deprecated legacy compatibility layer. ' +
        'Please use the public API: import { lookupDomain } from "whoisx-client"'
    );
  }

  // TODO: Replace with actual implementation when legacy client dependencies are resolved
  // For now, return a stub response for testing
  const tld = domain.includes('.')
    ? domain.substring(domain.lastIndexOf('.') + 1)
    : 'unknown';

  // Create stub response as buffer and decode with new utilities
  const stubResponse = `Stub WHOIS response for ${domain}\nDomain: ${domain}\nStatus: STUB - Not implemented yet`;
  const stubBuffer = Buffer.from(stubResponse, 'utf8');
  const { text, encoding } = decodeToUtf8(stubBuffer);

  return {
    query: domain,
    protocol: 'whois' as const,
    tld,
    raw: text,
    encoding: 'utf-8',  // Force utf-8 for backward compatibility
    source: 'stub-server',
    meta: {
      query_time: 0,
      referral_chain: [],
      truncated: false,
    },
  };
}

/**
 * Batch lookup function for multiple domains
 *
 * @param domains - Array of domain names to lookup
 * @param options - Shared lookup configuration options
 * @returns Promise resolving to array of lookup results
 */
export async function legacyWhoisLookupBatch(
  domains: string[],
  options: LookupOptions = {}
): Promise<LookupResult[]> {
  // Execute lookups in parallel but limit concurrency to avoid overwhelming servers
  const concurrency = 3;
  const results: LookupResult[] = [];

  for (let i = 0; i < domains.length; i += concurrency) {
    const batch = domains.slice(i, i + concurrency);
    const batchResults = await Promise.allSettled(
      batch.map(domain => legacyWhoisLookup(domain, options))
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
