// RDAP-first implementation stubs
// TODO: Implement RDAP client and server discovery

import { WhoisError } from '../errors.js';
import type { LookupOptions, LookupResult } from '../types/public.js';

export async function rdapLookup(
  query: string,
  options?: LookupOptions
): Promise<LookupResult> {
  throw new WhoisError('rdap_unavailable', 'RDAP lookup not yet implemented', {
    server: 'rdap',
    attempt: 1,
  });
}

export function discoverRdapServer(domain: string): string | null {
  // TODO: Implement RDAP server discovery
  // Should use IANA bootstrap service and TLD mapping
  return null;
}

export function parseRdapResponse(json: unknown): Record<string, unknown> {
  // TODO: Implement RDAP JSON response parsing
  return {
    parsed: false,
    type: typeof json,
  };
}

export async function rdapToText(rdapObject: unknown): Promise<string> {
  // TODO: Convert RDAP JSON response to normalized text format
  // This maintains compatibility with WHOIS text-based responses
  return JSON.stringify(rdapObject, null, 2);
}
