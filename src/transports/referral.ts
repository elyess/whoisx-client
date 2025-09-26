/**
 * WHOIS referral parsing and normalization utilities
 */

import type { Referral } from './types.js';

/**
 * Referral field patterns in precedence order (highest to lowest priority)
 */
const REFERRAL_PATTERNS = [
  // High priority: explicit registrar/registry fields
  { pattern: /registrar whois server:\s*([^\s\r\n]+)/i, source: 'registrar' as const },
  { pattern: /registry whois server:\s*([^\s\r\n]+)/i, source: 'registry' as const },
  
  // Medium priority: generic whois server fields  
  { pattern: /whois server:\s*([^\s\r\n]+)/i, source: 'other' as const },
  { pattern: /whois:\s*([^\s\r\n]+)/i, source: 'other' as const },
  { pattern: /referralserver:\s*([^\s\r\n]+)/i, source: 'other' as const },
  
  // Low priority: simple refer fields
  { pattern: /refer:\s*([^\s\r\n]+)/i, source: 'other' as const },
  
  // Fallback: referral URLs (http/https)
  { pattern: /referral url:\s*([^\s\r\n]+)/i, source: 'notice' as const },
];

/**
 * Known IANA server hostnames for classification
 */
const IANA_SERVERS = new Set([
  'whois.iana.org',
  'iana.org',
]);

/**
 * Invalid referral values to ignore
 */
const INVALID_VALUES = new Set([
  'none',
  'not applicable', 
  'n/a',
  'null',
  'undefined',
  '',
  'no',
  'not available',
]);

/**
 * Checks if a value looks like a valid hostname
 */
function isLikelyHost(value: string): boolean {
  // Basic checks for hostname format
  if (!value || value.length === 0) return false;
  if (value.includes(' ') || value.includes('\t')) return false;
  if (!/^[a-z0-9.-]+$/i.test(value)) return false;
  if (value.startsWith('.') || value.endsWith('..')) return false;
  
  // Must have at least one dot (TLD requirement)
  return value.includes('.');
}

/**
 * Extracts hostname from a URI or returns the value if it's already a hostname
 */
function coerceToHost(value: string): { host: string; scheme: 'whois' | 'http' | 'rwhois' | null } {
  const trimmed = value.trim().toLowerCase();
  
  // Handle URLs with schemes
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const url = new URL(trimmed);
      return { 
        host: url.hostname.replace(/\.+$/, ''), // remove trailing dots
        scheme: 'http' 
      };
    } catch {
      return { host: trimmed, scheme: null };
    }
  }
  
  if (trimmed.startsWith('whois://')) {
    const host = trimmed.slice(8).split('/')[0]?.split(':')[0] || '';
    return { 
      host: host.replace(/\.+$/, ''),
      scheme: 'whois' 
    };
  }
  
  if (trimmed.startsWith('rwhois://')) {
    const host = trimmed.slice(9).split('/')[0]?.split(':')[0] || '';
    return { 
      host: host.replace(/\.+$/, ''),
      scheme: 'rwhois' 
    };
  }
  
  // Plain hostname - strip port if present and remove trailing dots
  const hostPart = trimmed.split(':')[0] || '';
  return { 
    host: hostPart.replace(/\.+$/, ''),
    scheme: 'whois'  // Default to whois for plain hostnames
  };
}

/**
 * Classifies referral source based on context and hostname
 */
function classifySource(
  patternSource: 'iana' | 'registry' | 'registrar' | 'notice' | 'other',
  host: string,
  currentHost?: string
): 'iana' | 'registry' | 'registrar' | 'notice' | 'other' {
  // Override with IANA classification if hostname matches
  if (IANA_SERVERS.has(host)) {
    return 'iana';
  }
  
  // Use pattern-based classification
  return patternSource;
}

/**
 * Parses referral information from WHOIS response buffer
 * 
 * @param buffer Raw response buffer
 * @param currentHost Current WHOIS server hostname for context
 * @returns Parsed referral information or null if no referral found
 */
export function parseReferral(buffer: Buffer, currentHost?: string): Referral | null {
  // Convert a reasonable prefix to string to avoid large decode cost
  // Most referral info is in first few KB of response
  const maxPrefixSize = Math.min(buffer.length, 8192);
  const prefix = buffer.subarray(0, maxPrefixSize).toString('utf8');
  
  // Try each pattern in precedence order
  for (const { pattern, source } of REFERRAL_PATTERNS) {
    const match = pattern.exec(prefix);
    if (!match?.[1]) continue;
    
    const rawValue = match[1].trim();
    if (!rawValue || INVALID_VALUES.has(rawValue.toLowerCase())) {
      continue;
    }
    
    const { host, scheme } = coerceToHost(rawValue);
    
    // Skip if not a valid hostname
    if (!isLikelyHost(host)) continue;
    
    // Skip if same as current host (avoid self-referral)
    if (host === currentHost?.toLowerCase()) continue;
    
    const finalSource = classifySource(source, host, currentHost);
    
    return {
      host,
      scheme,
      source: finalSource,
      raw: match[0].trim(),
    };
  }
  
  return null;
}

/**
 * Convenience function to extract just the referral hostname
 */
export function extractReferralHost(buffer: Buffer, currentHost?: string): string | null {
  const referral = parseReferral(buffer, currentHost);
  return referral?.host ?? null;
}
