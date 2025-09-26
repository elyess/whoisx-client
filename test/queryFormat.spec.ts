import { describe, it, expect } from 'vitest';

import {
  inferKind,
  normalizeQuery,
  toWhoisQuery,
  toRdapPath,
  resolveServers,
  type NormalizedQuery,
} from '../src/whois/queryFormat.js';

describe('queryFormat', () => {
  describe('inferKind', () => {
    it('should classify domains correctly', () => {
      expect(inferKind('example.com')).toBe('domain');
      expect(inferKind('EXAMPLE.COM')).toBe('domain');
      expect(inferKind('Example.COM.')).toBe('domain');
    });

    it('should classify IPv4 addresses correctly', () => {
      expect(inferKind('8.8.8.8')).toBe('ipv4');
      expect(inferKind('192.168.1.1')).toBe('ipv4');
    });

    it('should classify ASNs correctly', () => {
      expect(inferKind('AS13335')).toBe('asn');
      expect(inferKind('13335')).toBe('asn');
    });
  });

  describe('resolveServers', () => {
    it('should resolve servers for .com domains', async () => {
      const query = normalizeQuery('example.com');
      const servers = await resolveServers(query, { offline: true });
      
      expect(servers.whoisHost).toBe('whois.verisign-grs.com');
      expect(servers.rdapBaseUrls).toEqual(['https://rdap.verisign.com/com/v1/']);
      expect(servers.source).toBe('static');
    });

    it('should resolve servers for .org domains', async () => {
      const query = normalizeQuery('example.org');
      const servers = await resolveServers(query, { offline: true });
      
      expect(servers.whoisHost).toBe('whois.pir.org');
      expect(servers.rdapBaseUrls).toEqual(['https://rdap.publicinterestregistry.org/rdap/']);
      expect(servers.source).toBe('static');
    });

    it('should handle IPv4 addresses with RIR resolution', async () => {
      const query1 = normalizeQuery('8.8.8.8'); // Should map to ARIN
      const servers1 = await resolveServers(query1, { offline: true });
      expect(servers1.whoisHost).toBe('whois.arin.net');
      expect(servers1.rdapBaseUrls).toEqual(['https://rdap.arin.net/registry/']);
      
      const query2 = normalizeQuery('192.0.2.1'); // Should map to APNIC
      const servers2 = await resolveServers(query2, { offline: true });
      expect(servers2.whoisHost).toBe('whois.apnic.net');
      expect(servers2.rdapBaseUrls).toEqual(['https://rdap.apnic.net/']);
    });

    it('should handle ASN queries with RIR mapping', async () => {
      const query1 = normalizeQuery('AS13335'); // Should map to ARIN range
      const servers1 = await resolveServers(query1, { offline: true });
      expect(servers1.whoisHost).toBe('whois.arin.net');
      
      const query2 = normalizeQuery('AS23456'); // Should map to APNIC range
      const servers2 = await resolveServers(query2, { offline: true });
      expect(servers2.whoisHost).toBe('whois.apnic.net');
    });

    it('should fall back for unknown TLDs', async () => {
      const query = normalizeQuery('example.unknowntld');
      const servers = await resolveServers(query, { offline: true });
      
      expect(servers.whoisHost).toBe('whois.iana.org');
      expect(servers.rdapBaseUrls).toEqual(['https://rdap.org/']);
      expect(servers.source).toBe('fallback');
    });
  });

  describe('comprehensive integration tests', () => {
    it('should handle complex domain variations', () => {
      const inputs = [
        'Example.COM.',
        '  EXAMPLE.com  ',
        'www.example.com',
        'http://example.com/',
        'https://example.com:443/path'
      ];
      
      for (const input of inputs) {
        const normalized = normalizeQuery(input);
        expect(normalized.kind).toBe('domain');
        expect(normalized.value).toBe('example.com');
        expect(toWhoisQuery(normalized)).toBe('example.com');
        expect(toRdapPath(normalized)).toBe('domain/example.com');
      }
    });

    it('should handle IPv6 variations', () => {
      const variations = [
        '2001:db8::1',
        '[2001:db8::1]',
        '2001:0db8:0000:0000:0000:0000:0000:0001'
      ];
      
      for (const input of variations) {
        const normalized = normalizeQuery(input);
        expect(normalized.kind).toBe('ipv6');
        expect(toRdapPath(normalized)).toBe(`ip/${normalized.value}`);
      }
    });

    it('should handle CIDR blocks correctly', () => {
      const cidrInputs = [
        '192.168.1.0/24',
        '10.0.0.0/8',
        '2001:db8::/32'
      ];
      
      for (const input of cidrInputs) {
        const normalized = normalizeQuery(input);
        expect(normalized.kind).toBe('ip-cidr');
        expect(toRdapPath(normalized)).toBe(`ip/${normalized.value}`);
        expect(toWhoisQuery(normalized)).toBe(normalized.value);
      }
    });

    it('should handle ASN variations', () => {
      const asnInputs = [
        'AS13335',
        'as13335',
        '13335'
      ];
      
      for (const input of asnInputs) {
        const normalized = normalizeQuery(input);
        expect(normalized.kind).toBe('asn');
        expect(normalized.value).toBe('13335');
        expect(toWhoisQuery(normalized)).toBe('AS13335');
        expect(toRdapPath(normalized)).toBe('autnum/13335');
      }
    });

    it('should demonstrate end-to-end workflow', async () => {
      const testCases = [
        {
          input: 'EXAMPLE.COM.',
          expectedKind: 'domain',
          expectedValue: 'example.com',
          expectedWhoisQuery: 'example.com',
          expectedRdapPath: 'domain/example.com'
        },
        {
          input: '8.8.8.8',
          expectedKind: 'ipv4',
          expectedValue: '8.8.8.8',
          expectedWhoisQuery: '8.8.8.8',
          expectedRdapPath: 'ip/8.8.8.8'
        },
        {
          input: 'AS13335',
          expectedKind: 'asn',
          expectedValue: '13335',
          expectedWhoisQuery: 'AS13335',
          expectedRdapPath: 'autnum/13335'
        }
      ];
      
      for (const testCase of testCases) {
        const normalized = normalizeQuery(testCase.input);
        const whoisQuery = toWhoisQuery(normalized);
        const rdapPath = toRdapPath(normalized);
        const servers = await resolveServers(normalized, { offline: true });
        
        expect(normalized.kind).toBe(testCase.expectedKind);
        expect(normalized.value).toBe(testCase.expectedValue);
        expect(whoisQuery).toBe(testCase.expectedWhoisQuery);
        expect(rdapPath).toBe(testCase.expectedRdapPath);
        expect(servers.whoisHost).toBeTruthy();
        expect(servers.rdapBaseUrls.length).toBeGreaterThan(0);
      }
    });
  });
});
