import { describe, expect, it } from 'vitest';

import { isWhoisError } from '../src/errors.js';
import {
  extractTld,
  inferKind,
  normalizeQuery,
  toRdapPath,
  toWhoisQuery,
} from '../src/query/normalize.js';

describe('query/normalize', () => {
  describe('inferKind', () => {
    it('classifies domains, IPv4, IPv6, CIDR, and ASNs', () => {
      expect(inferKind('example.com')).toBe('domain');
      expect(inferKind('EXAMPLE.COM.')).toBe('domain');
      expect(inferKind('8.8.8.8')).toBe('ipv4');
      expect(inferKind('2001:db8::1')).toBe('ipv6');
      expect(inferKind('[2001:db8::1]')).toBe('ipv6');
      expect(inferKind('fe80::1%eth0')).toBe('ipv6');
      expect(inferKind('192.168.1.0/24')).toBe('ip-cidr');
      expect(inferKind('2001:db8::/32')).toBe('ip-cidr');
      expect(inferKind('AS13335')).toBe('asn');
      expect(inferKind('as4294967295')).toBe('asn');
      expect(inferKind('13335')).toBe('asn');
    });

    it('rejects empty inputs with invalid_query', () => {
      try {
        inferKind('   ');
        expect.fail('Expected error');
      } catch (err) {
        expect(isWhoisError(err)).toBe(true);
        if (isWhoisError(err)) expect(err.code).toBe('invalid_query');
      }
    });
  });

  describe('normalizeQuery', () => {
    it('normalizes domain variations including URLs and trailing dots without corrupting www.com', () => {
      const inputs = [
        'Example.COM.',
        '  EXAMPLE.com  ',
        'www.example.com',
        'http://example.com/',
        'https://user:pass@www.example.com:443/path?a=1#frag',
      ];

      for (const input of inputs) {
        const q = normalizeQuery(input);
        expect(q.kind).toBe('domain');
        expect(q.value).toBe('example.com');
        expect(q.tld).toBe('com');
        expect(q.labels).toEqual(['example', 'com']);
      }

      // Must NOT corrupt 2-label domains starting with www or domains under multi-level TLDs
      const wwwCom = normalizeQuery('www.com');
      expect(wwwCom.value).toBe('www.com');
      expect(wwwCom.tld).toBe('com');

      const wwwEuOrg = normalizeQuery('www.eu.org');
      expect(wwwEuOrg.value).toBe('www.eu.org');
      expect(wwwEuOrg.tld).toBe('eu.org');
    });

    it('rejects control characters/newlines and classifies IP URLs as IP addresses', () => {
      for (const bad of ['example.com\r\nFLUSHALL', 'example.com\nfoo', 'example.com\tbar']) {
        expect(() => normalizeQuery(bad)).toThrow();
      }

      const v4Url = normalizeQuery('https://8.8.8.8/path?a=1');
      expect(v4Url.kind).toBe('ipv4');
      expect(v4Url.value).toBe('8.8.8.8');

      const v6Url = normalizeQuery('http://[2001:db8::1]:8080/');
      expect(v6Url.kind).toBe('ipv6');
      expect(v6Url.value).toBe('2001:db8::1');

      const v4Port = normalizeQuery('8.8.8.8:443');
      expect(v4Port.kind).toBe('ipv4');
      expect(v4Port.value).toBe('8.8.8.8');

      const v4Path = normalizeQuery('8.8.8.8/path');
      expect(v4Path.kind).toBe('ipv4');
      expect(v4Path.value).toBe('8.8.8.8');

      const v6Port = normalizeQuery('[2001:db8::1]:8080/path');
      expect(v6Port.kind).toBe('ipv6');
      expect(v6Port.value).toBe('2001:db8::1');
    });

    it('normalizes IDN domains and preserves unicode display form', () => {
      const q = normalizeQuery('Bücher.de');
      expect(q.kind).toBe('domain');
      expect(q.value).toBe('xn--bcher-kva.de');
      expect(q.unicode).toBe('bücher.de');
      expect(q.tld).toBe('de');
    });

    it('extracts compound multi-level TLDs when present in registry', () => {
      expect(extractTld('example.eu.org')).toBe('eu.org');
      expect(extractTld('example.ac.za')).toBe('ac.za');
      expect(extractTld('example.com')).toBe('com');
    });

    it('canonicalizes IPv6 addresses, brackets, zone IDs, and CIDRs', () => {
      expect(normalizeQuery('[2001:0db8:0000:0000:0000:0000:0000:0001]').value).toBe('2001:db8::1');
      expect(normalizeQuery('fe80::1%eth0').value).toBe('fe80::1');
      expect(normalizeQuery('2001:0db8::/32').value).toBe('2001:db8::/32');
      expect(normalizeQuery('192.168.1.0/24').value).toBe('192.168.1.0/24');
    });

    it('normalizes 16-bit and 32-bit ASNs', () => {
      expect(normalizeQuery('AS13335').value).toBe('13335');
      expect(normalizeQuery('as13335').value).toBe('13335');
      expect(normalizeQuery('13335').value).toBe('13335');
      expect(normalizeQuery('AS4294967295').value).toBe('4294967295');
    });
  });

  describe('toWhoisQuery and toRdapPath', () => {
    it('applies registry-specific WHOIS query templates', () => {
      const de = normalizeQuery('example.de');
      expect(toWhoisQuery(de, 'whois.denic.de')).toBe('-T dn,ace example.de');

      const jp = normalizeQuery('example.jp');
      expect(toWhoisQuery(jp, 'whois.jprs.jp')).toBe('example.jp/e');

      const dk = normalizeQuery('example.dk');
      expect(toWhoisQuery(dk, 'whois.punktum.dk')).toBe('--show-handles example.dk');

      const com = normalizeQuery('example.com');
      expect(toWhoisQuery(com, 'whois.verisign-grs.com')).toBe('domain example.com');
      expect(toWhoisQuery(com, 'whois.registrar.example')).toBe('example.com');

      const name = normalizeQuery('john.name');
      expect(toWhoisQuery(name, 'whois.nic.name')).toBe('domain=john.name');

      const ip = normalizeQuery('8.8.8.8');
      expect(toWhoisQuery(ip, 'whois.arin.net')).toBe('n + 8.8.8.8');

      const asn = normalizeQuery('AS13335');
      expect(toWhoisQuery(asn, 'whois.arin.net')).toBe('a + 13335');
      expect(toWhoisQuery(asn)).toBe('AS13335');
    });

    it('supports custom query templates', () => {
      const q = normalizeQuery('example.com');
      expect(toWhoisQuery(q, 'whois.example.com', '=%s')).toBe('=example.com');
    });

    it('formats RFC 9082 RDAP paths cleanly including URL-encoded IPv6 and CIDR', () => {
      expect(toRdapPath(normalizeQuery('example.com'))).toBe('domain/example.com');
      expect(toRdapPath(normalizeQuery('8.8.8.8'))).toBe('ip/8.8.8.8');
      expect(toRdapPath(normalizeQuery('192.168.1.0/24'))).toBe('ip/192.168.1.0/24');
      expect(toRdapPath(normalizeQuery('2001:db8::1'))).toBe('ip/2001%3Adb8%3A%3A1');
      expect(toRdapPath(normalizeQuery('2001:db8::/32'))).toBe('ip/2001%3Adb8%3A%3A/32');
      expect(toRdapPath(normalizeQuery('AS13335'))).toBe('autnum/13335');
    });
  });
});
