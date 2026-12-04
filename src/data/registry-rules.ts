import type { QueryKind } from '../types.js';

export interface RegistryQueryRule {
  readonly template: string;
  readonly kinds?: readonly QueryKind[];
}

// Servers that need non-default WHOIS query flags (keys lowercased).
export const SERVER_QUERY_RULES: Readonly<Record<string, readonly RegistryQueryRule[]>> = {
  'whois.denic.de': [{ template: '-T dn,ace %s', kinds: ['domain'] }],
  'whois.punktum.dk': [{ template: '--show-handles %s', kinds: ['domain'] }],
  'whois.dk-hostmaster.dk': [{ template: '--show-handles %s', kinds: ['domain'] }],
  'whois.jprs.jp': [{ template: '%s/e', kinds: ['domain'] }], // /e requests English output
  // Verisign returns multi-match banners without the "domain " prefix
  'whois.verisign-grs.com': [{ template: 'domain %s', kinds: ['domain'] }],
  'ccwhois.verisign-grs.com': [{ template: 'domain %s', kinds: ['domain'] }],
  'whois.nic.jobs': [{ template: 'domain %s', kinds: ['domain'] }],
  'whois.nic.name': [{ template: 'domain=%s', kinds: ['domain'] }],
  // ARIN "n +" / "a +" asks for full records instead of summary lines
  'whois.arin.net': [
    { template: 'n + %s', kinds: ['ipv4', 'ipv6', 'ip-cidr'] },
    { template: 'a + %s', kinds: ['asn'] },
  ],
};

// Encoding fallback hints for legacy WHOIS servers that don't declare a charset.
export const TLD_ENCODING_HINTS: Readonly<Record<string, readonly string[]>> = {
  jp: ['shift_jis', 'euc-jp', 'iso-2022-jp'],
  ru: ['windows-1251', 'koi8-r'],
  su: ['windows-1251', 'koi8-r'],
  'xn--p1ai': ['windows-1251', 'koi8-r'],
  ua: ['windows-1251', 'koi8-u'],
  by: ['windows-1251'],
  bg: ['windows-1251'],
  cn: ['gb18030', 'gbk'],
  tw: ['big5'],
  hk: ['big5'],
  kr: ['euc-kr'],
  de: ['windows-1252', 'iso-8859-1'],
  at: ['windows-1252', 'iso-8859-1'],
  ch: ['windows-1252', 'iso-8859-1'],
  fr: ['windows-1252', 'iso-8859-1'],
  es: ['windows-1252', 'iso-8859-1'],
  pt: ['windows-1252', 'iso-8859-1'],
  br: ['iso-8859-1', 'windows-1252'],
  se: ['windows-1252', 'iso-8859-1'],
  no: ['windows-1252', 'iso-8859-1'],
  dk: ['windows-1252', 'iso-8859-1'],
  fi: ['windows-1252', 'iso-8859-1'],
  pl: ['iso-8859-2', 'windows-1250'],
  cz: ['iso-8859-2', 'windows-1250'],
  sk: ['iso-8859-2', 'windows-1250'],
  hu: ['iso-8859-2', 'windows-1250'],
  tr: ['windows-1254', 'iso-8859-9'],
  gr: ['windows-1253', 'iso-8859-7'],
  il: ['windows-1255', 'iso-8859-8'],
};

export function formatServerWhoisQuery(
  host: string,
  kind: QueryKind,
  canonicalValue: string,
  customTemplate?: string,
): string {
  if (customTemplate) {
    return customTemplate.replace('%s', canonicalValue);
  }

  const rules = SERVER_QUERY_RULES[host.toLowerCase()];
  if (rules) {
    for (const rule of rules) {
      if (!rule.kinds || rule.kinds.includes(kind)) {
        return rule.template.replace('%s', canonicalValue);
      }
    }
  }

  if (kind === 'asn') {
    return `AS${canonicalValue}`;
  }

  return canonicalValue;
}
