/**
 * Integration tests for centralized query processing system
 * 
 * Tests the complete flow from input -> normalization -> server resolution -> query execution
 */

import { describe, test, expect, vi, beforeEach } from 'vitest';

import { lookupDomain, lookupIp } from '../src/index.js';
import { whoisQuery } from '../src/transports/whoisTcp.js';
import { 
  normalizeQuery, 
  resolveServers, 
  toWhoisQuery, 
  toRdapPath, 
  inferKind 
} from '../src/whois/queryFormat.js';

// Mock the whoisQuery function at module level
vi.mock('../src/transports/whoisTcp.js', () => ({
  whoisQuery: vi.fn(),
  whoisTcp: vi.fn() // Also mock the low-level function
}));

describe('Integration Tests - Centralized Query Processing', () => {
  describe('End-to-end query flow', () => {
    test('should process domain queries from input to server resolution', async () => {
      const input = 'EXAMPLE.COM.';
      
      // Step 1: Normalize query
      const normalized = normalizeQuery(input);
      expect(normalized).toMatchObject({
        input: 'EXAMPLE.COM.',
        kind: 'domain',
        value: 'example.com',
        labels: ['example', 'com']
      });
      
      // Step 2: Resolve servers
      const servers = resolveServers(normalized);
      expect(servers.whoisHost).toBeDefined();
      expect(servers.source).toBe('static');
      expect(servers.whoisHost).toContain('whois');
      
      // Step 3: Generate query string
      const queryString = toWhoisQuery(normalized);
      expect(queryString).toBe('example.com');
      
      // Step 4: Generate RDAP path
      const rdapPath = toRdapPath(normalized);
      expect(rdapPath).toBe('domain/example.com');
    });

    test('should process IPv4 queries correctly', async () => {
      const input = '8.8.8.8';
      
      const normalized = normalizeQuery(input);
      expect(normalized.kind).toBe('ipv4');
      expect(normalized.value).toBe('8.8.8.8');
      
      const servers = resolveServers(normalized);
      expect(servers.whoisHost).toBeDefined();
      
      const queryString = toWhoisQuery(normalized);
      expect(queryString).toBe('8.8.8.8');
      
      const rdapPath = toRdapPath(normalized);
      expect(rdapPath).toBe('ip/8.8.8.8');
    });

    test('should process IPv6 queries correctly', async () => {
      const input = '2001:db8::1';
      
      const normalized = normalizeQuery(input);
      expect(normalized.kind).toBe('ipv6');
      expect(normalized.value).toBe('2001:db8::1');
      
      const servers = resolveServers(normalized);
      expect(servers.whoisHost).toBeDefined();
      
      const queryString = toWhoisQuery(normalized);
      expect(queryString).toBe('2001:db8::1');
      
      const rdapPath = toRdapPath(normalized);
      expect(rdapPath).toBe('ip/2001:db8::1');
    });

    test('should process CIDR queries correctly', async () => {
      const input = '192.168.1.0/24';
      
      const normalized = normalizeQuery(input);
      expect(normalized.kind).toBe('ip-cidr');
      expect(normalized.value).toBe('192.168.1.0/24');
      
      const servers = resolveServers(normalized);
      expect(servers.whoisHost).toBeDefined();
      
      const queryString = toWhoisQuery(normalized);
      expect(queryString).toBe('192.168.1.0/24');
      
      const rdapPath = toRdapPath(normalized);
      expect(rdapPath).toBe('ip/192.168.1.0/24');
    });

    test('should process ASN queries correctly', async () => {
      const input = 'AS13335';
      
      const normalized = normalizeQuery(input);
      expect(normalized.kind).toBe('asn');
      expect(normalized.value).toBe('13335');
      
      const servers = resolveServers(normalized);
      expect(servers.whoisHost).toBeDefined();
      
      const queryString = toWhoisQuery(normalized);
      expect(queryString).toBe('AS13335');
      
      const rdapPath = toRdapPath(normalized);
      expect(rdapPath).toBe('autnum/13335');
    });
  });

  describe('Mixed input type processing', () => {
    const testCases = [
      // Domains
      { input: 'example.com', expectedKind: 'domain' },
      { input: 'SUBDOMAIN.EXAMPLE.CO.UK.', expectedKind: 'domain' },
      { input: 'https://www.example.com/', expectedKind: 'domain' },
      
      // IPv4
      { input: '8.8.8.8', expectedKind: 'ipv4' },
      { input: '192.168.1.1', expectedKind: 'ipv4' },
      { input: '10.0.0.1', expectedKind: 'ipv4' },
      
      // IPv6
      { input: '2001:db8::1', expectedKind: 'ipv6' },
      { input: '[2001:db8::1]', expectedKind: 'ipv6' },
      { input: 'fe80::1%eth0', expectedKind: 'ipv6' },
      
      // CIDR
      { input: '192.168.0.0/16', expectedKind: 'ip-cidr' },
      { input: '2001:db8::/32', expectedKind: 'ip-cidr' },
      
      // ASN
      { input: 'AS13335', expectedKind: 'asn' },
      { input: '13335', expectedKind: 'asn' },
    ];

    testCases.forEach(({ input, expectedKind }) => {
      test(`should correctly classify and process "${input}" as ${expectedKind}`, () => {
        // Test kind inference
        const kind = inferKind(input);
        expect(kind).toBe(expectedKind);
        
        // Test full normalization
        const normalized = normalizeQuery(input);
        expect(normalized.kind).toBe(expectedKind);
        expect(normalized.input).toBe(input);
        expect(normalized.value).toBeDefined();
        
        // Test server resolution
        const servers = resolveServers(normalized);
        expect(servers).toBeDefined();
        expect(servers.source).toBeDefined();
        
        // Test query generation
        const queryString = toWhoisQuery(normalized);
        expect(queryString).toBeDefined();
        expect(queryString.length).toBeGreaterThan(0);
        
        // Test RDAP path generation
        const rdapPath = toRdapPath(normalized);
        expect(rdapPath).toBeDefined();
        expect(rdapPath).toMatch(/^(domain|ip|autnum)\//);
      });
    });
  });

  describe('Public API integration', () => {
    beforeEach(() => {
      // Set up mock return value for whoisQuery
      (whoisQuery as any).mockResolvedValue({
        buffer: Buffer.from('Test WHOIS response for integration test'),
        elapsedMs: 100,
        referralHost: null,
        referral: null,
        truncated: false,
        remote: { host: 'test.whois.server', port: 43 },
        attempt: 1,
      });
    });

    test('should handle domain lookups through public API', async () => {
      const result = await lookupDomain('example.com', { offline: true });
      
      expect(result).toMatchObject({
        query: 'example.com',
        protocol: 'whois',
        tld: 'com',
        encoding: 'utf-8',
      });
      expect(result.raw).toBeDefined();
      expect(result.source).toBeDefined();
      expect(result.meta).toBeDefined();
    });

    test('should handle IP lookups through public API', async () => {
      const result = await lookupIp('8.8.8.8', { offline: true });
      
      expect(result).toMatchObject({
        query: '8.8.8.8',
        protocol: 'whois',
        tld: 'ipv4', // Non-domains return query type as TLD
        encoding: 'utf-8',
      });
      expect(result.raw).toBeDefined();
      expect(result.source).toBeDefined();
      expect(result.meta).toBeDefined();
    });
  });

  describe('Error handling integration', () => {
    test('should handle queries with no available servers gracefully', () => {
      // Create a mock query that would have no servers
      const mockNormalized = {
        input: 'invalid.nonexistent-tld',
        kind: 'domain' as const,
        value: 'invalid.nonexistent-tld',
        labels: ['invalid', 'nonexistent-tld']
      };
      
      const servers = resolveServers(mockNormalized);
      // Should still return fallback servers
      expect(servers).toBeDefined();
      expect(servers.source).toBe('fallback');
    });

    test('should validate input normalization edge cases', () => {
      const edgeCases = [
        '',           // Empty string
        '   ',        // Whitespace only
        '.',          // Single dot
        '..',         // Double dot
        'a'.repeat(300), // Very long string
      ];

      edgeCases.forEach(input => {
        expect(() => {
          const normalized = normalizeQuery(input);
          const servers = resolveServers(normalized);
          const queryString = toWhoisQuery(normalized);
          const rdapPath = toRdapPath(normalized);
          
          // Should not throw, even if results are empty/fallback
          expect(normalized).toBeDefined();
          expect(servers).toBeDefined();
          expect(queryString).toBeDefined();
          expect(rdapPath).toBeDefined();
        }).not.toThrow();
      });
    });
  });

  describe('Performance integration', () => {
    test('should process multiple queries efficiently', () => {
      const inputs = [
        'example.com',
        'test.org', 
        '8.8.8.8',
        '2001:db8::1',
        'AS13335',
        '192.168.1.0/24'
      ];

      const startTime = performance.now();
      
      const results = inputs.map(input => {
        const normalized = normalizeQuery(input);
        const servers = resolveServers(normalized);
        const queryString = toWhoisQuery(normalized);
        const rdapPath = toRdapPath(normalized);
        
        return { normalized, servers, queryString, rdapPath };
      });
      
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Should process all queries quickly (under 100ms)
      expect(duration).toBeLessThan(100);
      
      // All results should be valid
      results.forEach((result, i) => {
        expect(result.normalized.input).toBe(inputs[i]);
        expect(result.servers).toBeDefined();
        expect(result.queryString).toBeDefined();
        expect(result.rdapPath).toBeDefined();
      });
    });
  });
});