/**
 * Integration tests to verify transport compatibility with new retry utility
 */

import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

import { rdapHttpTransport } from '../src/transports/rdapHttp.js';
import { whoisTcp } from '../src/transports/whoisTcp.js';
import { WhoisError } from '../src/errors.js';
import { setFetchMock, mockFetchMap } from './mocks/rdap.js';
import { setNetScript, installNetAutoMock } from './mocks/net.js';

// Install network mocking (following the pattern from existing tests)
beforeAll(() => {
  installNetAutoMock();
});

describe('Transport Integration with New Retry', () => {

  describe('RDAP HTTP Transport Retry Compatibility', () => {
    it('should handle successful response without retries', async () => {
      // Use the project's mock system
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' },
          body: JSON.stringify({ objectClassName: 'domain', ldhName: 'example.com' }),
        },
      });

      const result = await rdapHttpTransport('example.com', {
        baseUrl: 'https://rdap.org',
        timeoutMs: 5000,
      });

      expect(result.status).toBe(200);
      expect(result.url).toBe('https://rdap.org/domain/example.com');
    });

    it('should work with fetch mock for 404 responses (no retry)', async () => {
      mockFetchMap({
        'https://rdap.org/domain/nonexistent.com': {
          status: 404,
          headers: { 'content-type': 'application/rdap+json' },
          body: JSON.stringify({ errorCode: 404 }),
        },
      });

      await expect(
        rdapHttpTransport('nonexistent.com', {
          baseUrl: 'https://rdap.org',
          retries: 3,
        })
      ).rejects.toThrow(WhoisError);
    });

    it('should handle retryable HTTP status with proper mock', async () => {
      let callCount = 0;
      setFetchMock(async (url: string) => {
        callCount++;
        if (callCount === 1) {
          // First call: 503 Service Unavailable
          return new Response(JSON.stringify({ error: 'Service Unavailable' }), {
            status: 503,
            headers: {
              'content-type': 'application/rdap+json',
              'retry-after': '1',
            },
          });
        } else {
          // Second call: Success
          return new Response(JSON.stringify({ objectClassName: 'domain', ldhName: 'example.com' }), {
            status: 200,
            headers: { 'content-type': 'application/rdap+json' },
          });
        }
      });

      const result = await rdapHttpTransport('example.com', {
        baseUrl: 'https://rdap.org',
        retries: 2,
        timeoutMs: 5000,
      });

      expect(result.status).toBe(200);
      expect(callCount).toBe(2); // Should have retried once
    });

    it('should respect AbortSignal and not retry on abort', async () => {
      const controller = new AbortController();
      
      // Immediately abort
      controller.abort();

      await expect(
        rdapHttpTransport('example.com', {
          baseUrl: 'https://rdap.org',
          retries: 3,
          signal: controller.signal,
        })
      ).rejects.toThrow();
    });
  });

  describe('WHOIS TCP Transport Retry Compatibility', () => {
    it('should handle successful TCP response with mocked socket', async () => {
      // Mock a successful WHOIS response
      setNetScript({
        'whois.example.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nRegistrar: Example Registrar\r\n',
        },
      });

      const result = await whoisTcp('whois.example.com', 'example.com', {
        retries: 2,
        connectTimeoutMs: 1000,
        responseTimeoutMs: 2000,
      });

      expect(result.buffer.toString('utf8')).toContain('EXAMPLE.COM');
      expect(result.remote.host).toBe('whois.example.com');
      expect(result.remote.port).toBe(43);
    });

    it('should handle connection errors and respect retry settings', async () => {
      // Mock a connection error
      setNetScript({
        'nonexistent.test:43': {
          error: Object.assign(new Error('Connection refused'), { code: 'ECONNREFUSED' }),
        },
      });

      await expect(
        whoisTcp('nonexistent.test', 'example.com', {
          retries: 2,
          connectTimeoutMs: 500,
          responseTimeoutMs: 1000,
        })
      ).rejects.toThrow();
    });

    it('should work with existing WHOIS TCP option patterns', async () => {
      // This just ensures the option structure is compatible
      const options = {
        port: 43,
        connectTimeoutMs: 2500,
        responseTimeoutMs: 10000,
        retries: 2,
        backoffMs: 250,
        maxBytes: 1024 * 1024,
        queryTerminator: '\r\n',
      };

      // Mock a simple response
      setNetScript({
        'test-server.com:43': {
          response: 'Test Response\r\n',
        },
      });

      const result = await whoisTcp('test-server.com', 'test.com', options);
      expect(result.buffer.toString('utf8')).toBe('Test Response\r\n');
    });
  });

  describe('Backward Compatibility with Legacy retryWithJitter', () => {
    it('should maintain compatibility with existing RDAP transport usage', async () => {
      mockFetchMap({
        'https://custom-rdap.example/domain/test.com': {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' },
          body: JSON.stringify({ objectClassName: 'domain', ldhName: 'test.com' }),
        },
      });

      // Use options similar to what's already used in the transports
      const result = await rdapHttpTransport('test.com', {
        url: 'https://custom-rdap.example/domain/test.com',
        timeoutMs: 10000,
        retries: 3,
        headers: { 'X-Custom': 'test' },
      });

      expect(result.status).toBe(200);
      expect(result.url).toBe('https://custom-rdap.example/domain/test.com');
    });

    it('should maintain compatibility with existing TCP transport error patterns', async () => {
      // Mock network errors that should be retryable
      setNetScript({
        'error-server.com:43': {
          error: Object.assign(new Error('Connection reset'), { code: 'ECONNRESET' }),
        },
      });

      // Should throw after retries are exhausted
      await expect(
        whoisTcp('error-server.com', 'example.com', {
          retries: 2,
          connectTimeoutMs: 500,
          responseTimeoutMs: 1000,
        })
      ).rejects.toThrow();
    });
  });
});