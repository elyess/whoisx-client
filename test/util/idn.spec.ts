import { describe, it, expect } from 'vitest';

import { toAsciiDomain, toUnicodeDomain } from '../../src/util/idn.js';

describe('toAsciiDomain', () => {
  describe('basic conversions', () => {
    it('converts German umlaut domain', () => {
      expect(toAsciiDomain('bücher.de')).toBe('xn--bcher-kva.de');
    });

    it('converts Spanish tilde domain', () => {
      expect(toAsciiDomain('mañana.com')).toBe('xn--maana-pta.com');
    });

    it('converts Japanese domain', () => {
      expect(toAsciiDomain('例え.テスト')).toBe('xn--r8jz45g.xn--zckzah');
    });

    it('converts emoji domain', () => {
      expect(toAsciiDomain('🍕.example')).toBe('xn--vi8h.example');
    });

    it('converts mixed Unicode and ASCII', () => {
      expect(toAsciiDomain('café.example.com')).toBe('xn--caf-dma.example.com');
    });
  });

  describe('case normalization', () => {
    it('normalizes uppercase to lowercase', () => {
      expect(toAsciiDomain('EXAMPLE.COM')).toBe('example.com');
    });

    it('normalizes mixed case domains', () => {
      expect(toAsciiDomain('ExAmPlE.CoM')).toBe('example.com');
    });

    it('normalizes Unicode domains to lowercase', () => {
      expect(toAsciiDomain('BÜCHER.DE')).toBe('xn--bcher-kva.de');
    });
  });

  describe('edge cases', () => {
    it('preserves leading dots', () => {
      expect(toAsciiDomain('.bücher.de')).toBe('.xn--bcher-kva.de');
    });

    it('preserves trailing dots', () => {
      expect(toAsciiDomain('bücher.de.')).toBe('xn--bcher-kva.de.');
    });

    it('preserves both leading and trailing dots', () => {
      expect(toAsciiDomain('.bücher.de.')).toBe('.xn--bcher-kva.de.');
    });

    it('preserves multiple leading dots', () => {
      expect(toAsciiDomain('..bücher.de')).toBe('..xn--bcher-kva.de');
    });

    it('preserves multiple trailing dots', () => {
      expect(toAsciiDomain('bücher.de..')).toBe('xn--bcher-kva.de..');
    });

    it('preserves empty labels (double dots)', () => {
      expect(toAsciiDomain('a..b')).toBe('a..b');
    });

    it('preserves multiple empty labels', () => {
      expect(toAsciiDomain('a...b')).toBe('a...b');
    });

    it('handles empty string', () => {
      expect(toAsciiDomain('')).toBe('');
    });

    it('handles whitespace-only string', () => {
      expect(toAsciiDomain('   ')).toBe('');
    });

    it('trims whitespace around domain', () => {
      expect(toAsciiDomain('  bücher.de  ')).toBe('xn--bcher-kva.de');
    });
  });

  describe('IP literals', () => {
    it('preserves IPv4 addresses', () => {
      expect(toAsciiDomain('127.0.0.1')).toBe('127.0.0.1');
      expect(toAsciiDomain('192.168.1.1')).toBe('192.168.1.1');
      expect(toAsciiDomain('8.8.8.8')).toBe('8.8.8.8');
    });

    it('preserves bracketed IPv6 addresses', () => {
      expect(toAsciiDomain('[::1]')).toBe('[::1]');
      expect(toAsciiDomain('[2001:db8::1]')).toBe('[2001:db8::1]');
      expect(toAsciiDomain('[fe80::1%lo0]')).toBe('[fe80::1%lo0]');
    });

    it('preserves IPv6 addresses with colons', () => {
      expect(toAsciiDomain('2001:db8::1')).toBe('2001:db8::1');
      expect(toAsciiDomain('::1')).toBe('::1');
    });

    it('preserves IPv4 with dots and leading/trailing dots', () => {
      expect(toAsciiDomain('.127.0.0.1.')).toBe('.127.0.0.1.');
    });
  });

  describe('error handling', () => {
    it('handles null input gracefully', () => {
      expect(toAsciiDomain(null as any)).toBe(null);
    });

    it('handles undefined input gracefully', () => {
      expect(toAsciiDomain(undefined as any)).toBe(undefined);
    });

    it('handles non-string input by converting to string', () => {
      expect(toAsciiDomain(123 as any)).toBe('123');
      expect(toAsciiDomain(true as any)).toBe('true');
    });
  });
});

describe('toUnicodeDomain', () => {
  describe('basic conversions', () => {
    it('converts German punycode to Unicode', () => {
      expect(toUnicodeDomain('xn--bcher-kva.de')).toBe('bücher.de');
    });

    it('converts Spanish punycode to Unicode', () => {
      expect(toUnicodeDomain('xn--maana-pta.com')).toBe('mañana.com');
    });

    it('converts Japanese punycode to Unicode', () => {
      expect(toUnicodeDomain('xn--r8jz45g.xn--zckzah')).toBe('例え.テスト');
    });

    it('converts emoji punycode to Unicode', () => {
      expect(toUnicodeDomain('xn--vi8h.example')).toBe('🍕.example');
    });

    it('leaves ASCII-only domains unchanged', () => {
      expect(toUnicodeDomain('example.com')).toBe('example.com');
    });
  });

  describe('case handling', () => {
    it('handles uppercase punycode prefixes', () => {
      expect(toUnicodeDomain('XN--BCHER-KVA.DE')).toBe('bücher.de');
    });

    it('handles mixed case punycode', () => {
      expect(toUnicodeDomain('Xn--Bcher-Kva.De')).toBe('bücher.de');
    });

    it('normalizes ASCII domains to lowercase', () => {
      expect(toUnicodeDomain('EXAMPLE.COM')).toBe('example.com');
    });
  });

  describe('edge cases', () => {
    it('preserves leading dots', () => {
      expect(toUnicodeDomain('.xn--bcher-kva.de')).toBe('.bücher.de');
    });

    it('preserves trailing dots', () => {
      expect(toUnicodeDomain('xn--bcher-kva.de.')).toBe('bücher.de.');
    });

    it('preserves both leading and trailing dots', () => {
      expect(toUnicodeDomain('.xn--bcher-kva.de.')).toBe('.bücher.de.');
    });

    it('preserves empty labels', () => {
      expect(toUnicodeDomain('a..b')).toBe('a..b');
    });

    it('handles empty string', () => {
      expect(toUnicodeDomain('')).toBe('');
    });

    it('trims whitespace', () => {
      expect(toUnicodeDomain('  xn--bcher-kva.de  ')).toBe('bücher.de');
    });
  });

  describe('IP literals', () => {
    it('preserves IPv4 addresses', () => {
      expect(toUnicodeDomain('127.0.0.1')).toBe('127.0.0.1');
    });

    it('preserves IPv6 addresses', () => {
      expect(toUnicodeDomain('[::1]')).toBe('[::1]');
      expect(toUnicodeDomain('2001:db8::1')).toBe('2001:db8::1');
    });
  });

  describe('error handling', () => {
    it('handles null input gracefully', () => {
      expect(toUnicodeDomain(null as any)).toBe(null);
    });

    it('handles undefined input gracefully', () => {
      expect(toUnicodeDomain(undefined as any)).toBe(undefined);
    });
  });
});

describe('round-trip conversions', () => {
  const testCases = [
    'bücher.de',
    'mañana.com',
    '例え.テスト',
    '🍕.example',
    'café.restaurant.français',
    'münchen.bayern',
    'москва.рф',
    'عربي.امارات',
  ];

  testCases.forEach(unicodeDomain => {
    it(`round-trip conversion preserves Unicode for ${unicodeDomain}`, () => {
      const ascii = toAsciiDomain(unicodeDomain);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(unicodeDomain);
    });
  });

  describe('round-trip with edge cases', () => {
    it('preserves leading dots in round-trip', () => {
      const original = '.bücher.de';
      const ascii = toAsciiDomain(original);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(original);
    });

    it('preserves trailing dots in round-trip', () => {
      const original = 'bücher.de.';
      const ascii = toAsciiDomain(original);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(original);
    });

    it('preserves both leading and trailing dots in round-trip', () => {
      const original = '.bücher.de.';
      const ascii = toAsciiDomain(original);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(original);
    });

    it('preserves empty labels in round-trip', () => {
      const original = 'a..b';
      const ascii = toAsciiDomain(original);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(original);
    });
  });

  describe('case normalization in round-trip', () => {
    it('normalizes case but preserves Unicode characters', () => {
      const original = 'BÜCHER.DE';
      const expected = 'bücher.de';
      const ascii = toAsciiDomain(original);
      const backToUnicode = toUnicodeDomain(ascii);
      expect(backToUnicode).toBe(expected);
    });
  });

  describe('ASCII-only domains', () => {
    const asciiDomains = [
      'example.com',
      'google.co.uk',
      'sub.domain.org',
      'test-123.net',
    ];

    asciiDomains.forEach(domain => {
      it(`preserves ASCII-only domain ${domain} in round-trip`, () => {
        const ascii = toAsciiDomain(domain);
        const backToUnicode = toUnicodeDomain(ascii);
        expect(ascii).toBe(domain.toLowerCase());
        expect(backToUnicode).toBe(domain.toLowerCase());
      });
    });
  });

  describe('IP literals stability', () => {
    const ipLiterals = [
      '127.0.0.1',
      '192.168.1.1',
      '[::1]',
      '[2001:db8::1]',
      '2001:db8::1',
      '::ffff:192.0.2.1',
    ];

    ipLiterals.forEach(ip => {
      it(`IP literal ${ip} remains stable in round-trip`, () => {
        const ascii = toAsciiDomain(ip);
        const backToUnicode = toUnicodeDomain(ascii);
        expect(ascii).toBe(ip);
        expect(backToUnicode).toBe(ip);
      });
    });
  });
});
