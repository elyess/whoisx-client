/**
 * Utility functions for TLD classification and merging
 * 
 * This module provides core utilities for normalizing TLD data, comparing endpoints,
 * stable sorting, and deterministic JSON output for the TLD classifier/merger system.
 */

/**
 * Normalizes a TLD string to canonical format
 * 
 * @param tld - Raw TLD string (may have leading dot, mixed case, etc.)
 * @returns Normalized TLD: lowercase, no leading dot, ASCII-safe
 */
export function normalizeTld(tld: string): string {
  if (!tld || typeof tld !== 'string') {
    throw new Error(`Invalid TLD: ${tld}`);
  }
  
  // Remove leading dot if present
  let normalized = tld.startsWith('.') ? tld.substring(1) : tld;
  
  // Convert to lowercase
  normalized = normalized.toLowerCase();
  
  // Basic validation - TLD should not be empty and should be alphanumeric with hyphens and dots
  // Allow dots for cases like "co.za" which may be treated as TLDs in some datasets
  if (!normalized || !/^[a-z0-9.-]+$/.test(normalized)) {
    throw new Error(`Invalid TLD format after normalization: ${normalized} (from ${tld})`);
  }
  
  return normalized;
}

/**
 * Normalizes a WHOIS server endpoint for comparison
 * 
 * @param endpoint - Raw endpoint (hostname or host:port)
 * @returns Normalized endpoint object with host and optional port
 */
export function normalizeWhoisEndpoint(endpoint: string): { host: string; port?: number } {
  if (!endpoint || typeof endpoint !== 'string') {
    throw new Error(`Invalid WHOIS endpoint: ${endpoint}`);
  }
  
  const trimmed = endpoint.trim().toLowerCase();
  
  // Check if port is specified
  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    if (parts.length !== 2) {
      throw new Error(`Invalid WHOIS endpoint format: ${endpoint}`);
    }
    
    const host = parts[0];
    const port = parseInt(parts[1], 10);
    
    if (!host || isNaN(port) || port <= 0 || port > 65535) {
      throw new Error(`Invalid WHOIS endpoint: ${endpoint}`);
    }
    
    return { host, port };
  }
  
  // No port specified, just validate hostname
  if (!trimmed || !/^[a-z0-9.-]+$/.test(trimmed)) {
    throw new Error(`Invalid WHOIS hostname: ${endpoint}`);
  }
  
  return { host: trimmed };
}

/**
 * Normalizes an RDAP URL for comparison
 * 
 * @param url - Raw RDAP URL
 * @returns Normalized URL with trailing slash
 */
export function normalizeRdapEndpoint(url: string): string {
  if (!url || typeof url !== 'string') {
    throw new Error(`Invalid RDAP URL: ${url}`);
  }
  
  const trimmed = url.trim();
  
  // Basic URL validation
  try {
    const parsed = new URL(trimmed);
    
    // RDAP must be HTTPS
    if (parsed.protocol !== 'https:') {
      throw new Error(`RDAP URL must use HTTPS: ${url}`);
    }
    
    // Ensure trailing slash for consistency
    const normalized = parsed.toString();
    return normalized.endsWith('/') ? normalized : `${normalized  }/`;
  } catch (error) {
    throw new Error(`Invalid RDAP URL: ${url} - ${error instanceof Error ? error.message : error}`);
  }
}

/**
 * Checks if two normalized endpoints are the same
 * 
 * @param a - First endpoint (normalized)
 * @param b - Second endpoint (normalized)
 * @returns True if endpoints are equivalent
 */
export function isSameEndpoint(
  a: { host: string; port?: number } | string,
  b: { host: string; port?: number } | string
): boolean {
  // Handle string URLs (RDAP)
  if (typeof a === 'string' && typeof b === 'string') {
    return a === b;
  }
  
  // Handle WHOIS endpoint objects
  if (typeof a === 'object' && typeof b === 'object') {
    return a.host === b.host && (a.port || 43) === (b.port || 43);
  }
  
  // Mixed types are never equal
  return false;
}

/**
 * Clamps a number to the range [0, 1]
 * 
 * @param value - Number to clamp
 * @returns Clamped value
 */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * Calculates days since a given date
 * 
 * @param date - Date string (ISO format) or Date object
 * @param now - Current date (for testing)
 * @returns Number of days since the date (can be negative if in future)
 */
export function daysSince(date: string | Date, now: Date = new Date()): number {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(targetDate.getTime())) {
    throw new Error(`Invalid date: ${date}`);
  }
  
  const diffMs = now.getTime() - targetDate.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Comparison function for sorting TLD service candidates deterministically
 * 
 * Sort order:
 * 1. Source priority (descending)
 * 2. Reliability score (descending)
 * 3. Source name (ascending) - for deterministic output
 * 4. Endpoint (ascending) - for deterministic output
 */
export function compareCandidates<T extends {
  sourcePriority: number;
  reliability: number;
  source: string;
  endpoint: { host: string; port?: number } | string;
}>(a: T, b: T): number {
  // 1. Source priority (higher is better)
  if (a.sourcePriority !== b.sourcePriority) {
    return b.sourcePriority - a.sourcePriority;
  }
  
  // 2. Reliability score (higher is better)
  if (a.reliability !== b.reliability) {
    return b.reliability - a.reliability;
  }
  
  // 3. Source name (lexicographic, for deterministic output)
  if (a.source !== b.source) {
    return a.source.localeCompare(b.source);
  }
  
  // 4. Endpoint string representation (for deterministic output)
  const endpointA = typeof a.endpoint === 'string' 
    ? a.endpoint 
    : `${a.endpoint.host}:${a.endpoint.port || 43}`;
  const endpointB = typeof b.endpoint === 'string'
    ? b.endpoint
    : `${b.endpoint.host}:${b.endpoint.port || 43}`;
  
  return endpointA.localeCompare(endpointB);
}

/**
 * Stable sort function that preserves relative order of equal elements
 * 
 * @param array - Array to sort
 * @param compareFn - Comparison function
 * @returns New sorted array
 */
export function stableSort<T>(array: T[], compareFn: (a: T, b: T) => number): T[] {
  // Add original indices for stable sorting
  const indexed = array.map((item, index) => ({ item, index }));
  
  indexed.sort((a, b) => {
    const comparison = compareFn(a.item, b.item);
    // If comparison is equal, use original index to maintain stability
    return comparison !== 0 ? comparison : a.index - b.index;
  });
  
  return indexed.map(({ item }) => item);
}

/**
 * Stringifies an object with deterministic key ordering
 * 
 * All object keys are sorted alphabetically at every level to ensure
 * consistent output for version control diffs.
 * 
 * @param obj - Object to stringify
 * @param space - Indentation (default: 2)
 * @returns JSON string with sorted keys
 */
export function stableStringify(obj: unknown, space: string | number = 2): string {
  return JSON.stringify(obj, (key, value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      // Sort object keys alphabetically
      const sorted: Record<string, unknown> = {};
      Object.keys(value).sort().forEach(k => {
        sorted[k] = (value as Record<string, unknown>)[k];
      });
      return sorted;
    }
    return value;
  }, space);
}

/**
 * Deep freezes an object to prevent modification
 * 
 * Useful for ensuring data integrity during tests and preventing
 * accidental mutations of output data.
 * 
 * @param obj - Object to freeze
 * @returns Deeply frozen object
 */
export function deepFreeze<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  // Freeze the object itself
  Object.freeze(obj);
  
  // Recursively freeze all properties
  Object.values(obj).forEach(value => {
    if (value !== null && typeof value === 'object') {
      deepFreeze(value);
    }
  });
  
  return obj;
}

/**
 * Generates a deterministic ID for a TLD service
 * 
 * @param tld - TLD name
 * @param protocol - Service protocol
 * @param endpoint - Service endpoint
 * @returns Unique service ID
 */
export function generateServiceId(
  tld: string,
  protocol: 'whois' | 'rdap' | 'http',
  endpoint: { host: string; port?: number } | string
): string {
  const normalizedTld = normalizeTld(tld);
  const endpointStr = typeof endpoint === 'string' 
    ? endpoint
    : endpoint.port && endpoint.port !== 43
      ? `${endpoint.host}:${endpoint.port}`
      : endpoint.host;
  
  // Remove protocol and common prefixes/suffixes for cleaner IDs
  const cleanEndpoint = endpointStr
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .replace(/^whois\./, '')
    .replace(/\.whois$/, '')
    .replace(/^rdap\./, '')
    .replace(/\/.*$/, ''); // Remove path for RDAP URLs
  
  return `${normalizedTld}-${protocol}-${cleanEndpoint}`.replace(/[^a-z0-9-]/g, '-');
}