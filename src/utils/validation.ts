// src/utils/validation.ts

/**
 * Extract TLD from a domain name
 */
export function extractTLD(domain: string): string {
  const normalized = domain.toLowerCase().trim();
  const parts = normalized.split('.');
  return parts.length > 1 ? parts[parts.length - 1]! : normalized;
}

/**
 * Normalize domain name (remove www, trim, lowercase)
 */
export function normalizeDomain(domain: string): string {
  let normalized = domain.toLowerCase().trim();

  // Remove protocol if present
  normalized = normalized.replace(/^https?:\/\//, '');

  // Remove www. prefix if present
  normalized = normalized.replace(/^www\./, '');

  // Remove trailing slash
  normalized = normalized.replace(/\/$/, '');

  // Remove port if present
  normalized = normalized.split(':')[0] || normalized;

  return normalized;
}

/**
 * Validate domain name format
 */
export function validateDomain(domain: string): boolean {
  const normalized = normalizeDomain(domain);

  // Basic domain name regex
  const domainRegex =
    /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/;

  return domainRegex.test(normalized);
}
