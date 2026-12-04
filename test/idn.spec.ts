import { describe, expect, it } from 'vitest';

import { toAsciiDomain, toUnicodeDomain } from '../src/query/idn.js';

describe('idn', () => {
  it('converts international domains to ACE punycode and back', () => {
    const cases: Array<[string, string]> = [
      ['bücher.de', 'xn--bcher-kva.de'],
      ['пример.рф', 'xn--e1afmkfd.xn--p1ai'],
      ['日本語.jp', 'xn--wgv71a119e.jp'],
      ['🍕.example', 'xn--vi8h.example'],
      ['mañana.es', 'xn--maana-pta.es'],
    ];

    for (const [unicode, ascii] of cases) {
      expect(toAsciiDomain(unicode)).toBe(ascii);
      expect(toUnicodeDomain(ascii)).toBe(unicode);
      expect(toAsciiDomain(toUnicodeDomain(ascii))).toBe(ascii);
    }
  });

  it('handles uppercase punycode and mixed case ASCII', () => {
    expect(toUnicodeDomain('XN--BCHER-KVA.DE')).toBe('bücher.de');
    expect(toAsciiDomain('Example.COM')).toBe('example.com');
  });

  it('preserves leading/trailing dots and empty labels without throwing', () => {
    expect(toAsciiDomain('.bücher.de.')).toBe('.xn--bcher-kva.de.');
    expect(toUnicodeDomain('.xn--bcher-kva.de.')).toBe('.bücher.de.');
    expect(toAsciiDomain('a..b')).toBe('a..b');
    expect(toAsciiDomain('...')).toBe('...');
    expect(toAsciiDomain('')).toBe('');
  });

  it('leaves IPv4 and IPv6 literals untouched', () => {
    expect(toAsciiDomain('127.0.0.1')).toBe('127.0.0.1');
    expect(toAsciiDomain('.127.0.0.1.')).toBe('.127.0.0.1.');
    expect(toAsciiDomain('2001:db8::1')).toBe('2001:db8::1');
    expect(toAsciiDomain('[::1]')).toBe('[::1]');
    expect(toUnicodeDomain('2001:db8::1')).toBe('2001:db8::1');
  });
});
