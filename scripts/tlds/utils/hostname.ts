/**
 * Hostname and TLD validation utilities for community WHOIS server data
 */

import type { HostnameValidationResult, TldValidationResult } from '../sources/community/types.js';

/**
 * Placeholders that should be rejected as invalid hostnames
 */
const HOSTNAME_PLACEHOLDERS = new Set([
  'none',
  'n/a', 
  'na',
  'null',
  'undefined',
  'nil',
  '-',
  '_',
  'tbd',
  'unknown',
  'pending',
  'reserved',
]);

/**
 * Validate and normalize a hostname or hostname:port string
 */
export function validateHostnameOrHostPort(value: string): HostnameValidationResult {
  if (!value || typeof value !== 'string') {
    return {
      valid: false,
      normalizedHost: '',
      reasons: ['Empty or invalid input'],
    };
  }

  // Normalize input
  let normalized = value.trim().toLowerCase();
  
  // Remove trailing periods
  normalized = normalized.replace(/\.+$/, '');
  
  // Remove protocol prefixes
  normalized = normalized.replace(/^https?:\/\//, '');
  normalized = normalized.replace(/^ftp:\/\//, '');
  
  // Remove paths (anything after first slash)
  normalized = normalized.split('/')[0];
  
  if (!normalized) {
    return {
      valid: false,
      normalizedHost: '',
      reasons: ['Empty hostname after normalization'],
    };
  }

  const reasons: string[] = [];
  
  // Check for placeholders
  if (HOSTNAME_PLACEHOLDERS.has(normalized)) {
    return {
      valid: false,
      normalizedHost: normalized,
      reasons: ['Hostname is a placeholder value'],
    };
  }

  // Split hostname and port
  let hostname: string;
  let port: number | undefined;
  
  if (normalized.includes(':')) {
    const parts = normalized.split(':');
    if (parts.length !== 2) {
      return {
        valid: false,
        normalizedHost: normalized,
        reasons: ['Invalid hostname:port format (multiple colons)'],
      };
    }
    
    hostname = parts[0];
    const portStr = parts[1];
    
    if (!portStr || !/^\d+$/.test(portStr)) {
      reasons.push('Invalid port format (must be numeric)');
    } else {
      const portNum = parseInt(portStr, 10);
      if (portNum < 1 || portNum > 65535) {
        reasons.push('Port out of valid range (1-65535)');
      } else {
        port = portNum;
      }
    }
  } else {
    hostname = normalized;
  }

  if (!hostname) {
    return {
      valid: false,
      normalizedHost: normalized,
      port,
      reasons: ['Empty hostname'],
    };
  }

  // Validate hostname format
  const hostnameValidation = validateHostname(hostname);
  if (!hostnameValidation.valid) {
    reasons.push(...hostnameValidation.reasons);
  }

  return {
    valid: reasons.length === 0 && hostnameValidation.valid,
    normalizedHost: hostnameValidation.normalizedHostname,
    port,
    reasons,
  };
}

/**
 * Validate a hostname according to RFC standards
 */
function validateHostname(hostname: string): { valid: boolean; normalizedHostname: string; reasons: string[] } {
  const reasons: string[] = [];
  
  if (!hostname || hostname.length === 0) {
    return {
      valid: false,
      normalizedHostname: hostname,
      reasons: ['Empty hostname'],
    };
  }

  // Check total length
  if (hostname.length > 253) {
    reasons.push('Hostname exceeds maximum length (253 characters)');
  }

  // Check for invalid characters in hostname
  if (!/^[a-z0-9.-]+$/.test(hostname)) {
    reasons.push('Hostname contains invalid characters (only a-z, 0-9, ., - allowed)');
  }

  // Check for consecutive dots
  if (hostname.includes('..')) {
    reasons.push('Hostname contains consecutive dots');
  }

  // Check for leading/trailing dots
  if (hostname.startsWith('.') || hostname.endsWith('.')) {
    reasons.push('Hostname cannot start or end with a dot');
  }

  // Validate each label
  const labels = hostname.split('.');
  
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    
    if (label.length === 0) {
      reasons.push(`Label ${i + 1} is empty`);
      continue;
    }
    
    if (label.length > 63) {
      reasons.push(`Label "${label}" exceeds maximum length (63 characters)`);
    }
    
    // Check label format
    if (!/^[a-z0-9-]+$/.test(label)) {
      reasons.push(`Label "${label}" contains invalid characters`);
    }
    
    // Check for leading/trailing hyphens (except for punycode xn-- prefix)
    if (label.startsWith('-') || label.endsWith('-')) {
      if (!label.startsWith('xn--')) {
        reasons.push(`Label "${label}" cannot start or end with hyphen`);
      }
    }
    
    // Validate punycode labels
    if (label.startsWith('xn--')) {
      if (label.length < 4) {
        reasons.push(`Invalid punycode label "${label}" (too short)`);
      }
      // Additional punycode validation could be added here
    }
  }

  // Check for IP address format (reject if looks like IP)
  if (isIPAddress(hostname)) {
    reasons.push('IP addresses are not allowed as hostnames in this context');
  }

  return {
    valid: reasons.length === 0,
    normalizedHostname: hostname,
    reasons,
  };
}

/**
 * Check if a string looks like an IP address
 */
function isIPAddress(value: string): boolean {
  // Simple IPv4 check
  const ipv4Pattern = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
  if (ipv4Pattern.test(value)) {
    return true;
  }
  
  // Simple IPv6 check (very basic)
  if (value.includes(':') && value.split(':').length > 2) {
    return true;
  }
  
  return false;
}

/**
 * Validate and normalize a TLD string
 */
export function validateTld(tld: string): TldValidationResult {
  if (!tld || typeof tld !== 'string') {
    return {
      valid: false,
      normalizedTld: '',
      reasons: ['Empty or invalid TLD'],
    };
  }

  const reasons: string[] = [];
  
  // Normalize: remove leading dot, trim, lowercase
  let normalized = tld.trim().toLowerCase();
  if (normalized.startsWith('.')) {
    normalized = normalized.substring(1);
    // This is actually normal for TLD input, so don't treat as error
  }

  if (!normalized) {
    return {
      valid: false,
      normalizedTld: '',
      reasons: ['Empty TLD after normalization'],
    };
  }

  // Check length
  if (normalized.length < 2) {
    reasons.push('TLD too short (minimum 2 characters)');
  }
  
  if (normalized.length > 63) {
    reasons.push('TLD too long (maximum 63 characters)');
  }

  // Check format
  const tldPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  if (!tldPattern.test(normalized)) {
    reasons.push('Invalid TLD format (must start and end with alphanumeric, can contain hyphens)');
  }

  // Additional checks
  if (normalized.startsWith('-') || normalized.endsWith('-')) {
    reasons.push('TLD cannot start or end with hyphen');
  }
  
  if (normalized.includes('--') && !normalized.startsWith('xn--')) {
    reasons.push('TLD cannot contain consecutive hyphens (except punycode)');
  }

  // Check for pure numeric TLD (generally invalid)
  if (/^\d+$/.test(normalized)) {
    reasons.push('TLD cannot be purely numeric');
  }

  return {
    valid: reasons.length === 0,
    normalizedTld: normalized,
    reasons,
  };
}

/**
 * Extract port from a hostname:port string, with validation
 */
export function extractPort(value: string, defaultPort: number = 43): number {
  if (!value || !value.includes(':')) {
    return defaultPort;
  }

  const parts = value.split(':');
  if (parts.length !== 2) {
    return defaultPort;
  }

  const portStr = parts[1];
  if (!/^\d+$/.test(portStr)) {
    return defaultPort;
  }

  const port = parseInt(portStr, 10);
  if (port < 1 || port > 65535) {
    return defaultPort;
  }

  return port;
}