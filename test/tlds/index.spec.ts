/**
 * Tests for the typed TLD index module
 */

import { describe, it, expect, expectTypeOf } from 'vitest';

import {
  TLD_INDEX,
  TLD_STATS,
  getTLDServer,
  getBestTldService,
  getSupportedTLDs,
  isSupportedTld,
  type TLD,
  type TldRecord,
} from '../../src/tlds/index.js';

describe('TLD_INDEX', () => {
  it('should be a const-asserted object with TLD keys', () => {
    expect(typeof TLD_INDEX).toBe('object');
    expect(TLD_INDEX).toBeTruthy();
    
    // Check that it has some known TLDs
    expect('com' in TLD_INDEX).toBe(true);
    expect('org' in TLD_INDEX).toBe(true);
    expect('net' in TLD_INDEX).toBe(true);
  });

  it('should have consistent TLD record structure', () => {
    const comRecord = TLD_INDEX.com;
    expect(comRecord).toBeDefined();
    
    // Should have at least one of whois or rdap
    expect(comRecord.whois || comRecord.rdap).toBeTruthy();
    
    // Arrays should be readonly and non-empty when present
    if (comRecord.whois) {
      expect(Array.isArray(comRecord.whois)).toBe(true);
      expect(comRecord.whois.length).toBeGreaterThan(0);
    }
    
    if (comRecord.rdap) {
      expect(Array.isArray(comRecord.rdap)).toBe(true);
      expect(comRecord.rdap.length).toBeGreaterThan(0);
    }
  });

  it('should have lowercase TLD keys', () => {
    const tlds = Object.keys(TLD_INDEX);
    
    for (const tld of tlds) {
      expect(tld).toBe(tld.toLowerCase());
      expect(tld).toMatch(/^[a-z0-9.-]+$/);
    }
  });

  it('should have valid service URLs/hosts', () => {
    const samples = ['com', 'org', 'net'].filter(tld => tld in TLD_INDEX);
    
    for (const tld of samples) {
      const record = TLD_INDEX[tld as keyof typeof TLD_INDEX];
      
      if (record.rdap) {
        for (const url of record.rdap) {
          expect(url).toMatch(/^https?:\/\//);
        }
      }
      
      if (record.whois) {
        for (const host of record.whois) {
          // WHOIS hosts should not be URLs
          expect(host).not.toMatch(/^https?:\/\//);
          // Should be valid hostname format
          expect(host).toMatch(/^[a-z0-9.-]+$/);
        }
      }
    }
  });
});

describe('TLD_STATS', () => {
  it('should provide accurate statistics', () => {
    expect(typeof TLD_STATS).toBe('object');
    expect(typeof TLD_STATS.total).toBe('number');
    expect(typeof TLD_STATS.withRdap).toBe('number');
    expect(typeof TLD_STATS.withWhois).toBe('number');
    expect(typeof TLD_STATS.updatedAt).toBe('string');
    expect(typeof TLD_STATS.source).toBe('string');
    
    // Total should match actual count
    expect(TLD_STATS.total).toBe(Object.keys(TLD_INDEX).length);
    
    // Counts should be reasonable and non-negative
    expect(TLD_STATS.withRdap).toBeGreaterThanOrEqual(0);
    expect(TLD_STATS.withWhois).toBeGreaterThanOrEqual(0);
    expect(TLD_STATS.withRdap).toBeLessThanOrEqual(TLD_STATS.total);
    expect(TLD_STATS.withWhois).toBeLessThanOrEqual(TLD_STATS.total);
    
    // At least one of WHOIS or RDAP should have data
    expect(TLD_STATS.withRdap + TLD_STATS.withWhois).toBeGreaterThan(0);
    
    // Updated timestamp should be valid ISO string
    expect(() => new Date(TLD_STATS.updatedAt)).not.toThrow();
    expect(new Date(TLD_STATS.updatedAt).toISOString()).toBe(TLD_STATS.updatedAt);
  });
});

describe('getTLDServer', () => {
  it('should return undefined for unknown TLDs', () => {
    expect(getTLDServer('unknown-tld-12345')).toBeUndefined();
    expect(getTLDServer('fake-extension')).toBeUndefined();
    expect(getTLDServer('')).toBeUndefined();
  });

  it('should return record for known TLDs', () => {
    const comRecord = getTLDServer('com');
    expect(comRecord).toBeDefined();
    expect(comRecord?.whois || comRecord?.rdap).toBeTruthy();
  });

  it('should be case-insensitive', () => {
    const lower = getTLDServer('com');
    const upper = getTLDServer('COM');
    const mixed = getTLDServer('Com');
    
    expect(lower).toEqual(upper);
    expect(lower).toEqual(mixed);
    expect(upper).toEqual(mixed);
  });

  it('should handle TLDs with dots and hyphens', () => {
    // These may or may not exist, but should not throw
    expect(() => getTLDServer('co.uk')).not.toThrow();
    expect(() => getTLDServer('example-tld')).not.toThrow();
  });
});

describe('getBestTldService', () => {
  it('should return undefined for unknown TLDs', () => {
    expect(getBestTldService('unknown-tld-12345')).toBeUndefined();
    expect(getBestTldService('fake-extension')).toBeUndefined();
  });

  it('should prefer RDAP by default when available', () => {
    // Find a TLD that has both RDAP and WHOIS
    let testTld: string | null = null;
    for (const [tld, record] of Object.entries(TLD_INDEX)) {
      if (record.rdap && record.whois) {
        testTld = tld;
        break;
      }
    }
    
    if (testTld) {
      const result = getBestTldService(testTld);
      expect(result).toBeDefined();
      expect(result?.protocol).toBe('rdap');
      expect(result?.urlOrHost).toMatch(/^https?:\/\//);
    } else {
      // If no TLD has both, test with a known TLD (fallback behavior)
      const result = getBestTldService('com');
      expect(result).toBeDefined();
      // Should fallback to WHOIS if RDAP not available
      if (result?.protocol === 'whois') {
        expect(result.urlOrHost).not.toMatch(/^https?:\/\//);
      }
    }
  });

  it('should respect preference parameter', () => {
    // Find a TLD that has both RDAP and WHOIS
    let testTld: string | null = null;
    for (const [tld, record] of Object.entries(TLD_INDEX)) {
      if (record.rdap && record.whois) {
        testTld = tld;
        break;
      }
    }
    
    if (testTld) {
      const rdapResult = getBestTldService(testTld, 'rdap');
      const whoisResult = getBestTldService(testTld, 'whois');
      
      expect(rdapResult?.protocol).toBe('rdap');
      expect(whoisResult?.protocol).toBe('whois');
      
      expect(rdapResult?.urlOrHost).toMatch(/^https?:\/\//);
      expect(whoisResult?.urlOrHost).not.toMatch(/^https?:\/\//);
    }
  });

  it('should fallback when preferred service unavailable', () => {
    // Find TLD with only RDAP
    let rdapOnlyTld: string | null = null;
    for (const [tld, record] of Object.entries(TLD_INDEX)) {
      if (record.rdap && !record.whois) {
        rdapOnlyTld = tld;
        break;
      }
    }
    
    if (rdapOnlyTld) {
      const result = getBestTldService(rdapOnlyTld, 'whois');
      expect(result?.protocol).toBe('rdap');
    }
    
    // Find TLD with only WHOIS
    let whoisOnlyTld: string | null = null;
    for (const [tld, record] of Object.entries(TLD_INDEX)) {
      if (record.whois && !record.rdap) {
        whoisOnlyTld = tld;
        break;
      }
    }
    
    if (whoisOnlyTld) {
      const result = getBestTldService(whoisOnlyTld, 'rdap');
      expect(result?.protocol).toBe('whois');
    }
  });

  it('should be case-insensitive', () => {
    const lower = getBestTldService('com');
    const upper = getBestTldService('COM');
    const mixed = getBestTldService('Com');
    
    expect(lower).toEqual(upper);
    expect(lower).toEqual(mixed);
  });

  it('should return correct protocol detection', () => {
    const comResult = getBestTldService('com');
    if (comResult) {
      if (comResult.urlOrHost.startsWith('http')) {
        expect(comResult.protocol).toBe('rdap');
      } else {
        expect(comResult.protocol).toBe('whois');
      }
    }
  });
});

describe('isSupportedTld', () => {
  it('should return true for known TLDs', () => {
    expect(isSupportedTld('com')).toBe(true);
    expect(isSupportedTld('org')).toBe(true);
    expect(isSupportedTld('net')).toBe(true);
  });

  it('should return false for unknown TLDs', () => {
    expect(isSupportedTld('unknown-tld-12345')).toBe(false);
    expect(isSupportedTld('fake-extension')).toBe(false);
    expect(isSupportedTld('')).toBe(false);
  });

  it('should be case-insensitive', () => {
    expect(isSupportedTld('com')).toBe(true);
    expect(isSupportedTld('COM')).toBe(true);
    expect(isSupportedTld('Com')).toBe(true);
  });

  it('should narrow TypeScript type', () => {
    const testTld: string = 'com';
    
    if (isSupportedTld(testTld)) {
      // TypeScript should narrow testTld to TLD type here
      expectTypeOf(testTld).toEqualTypeOf<TLD>();
      
      // Should be able to use as TLD_INDEX key
      const record = TLD_INDEX[testTld];
      expect(record).toBeDefined();
    }
  });
});

describe('getSupportedTLDs', () => {
  it('should return array of all supported TLD keys', () => {
    const tlds = getSupportedTLDs();
    
    expect(Array.isArray(tlds)).toBe(true);
    expect(tlds.length).toBe(Object.keys(TLD_INDEX).length);
    expect(tlds.length).toBe(TLD_STATS.total);
  });

  it('should return literal TLD keys', () => {
    const tlds = getSupportedTLDs();
    
    // Should include known TLDs
    expect(tlds).toContain('com');
    expect(tlds).toContain('org');
    expect(tlds).toContain('net');
    
    // All should be valid TLD format
    for (const tld of tlds) {
      expect(typeof tld).toBe('string');
      expect(tld).toBe(tld.toLowerCase());
      expect(tld in TLD_INDEX).toBe(true);
    }
  });

  it('should maintain TypeScript literal types', () => {
    const tlds = getSupportedTLDs();
    
    // Each TLD should be assignable to TLD type
    expectTypeOf(tlds).toEqualTypeOf<TLD[]>();
    
    // Should be usable as TLD_INDEX keys
    for (const tld of tlds.slice(0, 3)) { // Test first 3 for performance
      expectTypeOf(tld).toEqualTypeOf<TLD>();
      const record = TLD_INDEX[tld];
      expect(record).toBeDefined();
    }
  });
});

describe('Type definitions', () => {
  it('should provide correct type exports', () => {
    // TLD should be keyof typeof TLD_INDEX
    expectTypeOf<TLD>().toEqualTypeOf<keyof typeof TLD_INDEX>();
    
    // TldRecord should match the value type
    expectTypeOf<TldRecord>().toEqualTypeOf<typeof TLD_INDEX[TLD]>();
  });

  it('should maintain const assertion benefits', () => {
    // The TLD_INDEX should maintain literal types
    expectTypeOf(TLD_INDEX.com).toMatchTypeOf<{
      readonly whois?: readonly string[];
      readonly rdap?: readonly string[];
    }>();
    
    // TLD_STATS should be const-asserted
    expectTypeOf(TLD_STATS).toMatchTypeOf<{
      readonly total: number;
      readonly withRdap: number;
      readonly withWhois: number;
      readonly updatedAt: string;
      readonly source: string;
    }>();
  });
});

describe('Integration scenarios', () => {
  it('should support common usage patterns', () => {
    // Scenario 1: Check if TLD is supported, then get service
    const userTld = 'com';
    
    if (isSupportedTld(userTld)) {
      const service = getBestTldService(userTld);
      expect(service).toBeDefined();
    }
    
    // Scenario 2: Get all TLDs and check each one
    const allTlds = getSupportedTLDs();
    const sampleTlds = allTlds.slice(0, 5); // Test first 5 for performance
    
    for (const tld of sampleTlds) {
      expect(isSupportedTld(tld)).toBe(true);
      expect(getTLDServer(tld)).toBeDefined();
      expect(getBestTldService(tld)).toBeDefined();
    }
  });

  it('should handle edge cases gracefully', () => {
    // Empty string
    expect(isSupportedTld('')).toBe(false);
    expect(getTLDServer('')).toBeUndefined();
    expect(getBestTldService('')).toBeUndefined();
    
    // Whitespace
    expect(isSupportedTld(' ')).toBe(false);
    expect(isSupportedTld('\t')).toBe(false);
    expect(isSupportedTld('\n')).toBe(false);
    
    // Special characters
    expect(() => isSupportedTld('test@domain')).not.toThrow();
    expect(() => getTLDServer('test#domain')).not.toThrow();
    expect(() => getBestTldService('test/domain')).not.toThrow();
  });

  it('should maintain performance characteristics', () => {
    const start = Date.now();
    
    // Test a reasonable number of operations
    for (let i = 0; i < 1000; i++) {
      isSupportedTld('com');
      getTLDServer('org');
      getBestTldService('net');
    }
    
    const duration = Date.now() - start;
    
    // Should complete quickly (adjust threshold as needed)
    expect(duration).toBeLessThan(100);
  });
});