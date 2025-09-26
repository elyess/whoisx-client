// src/util/idn.ts

import { toASCII, toUnicode } from 'node:punycode';

/**
 * Returns true if the given hostname is an IP literal (IPv4 or bracketed IPv6).
 * This is a conservative check to skip IDN processing for IP addresses.
 */
function isIpLiteral(hostname: string): boolean {
  // Bracketed IPv6 or any colon indicates IPv6 literal
  if (hostname.startsWith('[') && hostname.endsWith(']')) return true;
  if (hostname.includes(':')) return true; // covers many IPv6 formats
  
  // Simple IPv4 heuristic - only digits and dots
  return /^[0-9.]+$/.test(hostname);
}

/**
 * Extracts leading and trailing dot sequences from a domain string.
 * Returns { leading, core, trailing } where core is the domain without dots.
 */
function extractDotWrappers(input: string) {
  const leading = (input.match(/^\.+/) || [''])[0];
  const trailing = (input.match(/\.+$/) || [''])[0];
  const core = input.slice(leading.length, input.length - trailing.length);
  return { leading, core, trailing };
}

/**
 * Convert a Unicode domain to ASCII/Punycode format.
 * 
 * This function safely handles internationalized domain names by converting
 * Unicode characters to their ASCII-compatible encoding (ACE) using punycode.
 * 
 * Key features:
 * - Preserves leading/trailing dots (e.g., ".example.com." stays wrapped)
 * - Normalizes input to lowercase before conversion for stability
 * - Handles empty labels (double dots) by preserving them
 * - Skips conversion for IP literals (IPv4/IPv6)
 * - Provides best-effort fallback for invalid labels
 * 
 * @param input - The domain name to convert (should be hostname only, no URL parts)
 * @returns ASCII-compatible domain name suitable for DNS resolution
 * 
 * @example
 * ```ts
 * toAsciiDomain('bücher.de')      // → 'xn--bcher-kva.de'
 * toAsciiDomain('🍕.example')     // → 'xn--vi8h.example'
 * toAsciiDomain('EXAMPLE.COM')    // → 'example.com'
 * toAsciiDomain('.bücher.de.')    // → '.xn--bcher-kva.de.'
 * toAsciiDomain('127.0.0.1')      // → '127.0.0.1' (unchanged)
 * ```
 */
export function toAsciiDomain(input: string): string {
  if (input == null) return input as unknown as string;
  const trimmed = String(input).trim();
  if (trimmed === '') return trimmed;

  const { leading, core, trailing } = extractDotWrappers(trimmed);

  if (core === '' || isIpLiteral(core)) {
    // Nothing to convert; re-wrap with dots
    return leading + core + trailing;
  }

  const labels = core.split('.');
  const asciiLabels = labels.map(label => {
    if (label === '') return ''; // preserve empty label (double dots)
    const lower = label.toLowerCase();
    try {
      return toASCII(lower);
    } catch {
      // Best-effort: return lowercased label if punycode conversion fails
      return lower;
    }
  });

  return leading + asciiLabels.join('.') + trailing;
}

/**
 * Convert an ASCII/Punycode domain to Unicode format.
 * 
 * This function converts ASCII-compatible encoded (ACE) domain names back to
 * their Unicode representation for display purposes.
 * 
 * Key features:
 * - Preserves leading/trailing dots
 * - Handles uppercase punycode prefixes by normalizing before conversion
 * - Handles empty labels (double dots) by preserving them
 * - Skips conversion for IP literals (IPv4/IPv6)
 * - Provides best-effort fallback for invalid punycode
 * 
 * @param input - The ASCII/punycode domain name to convert
 * @returns Unicode domain name for display
 * 
 * @example
 * ```ts
 * toUnicodeDomain('xn--bcher-kva.de')     // → 'bücher.de'
 * toUnicodeDomain('xn--vi8h.example')     // → '🍕.example'
 * toUnicodeDomain('XN--BCHER-KVA.DE')     // → 'bücher.de'
 * toUnicodeDomain('.xn--bcher-kva.de.')   // → '.bücher.de.'
 * toUnicodeDomain('127.0.0.1')            // → '127.0.0.1' (unchanged)
 * ```
 */
export function toUnicodeDomain(input: string): string {
  if (input == null) return input as unknown as string;
  const trimmed = String(input).trim();
  if (trimmed === '') return trimmed;

  const { leading, core, trailing } = extractDotWrappers(trimmed);

  if (core === '' || isIpLiteral(core)) {
    return leading + core + trailing;
  }

  const labels = core.split('.');
  const unicodeLabels = labels.map(label => {
    if (label === '') return ''; // preserve empty label
    const lower = label.toLowerCase(); // normalize XN-- to xn--
    try {
      return toUnicode(lower);
    } catch {
      // Best-effort: return lowercased label if conversion fails
      return lower;
    }
  });

  return leading + unicodeLabels.join('.') + trailing;
}