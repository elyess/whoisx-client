import { isIP } from 'node:net';

import type { Referral, ReferralScheme, ReferralSource } from '../types.js';

const MAX_SCAN_BYTES = 16_384;

const PLACEHOLDER_VALUES = new Set([
  '',
  'none',
  'n/a',
  'na',
  'not applicable',
  'null',
  'undefined',
  'no',
  'not available',
  '-',
]);

const HOSTNAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

interface ReferralPattern {
  readonly regex: RegExp;
  readonly source: ReferralSource;
}

// Checked top to bottom, highest priority first
const REFERRAL_PATTERNS: readonly ReferralPattern[] = [
  { regex: /^\s*registrar\s+whois\s+server\s*:\s*(.+)$/im, source: 'registrar' },
  { regex: /^\s*registry\s+whois\s+server\s*:\s*(.+)$/im, source: 'registry' },
  { regex: /^\s*whois\s+server\s*:\s*(.+)$/im, source: 'other' },
  { regex: /^\s*referralserver\s*:\s*(.+)$/im, source: 'other' },
  { regex: /^\s*refer\s*:\s*(.+)$/im, source: 'other' },
  { regex: /^\s*whois\s*:\s*(.+)$/im, source: 'other' },
  { regex: /^\s*referral\s+url\s*:\s*(.+)$/im, source: 'notice' },
];

interface ParsedTarget {
  readonly host: string;
  readonly port?: number;
  readonly scheme: ReferralScheme;
}

function parseTarget(rawValue: string): ParsedTarget | undefined {
  // Drop trailing notes like "whois.example.com (port 43)"
  const token = rawValue.trim().split(/\s+/)[0]?.trim() ?? '';
  const cleaned = token.replace(/[;,]+$/, '').trim();
  const lower = cleaned.toLowerCase();

  if (PLACEHOLDER_VALUES.has(lower)) {
    return undefined;
  }

  let scheme: ReferralScheme = null;
  let rest = cleaned;

  const schemeMatch = /^(whois|rwhois|https?):\/\//i.exec(rest);
  if (schemeMatch?.[1]) {
    const rawScheme = schemeMatch[1].toLowerCase();
    if (
      rawScheme === 'whois' ||
      rawScheme === 'rwhois' ||
      rawScheme === 'http' ||
      rawScheme === 'https'
    ) {
      scheme = rawScheme;
    }
    rest = rest.slice(schemeMatch[0].length);
  }

  const pathIdx = rest.search(/[/?#]/);
  if (pathIdx !== -1) {
    rest = rest.slice(0, pathIdx);
  }

  let hostPart = rest;
  let port: number | undefined;
  const colonIdx = rest.lastIndexOf(':');
  if (colonIdx !== -1) {
    const portStr = rest.slice(colonIdx + 1);
    if (/^\d{1,5}$/.test(portStr)) {
      const parsedPort = Number(portStr);
      if (parsedPort >= 1 && parsedPort <= 65_535) {
        port = parsedPort;
        hostPart = rest.slice(0, colonIdx);
      }
    }
  }

  const host = hostPart.trim().toLowerCase().replace(/\.+$/, '');
  if (
    !host ||
    PLACEHOLDER_VALUES.has(host) ||
    isIP(host) !== 0 ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    !HOSTNAME_RE.test(host)
  ) {
    return undefined;
  }

  return {
    host,
    scheme,
    ...(port !== undefined && { port }),
  };
}

function isIanaResponse(text: string, currentHost?: string): boolean {
  if (currentHost && currentHost.trim().toLowerCase() === 'whois.iana.org') {
    return true;
  }
  return /^\s*%\s*iana\s+whois\s+server/im.test(text);
}

/** Scans the first 16 KB of a WHOIS response for a referral server, skipping placeholders and self-referrals. */
export function parseReferral(input: Buffer | string, currentHost?: string): Referral | null {
  const text = Buffer.isBuffer(input)
    ? input.subarray(0, Math.min(input.length, MAX_SCAN_BYTES)).toString('utf8')
    : input.slice(0, MAX_SCAN_BYTES);

  if (!text.trim()) return null;

  const normalizedCurrent = currentHost?.trim().toLowerCase().replace(/\.+$/, '');
  const iana = isIanaResponse(text, normalizedCurrent);

  for (const pattern of REFERRAL_PATTERNS) {
    const match = pattern.regex.exec(text);
    if (!match?.[1]) continue;

    const target = parseTarget(match[1]);
    if (!target) continue;

    if (normalizedCurrent && target.host === normalizedCurrent) {
      continue;
    }

    const followable =
      (target.scheme === null || target.scheme === 'whois') &&
      (target.port === undefined || target.port === 43);
    const source: ReferralSource = iana ? 'iana' : pattern.source;

    return {
      host: target.host,
      ...(target.port !== undefined && { port: target.port }),
      scheme: target.scheme,
      source,
      rawLine: match[0].trim(),
      followable,
    };
  }

  return null;
}
