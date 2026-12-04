import { isIP } from 'node:net';
import { domainToASCII, domainToUnicode } from 'node:url';

function isIpLiteral(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const unbracketed =
    trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1) : trimmed;
  const withoutZone = unbracketed.split('%')[0] ?? unbracketed;
  if (isIP(withoutZone) !== 0) return true;
  const dotStripped = withoutZone.replace(/^\.+|\.+$/g, '');
  return dotStripped.length > 0 && isIP(dotStripped) !== 0;
}

function isAsciiString(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    if (value.charCodeAt(i) > 0x7f) return false;
  }
  return true;
}

function convertLabelToAscii(label: string): string {
  if (!label) return '';
  const lower = label.toLowerCase();
  if (isAsciiString(lower)) {
    return lower;
  }
  const converted = domainToASCII(lower);
  return converted || lower;
}

function convertLabelToUnicode(label: string): string {
  if (!label) return '';
  const lower = label.toLowerCase();
  if (!lower.startsWith('xn--')) {
    return lower;
  }
  const converted = domainToUnicode(lower);
  return converted || lower;
}

/** Converts a Unicode domain to ACE punycode (UTS #46). Leaves dots and IP literals intact. */
export function toAsciiDomain(input: string): string {
  if (typeof input !== 'string') return String(input);
  const trimmed = input.trim();
  if (!trimmed || isIpLiteral(trimmed)) {
    return trimmed;
  }

  return trimmed
    .split('.')
    .map(convertLabelToAscii)
    .join('.');
}

/** Converts an ACE punycode domain back to Unicode (UTS #46). Leaves dots and IP literals intact. */
export function toUnicodeDomain(input: string): string {
  if (typeof input !== 'string') return String(input);
  const trimmed = input.trim();
  if (!trimmed || isIpLiteral(trimmed)) {
    return trimmed;
  }

  return trimmed
    .split('.')
    .map(convertLabelToUnicode)
    .join('.');
}
