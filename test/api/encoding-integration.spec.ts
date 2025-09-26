import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Buffer } from 'buffer';
import { readFileSync } from 'fs';
import { join } from 'path';

import { lookupDomain, lookupIp } from '../../src/api/index.js';
import { WhoisError } from '../../src/errors.js';
import type { LookupResult } from '../../src/api/index.js';

// Helper to load encoding fixtures
function loadEncodingFixture(filename: string): Buffer {
  try {
    return readFileSync(join(__dirname, '../fixtures/encoding', filename));
  } catch {
    // Create a simple UTF-8 buffer if fixture doesn't exist
    return Buffer.from(`Sample WHOIS data for ${filename}\nDomain: EXAMPLE.COM\nEncoding test content with some unicode: café`, 'utf8');
  }
}

// Mock transports
let mockRdapHttpTransport: any;
let mockWhoisQuery: any;

describe('API Encoding Integration', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    
    // Mock RDAP transport
    mockRdapHttpTransport = vi.fn();
    vi.doMock('../../src/transports/rdapHttp.js', async () => ({
      rdapHttpTransport: mockRdapHttpTransport
    }));
    
    // Mock WHOIS query
    mockWhoisQuery = vi.fn();
    vi.doMock('../../src/transports/whoisTcp.js', async () => ({
      whoisQuery: mockWhoisQuery
    }));
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.doUnmock('../../src/transports/rdapHttp.js');
    vi.doUnmock('../../src/transports/whoisTcp.js');
  });

  describe('RDAP API with encoding challenges', () => {
    it('handles UTF-8 RDAP response with correct encoding metadata', async () => {
      const mockJsonResponse = {
        objectClassName: 'domain',
        ldhName: 'café-example.com',
        status: ['active'],
        events: [
          { eventAction: 'registration', eventDate: '2000-01-01T12:00:00Z' }
        ],
        entities: [{
          handle: 'REG123',
          roles: ['registrar'],
          vcardArray: [
            'vcard',
            [
              ['fn', {}, 'text', 'François García'],
              ['org', {}, 'text', 'Naïve Corp']
            ]
          ]
        }],
        nameservers: [
          { ldhName: 'ns1.café-example.com' },
          { ldhName: 'ns2.café-example.com' }
        ],
        links: [{ rel: 'self', href: 'https://rdap.org/domain/café-example.com' }]
      };
      const responseBuffer = Buffer.from(JSON.stringify(mockJsonResponse), 'utf8');

      // Mock RDAP transport to return buffer and metadata
      mockRdapHttpTransport.mockResolvedValue({
        buffer: responseBuffer,
        url: 'https://rdap.org/domain/café-example.com',
        charsetFromHeader: 'utf-8',
        timing: { totalMs: 150 }
      });

      const result = await lookupDomain('café-example.com');

      // Verify backward compatibility
      expect(result.source).toBe('rdap');
      expect(result.rdap).toBeDefined();
      expect(result.meta.serverChain).toContain('https://rdap.org/domain/café-example.com');

      // Verify new unified fields - should contain formatted WHOIS-like text
      expect(result.text).toBeDefined();
      expect(result.text).toContain('Domain Name: CAFÉ-EXAMPLE.COM');
      expect(result.text).toContain('Creation Date: 2000-01-01T12:00:00Z');
      expect(result.text).toContain('Name Server: NS1.CAFÉ-EXAMPLE.COM');
      expect(result.text).toContain('Name Server: NS2.CAFÉ-EXAMPLE.COM');
      expect(result.text).toContain('RDAP Server: https://rdap.org/domain/café-example.com');

      // Verify encoding metadata
      expect(result.encoding).toBeDefined();
      expect(result.encoding!.detected).toBe('utf8');
      expect(result.encoding!.fromHeader).toBe('utf-8');
      expect(result.encoding!.source).toBeDefined();
      expect(result.encoding!.wasTranscoded).toBe(false);
      expect(result.encoding!.hadErrors).toBe(false);

      // Verify raw Buffer is available
      expect(result.buffer).toBeInstanceOf(Buffer);
      expect(result.buffer!.equals(responseBuffer)).toBe(true);
    });

    it('handles RDAP response with proper encoding detection', async () => {
      const mockJsonResponse = {
        objectClassName: 'domain',
        ldhName: 'example.com',
        status: ['active'],
        events: [{ eventAction: 'registration', eventDate: '2000-01-01T12:00:00Z' }]
      };
      const responseBuffer = Buffer.from(JSON.stringify(mockJsonResponse), 'utf8');

      // Mock RDAP transport with no charset header
      mockRdapHttpTransport.mockResolvedValue({
        buffer: responseBuffer,
        url: 'https://rdap.org/domain/example.com',
        charsetFromHeader: null, // No charset header
        timing: { totalMs: 100 }
      });

      const result = await lookupDomain('example.com');

      expect(result.source).toBe('rdap');
      expect(result.rdap).toBeDefined();
      expect(result.text).toContain('Domain Name: EXAMPLE.COM');
      expect(result.encoding!.detected).toBe('utf8');
      expect(result.encoding!.fromHeader).toBeNull();
      expect(result.encoding!.source).toBe('ml-detect');
      expect(result.buffer).toBeInstanceOf(Buffer);
    });

    it('handles RDAP transport failure gracefully', async () => {
      // Mock RDAP transport failure
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Domain not found in RDAP', {
          server: 'https://rdap.org/domain/nonexistent.com',
          attempt: 1
        })
      );
      
      // Mock WHOIS fallback
      const whoisBuffer = loadEncodingFixture('utf8-sample.txt');
      mockWhoisQuery.mockResolvedValue({
        buffer: whoisBuffer,
        host: 'whois.example.com',
        port: 43,
        meta: { elapsedMs: 150 }
      });

      const result = await lookupDomain('nonexistent.com');

      // Should fall back to WHOIS
      expect(result.source).toBe('whois');
      expect(result.text).toBeDefined();
      expect(result.encoding).toBeDefined();
    });
  });

  describe('WHOIS API with encoding challenges', () => {
    it('handles UTF-8 WHOIS response correctly', async () => {
      // Mock RDAP failure to force WHOIS
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Not found', { server: 'rdap', attempt: 1 })
      );
      
      const utf8Fixture = loadEncodingFixture('utf8-sample.txt');
      mockWhoisQuery.mockResolvedValue({
        buffer: utf8Fixture,
        host: 'whois.verisign-grs.com',
        port: 43,
        meta: {
          elapsedMs: 150,
          bytesReceived: utf8Fixture.length
        }
      });

      const result = await lookupDomain('example.com', { transport: 'whois' });

      // Verify backward compatibility
      expect(result.source).toBe('whois');
      expect(result.whoisText).toBeDefined();
      expect(result.meta.serverChain).toContain('whois.verisign-grs.com:43');

      // Verify new unified fields
      expect(result.text).toBe(result.whoisText); // Should be identical
      expect(result.text).toContain('EXAMPLE.COM');

      // Verify encoding metadata
      expect(result.encoding).toBeDefined();
      expect(result.encoding!.detected).toBe('utf8');
      expect(result.encoding!.fromHeader).toBeNull(); // WHOIS doesn't have headers
      expect(result.encoding!.source).toBe('ml-detect');
      expect(result.encoding!.wasTranscoded).toBe(false);
      expect(result.encoding!.hadErrors).toBe(false);

      // Verify raw Buffer
      expect(result.buffer).toBeInstanceOf(Buffer);
      expect(result.buffer!.equals(utf8Fixture)).toBe(true);
    });

    it('handles non-UTF-8 WHOIS response with transcoding', async () => {
      // Mock RDAP failure to force WHOIS
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Not found', { server: 'rdap', attempt: 1 })
      );
      
      // Create a Latin-1 encoded buffer with accented characters
      const latin1Content = 'Domain: EXAMPLE.COM\nRegistrant: François García\nLocation: São Paulo\n';
      const latin1Fixture = Buffer.from(latin1Content, 'latin1');
      
      mockWhoisQuery.mockResolvedValue({
        buffer: latin1Fixture,
        host: 'whois.example.com',
        port: 43,
        meta: {
          elapsedMs: 200,
          bytesReceived: latin1Fixture.length
        }
      });

      const result = await lookupDomain('example.com', { transport: 'whois' });

      // Should contain properly decoded text
      expect(result.text).toContain('EXAMPLE.COM');
      expect(result.text).toContain('François García');
      expect(result.text).toContain('São Paulo');
      expect(result.text).not.toContain('�'); // No replacement characters

      // Encoding metadata should reflect transcoding
      expect(result.encoding!.detected).toBe('latin1');
      expect(result.encoding!.wasTranscoded).toBe(true);
      expect(result.encoding!.hadErrors).toBe(false);

      // Raw buffer should be original bytes
      expect(result.buffer!.equals(latin1Fixture)).toBe(true);
    });

    it('handles empty WHOIS responses gracefully', async () => {
      // Mock RDAP failure to force WHOIS
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Not found', { server: 'rdap', attempt: 1 })
      );
      
      const emptyBuffer = Buffer.alloc(0);
      mockWhoisQuery.mockResolvedValue({
        buffer: emptyBuffer,
        host: 'whois.example.com',
        port: 43,
        meta: { elapsedMs: 50 }
      });

      const result = await lookupDomain('empty.example', { transport: 'whois' });

      expect(result.text).toBe('');
      expect(result.encoding!.detected).toBe('utf8');
      expect(result.buffer!.equals(emptyBuffer)).toBe(true);
    });
  });

  describe('API consistency across transports', () => {
    it('provides consistent field structure for both WHOIS and RDAP', async () => {
      // Setup RDAP mock
      const rdapJson = {
        objectClassName: 'domain',
        ldhName: 'example.com',
        status: ['active']
      };
      const rdapBuffer = Buffer.from(JSON.stringify(rdapJson), 'utf8');

      mockRdapHttpTransport.mockResolvedValue({
        buffer: rdapBuffer,
        url: 'https://rdap.org/domain/example.com',
        charsetFromHeader: 'utf-8',
        timing: { totalMs: 100 }
      });

      const rdapResult = await lookupDomain('example.com');

      // Setup WHOIS mock with separate call
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Not found', { server: 'rdap', attempt: 1 })
      );
      
      const whoisBuffer = loadEncodingFixture('utf8-sample.txt');
      mockWhoisQuery.mockResolvedValue({
        buffer: whoisBuffer,
        host: 'whois.verisign-grs.com',
        port: 43,
        meta: { elapsedMs: 150 }
      });

      const whoisResult = await lookupDomain('example2.com', { transport: 'whois' });

      // Both should have consistent structure
      const commonFields = ['query', 'type', 'source', 'meta', 'text', 'encoding', 'buffer'];
      
      for (const field of commonFields) {
        expect(rdapResult).toHaveProperty(field);
        expect(whoisResult).toHaveProperty(field);
      }

      // Both should have encoding metadata with same shape
      expect(rdapResult.encoding).toHaveProperty('detected');
      expect(rdapResult.encoding).toHaveProperty('wasTranscoded');
      expect(rdapResult.encoding).toHaveProperty('hadErrors');

      expect(whoisResult.encoding).toHaveProperty('detected');
      expect(whoisResult.encoding).toHaveProperty('wasTranscoded');
      expect(whoisResult.encoding).toHaveProperty('hadErrors');

      // Both should have raw Buffers
      expect(rdapResult.buffer).toBeInstanceOf(Buffer);
      expect(whoisResult.buffer).toBeInstanceOf(Buffer);

      // Both should have consistent text field
      expect(typeof rdapResult.text).toBe('string');
      expect(typeof whoisResult.text).toBe('string');
    });

    it('preserves backward compatibility for existing fields', async () => {
      // Test RDAP backward compatibility
      const rdapJson = { objectClassName: 'domain', ldhName: 'example.com' };
      const rdapBuffer = Buffer.from(JSON.stringify(rdapJson), 'utf8');

      mockRdapHttpTransport.mockResolvedValue({
        buffer: rdapBuffer,
        url: 'https://rdap.org/domain/example.com',
        charsetFromHeader: null,
        timing: { totalMs: 80 }
      });

      const rdapResult = await lookupDomain('example.com');

      // Legacy RDAP fields should exist
      expect(rdapResult.source).toBe('rdap');
      expect(rdapResult.rdap).toBeDefined();
      expect(rdapResult.rdap.objectClassName).toBe('domain');

      // Test WHOIS backward compatibility - use fallback scenario
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'Not found', { server: 'rdap', attempt: 1 })
      );
      
      const whoisBuffer = loadEncodingFixture('utf8-sample.txt');
      mockWhoisQuery.mockResolvedValue({
        buffer: whoisBuffer,
        host: 'whois.verisign-grs.com',
        port: 43,
        meta: { elapsedMs: 150 }
      });

      const whoisResult = await lookupDomain('example2.com', { transport: 'whois' });

      // Legacy WHOIS fields should exist
      expect(whoisResult.source).toBe('whois');
      expect(whoisResult.whoisText).toBeDefined();
      expect(whoisResult.text).toBe(whoisResult.whoisText); // Should be identical

      // Meta structure should be preserved
      expect(whoisResult.meta).toHaveProperty('serverChain');
      expect(whoisResult.meta).toHaveProperty('transportHistory');
    });
  });

  describe('Error handling and edge cases', () => {
    it('handles empty WHOIS responses', async () => {
      const emptyBuffer = Buffer.alloc(0);

      mockWhoisQuery.mockResolvedValue({
        buffer: emptyBuffer,
        host: 'whois.example.com',
        port: 43,
        meta: { elapsedMs: 50 }
      });

      const result = await lookupDomain('empty.example', { transport: 'whois' });

      expect(result.text).toBe('');
      expect(result.encoding!.detected).toBe('utf8');
      expect(result.buffer!.equals(emptyBuffer)).toBe(true);
    });

    it('handles transport failures with proper error propagation', async () => {
      // Test both transports failing
      mockRdapHttpTransport.mockRejectedValue(new Error('RDAP Network error'));
      mockWhoisQuery.mockRejectedValue(new WhoisError('timeout', 'WHOIS timeout', { server: 'whois.example.com', attempt: 1 }));

      await expect(lookupDomain('failed.example')).rejects.toThrow();
    });

    it('handles IP address lookups with encoding support', async () => {
      // Mock RDAP failure for IP (since IP RDAP is not yet implemented)
      mockRdapHttpTransport.mockRejectedValue(
        new WhoisError('rdap_not_found', 'IP RDAP not implemented', { server: 'rdap', attempt: 1 })
      );
      
      const whoisBuffer = loadEncodingFixture('utf8-sample.txt');
      mockWhoisQuery.mockResolvedValue({
        buffer: whoisBuffer,
        host: 'whois.arin.net',
        port: 43,
        meta: { elapsedMs: 200 }
      });

      const result = await lookupIp('8.8.8.8', { transport: 'whois' });

      expect(result.type).toBe('ip');
      expect(result.source).toBe('whois');
      expect(result.text).toBeDefined();
      expect(result.encoding).toBeDefined();
      expect(result.buffer).toBeInstanceOf(Buffer);
    });
  });
});