/**
 * Unit tests for TLD Classifier and Merger system
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { normalizeTld, normalizeWhoisEndpoint, normalizeRdapEndpoint, stableStringify, compareCandidates } from '../../src/tlds/utils.js';
import { getSourcePriority, getBaseReliability, calculateReliability, sortCandidatesByPriority, createCandidate } from '../../scripts/tlds/scoring.js';
import { validateTldDatabase } from '../../scripts/tlds/validator.js';
import type { TldServiceCandidate, RawTldEntry } from '../../scripts/tlds/scoring.js';
import type { MergedTldDatabase } from '../../scripts/tlds/classifyMerge.js';

describe('TLD Utils', () => {
  describe('normalizeTld', () => {
    it('should normalize TLD strings correctly', () => {
      expect(normalizeTld('COM')).toBe('com');
      expect(normalizeTld('.org')).toBe('org');
      expect(normalizeTld('co.uk')).toBe('co.uk');
      expect(normalizeTld('XN--NGBC5AZD')).toBe('xn--ngbc5azd');
    });

    it('should throw on invalid TLD formats', () => {
      expect(() => normalizeTld('')).toThrow();
      expect(() => normalizeTld('.')).toThrow();
      expect(() => normalizeTld('com space')).toThrow();
      expect(() => normalizeTld('com@example')).toThrow();
    });
  });

  describe('normalizeWhoisEndpoint', () => {
    it('should normalize WHOIS endpoints correctly', () => {
      expect(normalizeWhoisEndpoint('whois.example.com')).toEqual({
        host: 'whois.example.com',
      });

      expect(normalizeWhoisEndpoint('WHOIS.EXAMPLE.COM:443')).toEqual({
        host: 'whois.example.com',
        port: 443,
      });
    });

    it('should throw on invalid WHOIS endpoints', () => {
      expect(() => normalizeWhoisEndpoint('')).toThrow();
      expect(() => normalizeWhoisEndpoint('invalid:port')).toThrow();
      expect(() => normalizeWhoisEndpoint('example.com:99999')).toThrow();
    });
  });

  describe('normalizeRdapEndpoint', () => {
    it('should normalize RDAP URLs correctly', () => {
      expect(normalizeRdapEndpoint('https://rdap.example.com/v1')).toBe('https://rdap.example.com/v1/');
      expect(normalizeRdapEndpoint('https://rdap.example.com/v1/')).toBe('https://rdap.example.com/v1/');
    });

    it('should throw on invalid RDAP URLs', () => {
      expect(() => normalizeRdapEndpoint('http://rdap.example.com')).toThrow('RDAP URL must use HTTPS');
      expect(() => normalizeRdapEndpoint('not-a-url')).toThrow();
      expect(() => normalizeRdapEndpoint('')).toThrow();
    });
  });

  describe('stableStringify', () => {
    it('should produce deterministic output', () => {
      const obj = { b: 2, a: 1, c: { z: 26, a: 1 } };
      const result1 = stableStringify(obj);
      const result2 = stableStringify(obj);
      
      expect(result1).toBe(result2);
      expect(result1).toContain('"a": 1');
      expect(result1.indexOf('"a"')).toBeLessThan(result1.indexOf('"b"'));
    });
  });
});

describe('TLD Scoring', () => {
  const mockNow = new Date('2024-01-15T10:00:00Z');

  describe('getSourcePriority', () => {
    it('should return correct priorities', () => {
      expect(getSourcePriority('manual')).toBe(1.0);
      expect(getSourcePriority('iana')).toBe(0.95);
      expect(getSourcePriority('rdap')).toBe(0.9);
      expect(getSourcePriority('community')).toBe(0.7);
    });
  });

  describe('getBaseReliability', () => {
    it('should return correct base reliability scores', () => {
      expect(getBaseReliability('manual')).toBe(0.95);
      expect(getBaseReliability('iana')).toBe(0.9);
      expect(getBaseReliability('rdap')).toBe(0.85);
      expect(getBaseReliability('community')).toBe(0.7);
    });
  });

  describe('calculateReliability', () => {
    it('should adjust reliability based on verification', () => {
      const baseCandidate: TldServiceCandidate = {
        endpoint: { host: 'whois.example.com' },
        source: 'community',
        sourcePriority: 0.7,
        reliability: 0.7,
      };

      // Verified candidate should get boost
      const verifiedCandidate = { ...baseCandidate, verified: true };
      expect(calculateReliability(verifiedCandidate, mockNow)).toBe(0.75); // 0.7 + 0.05

      // Recent verification should get boost
      const recentCandidate = { ...baseCandidate, lastVerified: '2024-01-10T10:00:00Z' }; // 5 days ago
      expect(calculateReliability(recentCandidate, mockNow)).toBe(0.72); // 0.7 + 0.02

      // Old verification should get penalty  
      const oldCandidate = { ...baseCandidate, lastVerified: '2022-01-15T10:00:00Z' }; // 2 years ago
      expect(calculateReliability(oldCandidate, mockNow)).toBeCloseTo(0.67, 2); // 0.7 - 0.03
    });

    it('should clamp reliability to [0, 1]', () => {
      const candidate: TldServiceCandidate = {
        endpoint: { host: 'whois.example.com' },
        source: 'manual',
        sourcePriority: 1.0,
        reliability: 0.95,
        verified: true,
        lastVerified: '2024-01-10T10:00:00Z',
      };

      const result = calculateReliability(candidate, mockNow);
      expect(result).toBeLessThanOrEqual(1.0);
      expect(result).toBeGreaterThanOrEqual(0.0);
    });
  });

  describe('sortCandidatesByPriority', () => {
    it('should sort candidates by priority rules', () => {
      const entry: RawTldEntry = {
        raw: {},
        source: 'community',
        observedAt: mockNow.toISOString(),
        sourceRef: 'test',
      };

      const candidates = [
        createCandidate(entry, { host: 'whois1.example.com' }, false, undefined, mockNow),
        createCandidate({ ...entry, source: 'manual' }, { host: 'whois2.example.com' }, false, undefined, mockNow),
        createCandidate({ ...entry, source: 'iana' }, { host: 'whois3.example.com' }, true, undefined, mockNow),
      ];

      const sorted = sortCandidatesByPriority(candidates);

      // Manual should be first (highest priority)
      expect(sorted[0].source).toBe('manual');
      // IANA should be second (verified boost + high priority)
      expect(sorted[1].source).toBe('iana');
      // Community should be last
      expect(sorted[2].source).toBe('community');
    });
  });

  describe('compareCandidates', () => {
    it('should compare candidates deterministically', () => {
      const candidate1 = {
        sourcePriority: 0.9,
        reliability: 0.8,
        source: 'iana',
        endpoint: { host: 'whois1.example.com', port: 43 },
      };

      const candidate2 = {
        sourcePriority: 0.9,
        reliability: 0.8,
        source: 'community',
        endpoint: { host: 'whois2.example.com', port: 43 },
      };

      const result = compareCandidates(candidate1, candidate2);
      expect(result).toBeGreaterThan(0); // community comes before iana alphabetically
    });
  });
});

describe('TLD Validator', () => {
  const mockMergedDatabase: MergedTldDatabase = {
    meta: {
      schemaVersion: 1,
      generatedAt: '2024-01-15T10:00:00.000Z',
      runId: 'test-run-123',
      mergedAt: '2024-01-15T10:00:00.000Z',
      totalTlds: 1,
      totalServices: 1,
      perProtocolCoverage: { whois: 1, rdap: 0, http: 0 },
      perOriginCounts: { iana: 1, rdap: 0, community: 0, manual: 0, heuristic: 0 },
      verifiedCounts: { verified: 1, unknown: 0, unreachable: 0, deprecated: 0 },
      lastSourceRefresh: { iana: '2024-01-15T09:00:00.000Z' },
      warnings: [],
      sourceFingerprints: { iana: 'abc123' },
    },
    tlds: {
      com: {
        tld: 'com',
        services: [
          {
            id: 'com-whois-test',
            protocol: 'whois',
            selected: {
              endpoint: { host: 'whois.example.com', port: 43 },
              source: 'iana',
              sourcePriority: 0.95,
              reliability: 0.9,
              verified: true,
            },
            candidates: [
              {
                endpoint: { host: 'whois.example.com', port: 43 },
                source: 'iana',
                sourcePriority: 0.95,
                reliability: 0.9,
                verified: true,
              },
            ],
            selectionRationale: 'Only candidate available',
          },
        ],
        sources: ['iana'],
        lastUpdated: '2024-01-15T10:00:00.000Z',
      },
    },
  };

  describe('validateTldDatabase', () => {
    it('should validate a correct database', () => {
      const result = validateTldDatabase(mockMergedDatabase);
      
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.summary.validTlds).toBe(1);
      expect(result.summary.invalidTlds).toBe(0);
    });

    it('should detect schema errors', () => {
      const invalidDb = {
        ...mockMergedDatabase,
        meta: {
          ...mockMergedDatabase.meta,
          schemaVersion: 'invalid' as any,
        },
      };

      const result = validateTldDatabase(invalidDb);
      
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some(e => e.type === 'schema')).toBe(true);
    });

    it('should detect integrity errors', () => {
      const invalidDb = {
        ...mockMergedDatabase,
        meta: {
          ...mockMergedDatabase.meta,
          totalTlds: 999, // Wrong count
        },
      };

      const result = validateTldDatabase(invalidDb);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.type === 'integrity')).toBe(true);
    });

    it('should validate endpoint formats', () => {
      const invalidDb = {
        ...mockMergedDatabase,
        tlds: {
          com: {
            ...mockMergedDatabase.tlds.com,
            services: [
              {
                ...mockMergedDatabase.tlds.com.services[0],
                selected: {
                  ...mockMergedDatabase.tlds.com.services[0].selected,
                  endpoint: { host: '', port: 43 }, // Invalid empty host
                },
              },
            ],
          },
        },
      };

      const result = validateTldDatabase(invalidDb);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.type === 'endpoint')).toBe(true);
    });
  });
});

describe('Integration Tests', () => {
  it('should handle empty candidate lists gracefully', () => {
    const candidates: TldServiceCandidate[] = [];
    const sorted = sortCandidatesByPriority(candidates);
    
    expect(sorted).toHaveLength(0);
  });

  it('should maintain stability in sorting', () => {
    const entry: RawTldEntry = {
      raw: {},
      source: 'community',
      observedAt: '2024-01-15T10:00:00.000Z',
      sourceRef: 'test',
    };

    const candidates = [
      createCandidate(entry, { host: 'whois1.example.com' }),
      createCandidate(entry, { host: 'whois2.example.com' }),
      createCandidate(entry, { host: 'whois3.example.com' }),
    ];

    const sorted1 = sortCandidatesByPriority(candidates);
    const sorted2 = sortCandidatesByPriority([...candidates].reverse());
    
    // Same candidates should produce same order regardless of input order
    expect(sorted1.map(c => (c.endpoint as any).host)).toEqual(
      sorted2.map(c => (c.endpoint as any).host)
    );
  });
});