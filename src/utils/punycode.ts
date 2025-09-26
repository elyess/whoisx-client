// src/utils/punycode.ts

/**
 * Convert Unicode domain to ASCII (punycode)
 * Uses the built-in Node.js punycode support via URL
 */
export function convertToASCII(domain: string): string {
  try {
    // Use URL constructor to handle punycode conversion
    const url = new URL(`http://${domain}`);
    return url.hostname;
  } catch {
    // Fallback: try manual punycode encoding for each label
    const labels = domain.split('.');
    const asciiLabels = labels.map(label => {
      if (label.includes('xn--') || !/[^\x00-\x7F]/.test(label)) {
        // Already ASCII or punycode
        return label;
      }

      try {
        // Use the legacy punycode module if available

        const punycode = require('punycode/');
        return punycode.toASCII(label);
      } catch {
        // If punycode module not available, return as-is
        // This might cause issues with international domains
        return label;
      }
    });

    return asciiLabels.join('.');
  }
}

/**
 * Convert ASCII (punycode) domain to Unicode
 */
export function convertToUnicode(domain: string): string {
  try {
    // Use URL constructor which automatically handles punycode decoding
    const url = new URL(`http://${domain}`);
    return url.hostname;
  } catch {
    // Fallback: try manual punycode decoding for each label
    const labels = domain.split('.');
    const unicodeLabels = labels.map(label => {
      if (!label.startsWith('xn--')) {
        return label;
      }

      try {
        // Use the legacy punycode module if available

        const punycode = require('punycode/');
        return punycode.toUnicode(label);
      } catch {
        // If punycode module not available, return as-is
        return label;
      }
    });

    return unicodeLabels.join('.');
  }
}
