// WHOIS parsing and fallback implementation stubs
// TODO: Implement WHOIS server discovery and parsing

import type { LookupOptions, LookupResult } from '../types/public.js';

export async function whoisLookup(
  query: string,
  options?: LookupOptions
): Promise<LookupResult> {
  throw new Error('Direct WHOIS lookup not yet implemented');
}

export function parseWhoisResponse(raw: string): Record<string, unknown> {
  // TODO: Implement WHOIS response parsing
  return {
    parsed: false,
    raw_length: raw.length,
  };
}

export function discoverWhoisServer(domain: string): string | null {
  // TODO: Implement server discovery logic
  // For now, return null to indicate no server found
  return null;
}
