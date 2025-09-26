import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Buffer } from 'buffer';

import { rdapHttpTransport } from '../../src/transports/rdapHttp.js';
import { WhoisError } from '../../src/errors.js';

// Mock global fetch
const originalFetch = globalThis.fetch;

describe('rdapHttpTransport encoding integration', () => {
  beforeEach(() => {
    // Reset fetch mock before each test
    vi.clearAllMocks();
  });

  afterEach(() => {
    // Restore original fetch
    globalThis.fetch = originalFetch;
  });

  describe('Buffer payload handling', () => {
    it('returns raw Buffer with UTF-8 content', async () => {
      const mockJsonResponse = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'example.com',
        status: ['active']
      });
      const responseBuffer = Buffer.from(mockJsonResponse, 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset=utf-8'],
          ['content-length', String(responseBuffer.length)]
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.buffer).toBeInstanceOf(Buffer);
      expect(result.buffer.equals(responseBuffer)).toBe(true);
      expect(result.status).toBe(200);
      expect(result.contentType).toBe('application/rdap+json; charset=utf-8');
      expect(result.charsetFromHeader).toBe('utf-8');
    });

    it('handles misreported charset headers correctly', async () => {
      // Create UTF-8 JSON with non-ASCII characters
      const mockJsonResponse = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'café-example.com',
        entities: [{
          vcardArray: [
            'vcard',
            [
              ['fn', {}, 'text', 'François García']
            ]
          ]
        }]
      });
      const responseBuffer = Buffer.from(mockJsonResponse, 'utf8');

      // Mock server returns UTF-8 content but claims it's ISO-8859-1
      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/café-example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset=iso-8859-1'], // Wrong charset!
          ['content-length', String(responseBuffer.length)]
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('café-example.com');

      expect(result.buffer).toBeInstanceOf(Buffer);
      expect(result.buffer.equals(responseBuffer)).toBe(true);
      expect(result.charsetFromHeader).toBe('iso-8859-1'); // Header value preserved
      expect(result.contentType).toBe('application/rdap+json; charset=iso-8859-1');
      
      // The buffer should contain the actual UTF-8 bytes regardless of header
      const actualText = result.buffer.toString('utf8');
      expect(actualText).toContain('café-example.com');
      expect(actualText).toContain('François García');
    });

    it('handles responses without charset headers', async () => {
      const mockJsonResponse = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'example.com'
      });
      const responseBuffer = Buffer.from(mockJsonResponse, 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json'] // No charset parameter
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.charsetFromHeader).toBeNull();
      expect(result.contentType).toBe('application/rdap+json');
      expect(result.buffer.equals(responseBuffer)).toBe(true);
    });

    it('handles gzipped responses correctly', async () => {
      const mockJsonResponse = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'example.com'
      });
      // Simulate already decompressed content (fetch API handles gzip automatically)
      const responseBuffer = Buffer.from(mockJsonResponse, 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset=utf-8'],
          ['content-encoding', 'gzip'], // This header remains but content is decompressed
          ['content-length', String(responseBuffer.length)]
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.buffer.equals(responseBuffer)).toBe(true);
      expect(result.headers['content-encoding']).toBe('gzip');
      expect(result.charsetFromHeader).toBe('utf-8');
    });
  });

  describe('Header normalization', () => {
    it('normalizes header keys to lowercase', async () => {
      const responseBuffer = Buffer.from('{"test": "data"}', 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['Content-Type', 'application/rdap+json; charset=UTF-8'],
          ['Cache-Control', 'max-age=3600'],
          ['X-Custom-Header', 'test-value']
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.headers['content-type']).toBe('application/rdap+json; charset=UTF-8');
      expect(result.headers['cache-control']).toBe('max-age=3600');
      expect(result.headers['x-custom-header']).toBe('test-value');
      expect(result.charsetFromHeader).toBe('UTF-8'); // Case preserved in parsed value
    });

    it('joins multiple header values with commas', async () => {
      const responseBuffer = Buffer.from('{"test": "data"}', 'utf8');

      const mockHeaders = new Map();
      // Simulate headers with multiple values (some servers send duplicate headers)
      const headersIterator = [
        ['vary', 'Accept'],
        ['vary', 'Accept-Encoding'],
        ['cache-control', 'public'],
        ['cache-control', 'max-age=3600']
      ];

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: {
          forEach: (callback) => {
            headersIterator.forEach(([key, value]) => callback(value, key));
          }
        },
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.headers['vary']).toBe('Accept, Accept-Encoding');
      expect(result.headers['cache-control']).toBe('public, max-age=3600');
    });
  });

  describe('Error handling', () => {
    it('handles fetch failures gracefully', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(rdapHttpTransport('example.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttpTransport('example.com')).rejects.toHaveProperty('code', 'transport_failure');
    });

    it('handles arrayBuffer reading failures', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([['content-type', 'application/rdap+json']]),
        arrayBuffer: () => Promise.reject(new Error('Buffer read error'))
      });

      await expect(rdapHttpTransport('example.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttpTransport('example.com')).rejects.toThrow('Failed to read RDAP response body');
    });

    it('handles 404 responses correctly', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 404,
        url: 'https://rdap.org/domain/nonexistent.com',
        headers: new Map([['content-type', 'application/rdap+json']]),
        arrayBuffer: () => Promise.resolve(Buffer.from('{"errorCode": 404}').buffer)
      });

      await expect(rdapHttpTransport('nonexistent.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttpTransport('nonexistent.com')).rejects.toHaveProperty('code', 'rdap_not_found');
    });
  });

  describe('Metadata extraction', () => {
    it('provides comprehensive metadata', async () => {
      const responseBuffer = Buffer.from('{"test": "data"}', 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset=utf-8'],
          ['server', 'nginx/1.18.0'],
          ['date', new Date().toUTCString()]
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.status).toBe(200);
      expect(result.url).toBe('https://rdap.org/domain/example.com');
      expect(result.redirects).toEqual([]);
      expect(result.contentType).toBe('application/rdap+json; charset=utf-8');
      expect(result.charsetFromHeader).toBe('utf-8');
      expect(result.headers).toHaveProperty('server', 'nginx/1.18.0');
      expect(result.headers).toHaveProperty('date');
      expect(result.timing).toHaveProperty('totalMs');
      expect(result.timing!.totalMs).toBeGreaterThanOrEqual(0);
    });

    it('handles complex Content-Type headers', async () => {
      const responseBuffer = Buffer.from('{"test": "data"}', 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset="utf-8"; boundary=something']
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.charsetFromHeader).toBe('utf-8'); // Quotes should be stripped
      expect(result.contentType).toBe('application/rdap+json; charset="utf-8"; boundary=something');
    });
  });

  describe('Real-world encoding scenarios', () => {
    it('handles Windows-1252 content with misreported UTF-8 header', async () => {
      // Create Windows-1252 encoded content with smart quotes
      const textWithSmartQuotes = 'Domain: "example.com" — Status: active';
      const windows1252Buffer = Buffer.from(textWithSmartQuotes, 'latin1'); // Approximate Windows-1252

      const mockResponse = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'example.com',
        remarks: [{ description: [textWithSmartQuotes] }]
      });
      const responseBuffer = Buffer.from(mockResponse, 'latin1');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['content-type', 'application/rdap+json; charset=utf-8'] // Wrong header
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.charsetFromHeader).toBe('utf-8'); // Header preserved
      expect(result.buffer.equals(responseBuffer)).toBe(true);
      // The decoding layer will handle the charset mismatch
    });

    it('handles responses with no Content-Type header at all', async () => {
      const responseBuffer = Buffer.from('{"test": "data"}', 'utf8');

      globalThis.fetch = vi.fn().mockResolvedValue({
        status: 200,
        url: 'https://rdap.org/domain/example.com',
        headers: new Map([
          ['server', 'nginx/1.18.0']
        ]),
        arrayBuffer: () => Promise.resolve(responseBuffer.buffer.slice(
          responseBuffer.byteOffset,
          responseBuffer.byteOffset + responseBuffer.byteLength
        ))
      });

      const result = await rdapHttpTransport('example.com');

      expect(result.contentType).toBeUndefined();
      expect(result.charsetFromHeader).toBeNull();
      expect(result.buffer.equals(responseBuffer)).toBe(true);
    });
  });
});