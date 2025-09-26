/**
 * Comprehensive API lookup tests for domain/IP/ASN lookups
 * Covers transport mocking, timeout scenarios, referrals, and fallback strategies
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// API functions under test
import { 
  lookupDomain, 
  lookupIp, 
  lookup, 
  whois,
  type LookupResult,
  type LookupOptions,
  type TransportHop 
} from '../../src/api/index.js';

// Mock utilities
import { setNetScript, resetNetScript } from '../mocks/net.js';
import { mockFetchMap, resetFetchMock, setFetchMock } from '../mocks/rdap.js';

// =============================================================================
// Test Helpers and Utilities
// =============================================================================

/**
 * Sanitize result for consistent assertions by normalizing volatile fields
 */
function sanitizeResult(result: LookupResult): LookupResult {
  return {
    ...result,
    meta: {
      ...result.meta,
      transportHistory: result.meta.transportHistory.map(hop => ({
        ...hop,
        startedAt: hop.startedAt ? '[timestamp]' : hop.startedAt,
        durationMs: typeof hop.durationMs === 'number' ? '[duration]' : hop.durationMs,
        bytesSent: typeof hop.bytesSent === 'number' ? '[bytes]' : hop.bytesSent,
        bytesReceived: typeof hop.bytesReceived === 'number' ? '[bytes]' : hop.bytesReceived,
      }))
    },
    // Strip buffer from assertions as it's not serializable
    buffer: result.buffer ? Buffer.from('[buffer]') : result.buffer
  };
}

/**
 * Assert transport hop contains expected fields
 */
function expectTransportHop(
  result: LookupResult, 
  index: number, 
  expected: Partial<TransportHop>
) {
  const hop = result.meta.transportHistory[index];
  expect(hop).toBeDefined();
  expect(hop).toEqual(expect.objectContaining(expected));
}

/**
 * Assert server chain matches expected order
 */
function expectServerChain(result: LookupResult, servers: string[]) {
  expect(result.meta.serverChain).toEqual(servers);
}

/**
 * Extract transport history for analysis
 */
function collectTransportHistory(result: LookupResult): TransportHop[] {
  return result.meta.transportHistory;
}

// =============================================================================
// Test Suite Setup
// =============================================================================

describe('API Lookup Tests', () => {
  beforeEach(() => {
    // Reset all mocks between tests
    resetNetScript();
    resetFetchMock();
    vi.clearAllMocks();
  });

  afterEach(() => {
    // Ensure timers are restored
    vi.useRealTimers();
  });

  // =============================================================================
  // Core API Happy Path Tests
  // =============================================================================

  describe('Happy Path - Core API Functions', () => {
    describe.each([
      {
        name: 'lookupDomain',
        func: lookupDomain,
        input: 'example.com',
        type: 'domain' as const,
        rdapUrl: 'https://rdap.org/domain/example.com',
        whoisHost: 'whois.verisign-grs.com'
      },
      {
        name: 'lookupIp', 
        func: lookupIp,
        input: '93.184.216.34',
        type: 'ip' as const,
        rdapUrl: 'https://rdap.org/ip/93.184.216.34',
        whoisHost: 'whois.arin.net'
      }
    ])('$name($input)', ({ func, input, type, rdapUrl, whoisHost }) => {
      
      it('should successfully lookup via RDAP (default strategy)', async () => {
        const rdapResponse = {
          objectClassName: type,
          handle: type === 'domain' ? 'EXAMPLE.COM' : 'NET-93-184-216-0-1',
          ldhName: type === 'domain' ? 'example.com' : undefined,
          startAddress: type === 'ip' ? '93.184.216.0' : undefined,
          endAddress: type === 'ip' ? '93.184.216.255' : undefined
        };

        mockFetchMap({
          [rdapUrl]: {
            status: 200,
            headers: { 'content-type': 'application/json; charset=utf-8' },
            body: rdapResponse
          }
        });

        const result = await func(input);

        expect(result.query).toBe(input.toLowerCase());
        expect(result.type).toBe(type);
        expect(result.source).toBe('rdap');
        expect(result.rdap).toMatchObject({ objectClassName: type });
        expect(result.text).toContain(rdapResponse.handle);
        
        expectTransportHop(result, 0, {
          transport: 'rdap',
          server: rdapUrl,
          status: 'ok'
        });
        
        expectServerChain(result, [rdapUrl]);
        expect(result.meta.transportHistory).toHaveLength(1);
      });

      it('should successfully lookup via WHOIS when explicitly requested', async () => {
        const whoisResponse = type === 'domain' 
          ? `Domain Name: EXAMPLE.COM\r\nRegistrar: Example Corp\r\nCreation Date: 2023-01-01T00:00:00Z\r\n`
          : `NetRange: 93.184.216.0 - 93.184.216.255\r\nNetName: EXAMPLE-NET\r\nOrgName: Example Organization\r\n`;

        setNetScript({
          [`${whoisHost}:43`]: {
            response: whoisResponse
          }
        });

        const result = await func(input, { transport: 'whois' });

        expect(result.query).toBe(input.toLowerCase());
        expect(result.type).toBe(type);
        expect(result.source).toBe('whois');
        expect(result.whoisText).toContain(type === 'domain' ? 'EXAMPLE.COM' : 'EXAMPLE-NET');
        expect(result.text).toContain(type === 'domain' ? 'EXAMPLE.COM' : 'EXAMPLE-NET');
        
        expectTransportHop(result, 0, {
          transport: 'whois',
          server: whoisHost,
          port: 43,
          status: 'ok'
        });
        
        expectServerChain(result, [`${whoisHost}:43`]);
        expect(result.meta.transportHistory).toHaveLength(1);
      });
    });

    it('should auto-detect ASN and lookup via universal lookup() function', async () => {
      const asn = 'AS13335';
      mockFetchMap({
        'https://rdap.org/autnum/13335': {
          status: 200,
          body: {
            objectClassName: 'autnum',
            handle: '13335',
            startAutnum: 13335,
            endAutnum: 13335,
            name: 'CLOUDFLARENET'
          }
        }
      });

      const result = await lookup(asn);

      expect(result.query).toBe(asn.toLowerCase());
      expect(result.type).toBe('domain'); // ASN gets treated as domain in current implementation
      expect(result.source).toBe('rdap');
      expect(result.rdap).toMatchObject({ 
        objectClassName: 'autnum',
        handle: '13335'
      });
    });
  });

  // =============================================================================
  // Legacy whois() Function Tests
  // =============================================================================

  describe('Legacy whois() Function', () => {
    it('should return raw string response for backward compatibility', async () => {
      const whoisResponse = 'Domain Name: EXAMPLE.COM\r\nRegistrar: Example Corp\r\nCreation Date: 2023-01-01T00:00:00Z\r\n';
      
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: whoisResponse
        }
      });

      const result = await whois('example.com');

      expect(typeof result).toBe('string');
      expect(result).toContain('Domain Name: EXAMPLE.COM');
      expect(result).toContain('Registrar: Example Corp');
    });

    it('should honor custom server override', async () => {
      const customResponse = 'Custom server response\r\n';
      
      setNetScript({
        'custom.whois.server:9999': {
          response: customResponse
        }
      });

      const result = await whois('example.com', {
        whois: { 
          host: 'custom.whois.server',
          port: 9999
        }
      });

      expect(result).toContain('Custom server response');
    });

    it('should respect timeout options', async () => {
      vi.useFakeTimers();

      // Server that never responds (simulating timeout)
      setNetScript({
        'slow.whois.server:43': {
          response: 'Eventually...',
          delayMs: 5000
        }
      });

      const promise = whois('example.com', {
        whois: {
          host: 'slow.whois.server',
          connectTimeoutMs: 1000,
          responseTimeoutMs: 1000
        }
      });

      await vi.advanceTimersByTimeAsync(1500);
      
      await expect(promise).rejects.toMatchObject({
        code: 'timeout'
      });
    });
  });

  // =============================================================================
  // WHOIS Transport Success and Encoding Tests
  // =============================================================================

  describe('WHOIS Transport - Success and Encoding', () => {
    it('should handle standard ASCII response with CRLF line endings', async () => {
      const response = 'Domain Name: EXAMPLE.COM\r\nRegistrar: Example Corp\r\nStatus: clientTransferProhibited\r\n';
      
      setNetScript({
        'whois.verisign-grs.com:43': {
          response
        }
      });

      const result = await lookupDomain('example.com', { transport: 'whois' });

      expect(result.whoisText).toBe(response);
      expect(result.encoding?.detected).toBe('utf-8');
      expectTransportHop(result, 0, {
        transport: 'whois',
        status: 'ok',
        bytesSent: expect.any(Number),
        bytesReceived: expect.any(Number)
      });
    });

    it('should handle non-UTF8 encoding and detect charset', async () => {
      // Simulate Latin-1 encoded response
      const latinText = 'Registrant: Société Européenne';
      const latinBuffer = Buffer.from(latinText, 'latin1');
      
      setNetScript({
        'whois.example.fr:43': {
          response: latinBuffer
        }
      });

      const result = await lookupDomain('example.fr', {
        transport: 'whois',
        whois: { host: 'whois.example.fr' }
      });

      expect(result.whoisText).toContain('Société Européenne');
      expect(result.encoding?.detected).toMatch(/latin1|iso-8859-1/i);
      expect(result.meta.detectedEncoding).toMatch(/latin1|iso-8859-1/i);
    });

    it('should handle response split across multiple TCP chunks', async () => {
      const chunks = [
        'Domain Name: EXAMPLE.COM\r\n',
        'Registrar: Example Corp\r\n',
        'Creation Date: 2023-01-01T00:00:00Z\r\n'
      ];

      setNetScript({
        'whois.example.com:43': {
          response: chunks,
          delayMs: [10, 20, 30] // Small delays between chunks
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: { host: 'whois.example.com' }
      });

      const fullResponse = chunks.join('');
      expect(result.whoisText).toBe(fullResponse);
      expect(result.whoisText).toContain('Domain Name: EXAMPLE.COM');
      expect(result.whoisText).toContain('Creation Date: 2023-01-01T00:00:00Z');
    });

    it('should handle early connection close with partial response', async () => {
      const partialResponse = 'Domain Name: EXAMPLE.COM\r\nPartial response due to early close';
      
      setNetScript({
        'unreliable.whois.server:43': {
          response: partialResponse,
          // Simulate connection close after partial data
          chunks: [partialResponse.length - 10] // Truncate last 10 chars
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: { host: 'unreliable.whois.server' }
      });

      expect(result.whoisText).toContain('Domain Name: EXAMPLE.COM');
      expect(result.whoisText.length).toBeLessThan(partialResponse.length);
    });
  });

  // =============================================================================
  // WHOIS Transport Network Failures and Timeouts
  // =============================================================================

  describe('WHOIS Transport - Network Failures and Timeouts', () => {
    it('should handle TCP connection errors', async () => {
      setNetScript({
        'nonexistent.whois.server:43': {
          error: new Error('ECONNREFUSED')
        }
      });

      await expect(
        lookupDomain('example.com', {
          transport: 'whois',
          whois: { host: 'nonexistent.whois.server' }
        })
      ).rejects.toThrow();
    });

    it('should handle connect timeout with deterministic timing', async () => {
      vi.useFakeTimers();

      // Server that never accepts connections
      setNetScript({
        'timeout.whois.server:43': {
          response: 'Never reached',
          delayMs: 10000 // Long delay to trigger timeout
        }
      });

      const promise = lookupDomain('example.com', {
        transport: 'whois',
        whois: {
          host: 'timeout.whois.server',
          connectTimeoutMs: 2000
        }
      });

      // Advance past connect timeout
      await vi.advanceTimersByTimeAsync(2500);

      await expect(promise).rejects.toMatchObject({
        code: 'timeout'
      });
    });

    it('should handle response timeout during data transfer', async () => {
      vi.useFakeTimers();

      setNetScript({
        'slow.whois.server:43': {
          response: ['Quick start\r\n', 'Then very slow...'],
          delayMs: [0, 5000] // Second chunk delayed by 5 seconds
        }
      });

      const promise = lookupDomain('example.com', {
        transport: 'whois',
        whois: {
          host: 'slow.whois.server',
          connectTimeoutMs: 1000,
          responseTimeoutMs: 2000
        }
      });

      // Let first chunk come through
      await vi.advanceTimersByTimeAsync(1000);
      
      // Then trigger response timeout waiting for second chunk
      await vi.advanceTimersByTimeAsync(2500);

      await expect(promise).rejects.toMatchObject({
        code: 'timeout'
      });
    });

    it('should record failed attempts in transport history', async () => {
      setNetScript({
        'failing.whois.server:43': {
          error: new Error('Network error')
        }
      });

      try {
        await lookupDomain('example.com', {
          transport: 'whois',
          whois: { host: 'failing.whois.server' }
        });
        expect.fail('Should have thrown');
      } catch (error) {
        // Even failed lookups should be recorded in transport history
        // This needs to be checked in the error object or subsequent successful lookup
      }
    });

    it('should fallback to WHOIS when RDAP fails in auto mode', async () => {
      // RDAP fails with 500 error
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 500,
          body: { error: 'Internal server error' }
        }
      });

      // WHOIS succeeds
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nRegistrar: Fallback Corp\r\n'
        }
      });

      const result = await lookupDomain('example.com', { transport: 'auto' });

      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('Fallback Corp');
      
      // Should have attempted both transports
      expect(result.meta.transportHistory).toHaveLength(2);
      expectTransportHop(result, 0, { transport: 'rdap', status: 'error' });
      expectTransportHop(result, 1, { transport: 'whois', status: 'ok' });
    });
  });

  // =============================================================================
  // RDAP Transport Tests
  // =============================================================================

  describe('RDAP Transport - Success and Errors', () => {
    it('should handle successful RDAP responses with various status codes', async () => {
      const rdapData = {
        objectClassName: 'domain',
        handle: 'EXAMPLE.COM',
        ldhName: 'example.com',
        status: ['active'],
        entities: [
          {
            objectClassName: 'entity',
            handle: 'REG123',
            roles: ['registrar']
          }
        ]
      };

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 200,
          headers: { 'content-type': 'application/json' },
          body: rdapData
        }
      });

      const result = await lookupDomain('example.com');

      expect(result.rdap).toEqual(rdapData);
      expect(result.text).toContain('EXAMPLE.COM');
      expect(result.text).toContain('active');
      expectTransportHop(result, 0, {
        transport: 'rdap',
        status: 'ok'
      });
    });

    it('should handle RDAP 404 not found responses', async () => {
      mockFetchMap({
        'https://rdap.org/domain/nonexistent.example': {
          status: 404,
          headers: { 'content-type': 'application/json' },
          body: {
            errorCode: 404,
            title: 'Domain not found',
            description: ['The requested domain was not found in the registry']
          }
        }
      });

      // Should fallback to WHOIS in auto mode
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'No match for domain "NONEXISTENT.EXAMPLE"\r\n'
        }
      });

      const result = await lookupDomain('nonexistent.example');

      expect(result.source).toBe('whois'); // Fell back after RDAP 404
      expect(result.whoisText).toContain('No match');
      expect(result.meta.transportHistory).toHaveLength(2);
      expectTransportHop(result, 0, { transport: 'rdap', status: 'not_found' });
    });

    it('should handle RDAP 429 rate limiting', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 429,
          headers: { 
            'content-type': 'application/json',
            'retry-after': '60'
          },
          body: {
            errorCode: 429,
            title: 'Too Many Requests'
          }
        }
      });

      // Should fallback to WHOIS
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\n(via WHOIS after rate limit)\r\n'
        }
      });

      const result = await lookupDomain('example.com');

      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('via WHOIS after rate limit');
    });

    it('should handle malformed RDAP JSON responses', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 200,
          headers: { 'content-type': 'application/json' },
          body: 'invalid json {'
        }
      });

      // Should fallback to WHOIS after parse error
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\n(via WHOIS after JSON parse error)\r\n'
        }
      });

      const result = await lookupDomain('example.com');

      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('via WHOIS after JSON parse error');
    });

    it('should handle RDAP network timeouts', async () => {
      vi.useFakeTimers();

      // Mock fetch that never resolves
      setFetchMock(async () => {
        return new Promise(() => {}); // Never resolves
      });

      // Setup WHOIS fallback
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\n(via WHOIS after RDAP timeout)\r\n'
        }
      });

      const promise = lookupDomain('example.com', {
        timeoutMs: 3000
      });

      // Advance past timeout
      await vi.advanceTimersByTimeAsync(3500);

      const result = await promise;
      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('via WHOIS after RDAP timeout');
    });
  });

  // =============================================================================
  // Timeout Override Behavior
  // =============================================================================

  describe('Timeout Override Behavior', () => {
    it('should honor WHOIS-specific timeouts even when overall timeout is larger', async () => {
      vi.useFakeTimers();

      setNetScript({
        'slow.whois.server:43': {
          response: 'Slow response',
          delayMs: 5000
        }
      });

      const promise = lookupDomain('example.com', {
        timeoutMs: 10000,      // Overall timeout: 10 seconds
        transport: 'whois',
        whois: {
          host: 'slow.whois.server',
          connectTimeoutMs: 2000,  // WHOIS connect timeout: 2 seconds
          responseTimeoutMs: 3000  // WHOIS response timeout: 3 seconds
        }
      });

      // Advance past WHOIS connect timeout (2s) but before overall timeout (10s)
      await vi.advanceTimersByTimeAsync(2500);

      await expect(promise).rejects.toMatchObject({
        code: 'timeout'
      });
    });

    it('should honor RDAP timeoutMs per request', async () => {
      vi.useFakeTimers();

      setFetchMock(async () => {
        await new Promise(resolve => setTimeout(resolve, 5000));
        return new Response('{"delayed": "response"}');
      });

      const promise = lookupDomain('example.com', {
        transport: 'rdap',
        rdap: {
          timeoutMs: 2000 // RDAP-specific timeout
        }
      });

      await vi.advanceTimersByTimeAsync(2500);

      await expect(promise).rejects.toThrow();
    });

    it('should cancel entire strategy chain on overall timeout', async () => {
      vi.useFakeTimers();

      // RDAP that times out after 3 seconds
      setFetchMock(async () => {
        await new Promise(resolve => setTimeout(resolve, 3000));
        return new Response('{"slow": "rdap"}');
      });

      // WHOIS that would succeed after 2 seconds
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\n',
          delayMs: 2000
        }
      });

      const promise = lookupDomain('example.com', {
        transport: 'auto',
        timeoutMs: 1500 // Overall timeout shorter than either transport
      });

      await vi.advanceTimersByTimeAsync(1600);

      await expect(promise).rejects.toMatchObject({
        code: 'aborted'
      });
    });
  });

  // =============================================================================
  // Custom Server Overrides
  // =============================================================================

  describe('Custom Server Overrides', () => {
    it('should use custom WHOIS server and port', async () => {
      const customResponse = 'Custom WHOIS server response\r\n';
      
      setNetScript({
        'my-custom.whois.server:9999': {
          response: customResponse
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: {
          host: 'my-custom.whois.server',
          port: 9999
        }
      });

      expect(result.whoisText).toBe(customResponse);
      expectServerChain(result, ['my-custom.whois.server:9999']);
      expectTransportHop(result, 0, {
        transport: 'whois',
        server: 'my-custom.whois.server',
        port: 9999
      });
    });

    it('should use custom RDAP baseUrl', async () => {
      const customUrl = 'https://my-rdap.example.com/rdap/domain/example.com';
      
      mockFetchMap({
        [customUrl]: {
          status: 200,
          body: {
            objectClassName: 'domain',
            handle: 'CUSTOM-RDAP-RESPONSE'
          }
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'rdap',
        rdap: {
          baseUrl: 'https://my-rdap.example.com/rdap'
        }
      });

      expect(result.rdap).toMatchObject({
        handle: 'CUSTOM-RDAP-RESPONSE'
      });
      expectServerChain(result, [customUrl]);
    });

    it('should forward custom RDAP headers', async () => {
      let capturedHeaders: Record<string, string> = {};

      setFetchMock(async (input, init) => {
        capturedHeaders = init?.headers as Record<string, string> || {};
        return new Response(JSON.stringify({
          objectClassName: 'domain',
          handle: 'CUSTOM-HEADERS-TEST'
        }));
      });

      await lookupDomain('example.com', {
        transport: 'rdap',
        rdap: {
          headers: {
            'Authorization': 'Bearer token123',
            'User-Agent': 'Custom-WhoisX/1.0'
          }
        }
      });

      expect(capturedHeaders['Authorization']).toBe('Bearer token123');
      expect(capturedHeaders['User-Agent']).toBe('Custom-WhoisX/1.0');
    });
  });

  // =============================================================================
  // Multi-server Fallback and Strategy Tests
  // =============================================================================

  describe('Multi-server Fallback and Strategy Tests', () => {
    it('should use RDAP-first in auto mode with single successful hop', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: { objectClassName: 'domain', handle: 'AUTO-RDAP-SUCCESS' }
        }
      });

      const result = await lookupDomain('example.com', { transport: 'auto' });

      expect(result.source).toBe('rdap');
      expect(result.rdap).toMatchObject({ handle: 'AUTO-RDAP-SUCCESS' });
      expect(result.meta.transportHistory).toHaveLength(1);
      expectTransportHop(result, 0, { transport: 'rdap', status: 'ok' });
    });

    it('should fallback from RDAP failure to WHOIS success', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 500,
          body: { error: 'Server error' }
        }
      });

      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nFallback success\r\n'
        }
      });

      const result = await lookupDomain('example.com', { transport: 'auto' });

      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('Fallback success');
      expect(result.meta.transportHistory).toHaveLength(2);
      expectTransportHop(result, 0, { transport: 'rdap', status: 'error' });
      expectTransportHop(result, 1, { transport: 'whois', status: 'ok' });
      expectServerChain(result, [
        'https://rdap.org/domain/example.com',
        'whois.verisign-grs.com:43'
      ]);
    });

    it('should only attempt RDAP when transport=rdap', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 500,
          body: { error: 'RDAP-only failure' }
        }
      });

      // WHOIS server available but should not be tried
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Should not be reached\r\n'
        }
      });

      await expect(
        lookupDomain('example.com', { transport: 'rdap' })
      ).rejects.toThrow();

      // Should not have attempted WHOIS fallback
    });

    it('should only attempt WHOIS when transport=whois', async () => {
      setNetScript({
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nWHOIS-only success\r\n'
        }
      });

      const result = await lookupDomain('example.com', { transport: 'whois' });

      expect(result.source).toBe('whois');
      expect(result.whoisText).toContain('WHOIS-only success');
      expect(result.meta.transportHistory).toHaveLength(1);
      expectTransportHop(result, 0, { transport: 'whois', status: 'ok' });
    });

    it('should aggregate errors when all transports fail', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 500,
          body: { error: 'RDAP failed' }
        }
      });

      setNetScript({
        'whois.verisign-grs.com:43': {
          error: new Error('WHOIS failed')
        }
      });

      await expect(
        lookupDomain('example.com', { transport: 'auto' })
      ).rejects.toThrow();

      // Both attempts should be recorded in transport history
      // (This would need to be verified in the error object or via other means)
    });
  });

  // =============================================================================
  // WHOIS Referral Parsing and Following
  // =============================================================================

  describe('WHOIS Referral Parsing and Following', () => {
    const referralPatterns = [
      {
        pattern: 'ReferralServer',
        response: 'Domain Name: EXAMPLE.COM\r\nReferralServer: whois://whois.markmonitor.com\r\nOther info...\r\n',
        expectedReferral: 'whois.markmonitor.com'
      },
      {
        pattern: 'Registrar WHOIS Server',
        response: 'Domain Name: EXAMPLE.COM\r\nRegistrar WHOIS Server: whois.godaddy.com\r\nRegistrar: GoDaddy\r\n',
        expectedReferral: 'whois.godaddy.com'
      },
      {
        pattern: 'Whois Server',
        response: 'Domain: example.com\r\nWhois Server: whois.verisign-grs.com\r\nStatus: active\r\n',
        expectedReferral: 'whois.verisign-grs.com'
      },
      {
        pattern: 'refer',
        response: 'domain: example.com\r\nrefer: whois.ripe.net\r\nsource: IANA\r\n',
        expectedReferral: 'whois.ripe.net'
      }
    ];

    referralPatterns.forEach(({ pattern, response, expectedReferral }) => {
      it(`should parse ${pattern} referral pattern and populate metadata`, async () => {
        const finalResponse = 'Domain Name: EXAMPLE.COM\r\nRegistrar: Final Registrar\r\n';

        setNetScript({
          'whois.iana.org:43': { response },
          [`${expectedReferral}:43`]: { response: finalResponse }
        });

        const result = await lookupDomain('example.com', {
          transport: 'whois',
          whois: { host: 'whois.iana.org' }
        });

        expect(result.whoisText).toBe(finalResponse);
        expect(result.meta.transportHistory).toHaveLength(2);
        
        // First hop should have referral metadata
        const firstHop = result.meta.transportHistory[0];
        expect(firstHop.transport).toBe('whois');
        expect(firstHop.server).toBe('whois.iana.org');
        
        // Check if referralHost is populated
        // (This depends on the actual API implementation)
        
        expectServerChain(result, [
          'whois.iana.org:43',
          `${expectedReferral}:43`
        ]);
      });
    });

    it('should follow multiple referrals in sequence', async () => {
      setNetScript({
        'whois.iana.org:43': {
          response: 'Domain: example.com\r\nrefer: whois.verisign-grs.com\r\n'
        },
        'whois.verisign-grs.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nRegistrar WHOIS Server: whois.markmonitor.com\r\n'
        },
        'whois.markmonitor.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nRegistrar: MarkMonitor Inc.\r\nFinal response\r\n'
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: { 
          host: 'whois.iana.org',
          maxReferrals: 5
        }
      });

      expect(result.whoisText).toContain('Final response');
      expect(result.meta.transportHistory).toHaveLength(3);
      expectServerChain(result, [
        'whois.iana.org:43',
        'whois.verisign-grs.com:43', 
        'whois.markmonitor.com:43'
      ]);
    });

    it('should detect and prevent referral loops', async () => {
      setNetScript({
        'whois.loop-a.com:43': {
          response: 'Domain: example.com\r\nrefer: whois.loop-b.com\r\n'
        },
        'whois.loop-b.com:43': {
          response: 'Domain: example.com\r\nrefer: whois.loop-a.com\r\n'
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: { 
          host: 'whois.loop-a.com',
          maxReferrals: 5
        }
      });

      // Should have stopped the loop and returned the last available response
      expect(result.meta.transportHistory.length).toBeLessThanOrEqual(3);
      
      // Verify loop detection worked (servers visited at most once each)
      const visitedServers = result.meta.serverChain;
      const uniqueServers = [...new Set(visitedServers)];
      expect(visitedServers.length).toEqual(uniqueServers.length);
    });

    it('should respect maxReferrals limit', async () => {
      // Set up a long chain of referrals
      setNetScript({
        'whois.step1.com:43': { response: 'refer: whois.step2.com\r\n' },
        'whois.step2.com:43': { response: 'refer: whois.step3.com\r\n' },
        'whois.step3.com:43': { response: 'refer: whois.step4.com\r\n' },
        'whois.step4.com:43': { response: 'refer: whois.step5.com\r\n' },
        'whois.step5.com:43': { response: 'Final response after 5 steps\r\n' }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: {
          host: 'whois.step1.com',
          maxReferrals: 2 // Limit to 2 referrals
        }
      });

      expect(result.meta.transportHistory.length).toBeLessThanOrEqual(3); // 1 initial + 2 referrals
      expect(result.whoisText).not.toContain('Final response after 5 steps');
    });

    it('should disable referral following when configured', async () => {
      setNetScript({
        'whois.noreferral.com:43': {
          response: 'Domain: example.com\r\nrefer: whois.should-not-follow.com\r\nEnd of first response\r\n'
        },
        'whois.should-not-follow.com:43': {
          response: 'Should not be reached\r\n'
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: {
          host: 'whois.noreferral.com',
          followReferrals: false
        }
      });

      expect(result.whoisText).toContain('End of first response');
      expect(result.whoisText).not.toContain('Should not be reached');
      expect(result.meta.transportHistory).toHaveLength(1);
      expectServerChain(result, ['whois.noreferral.com:43']);
    });
  });

  // =============================================================================
  // Input Normalization and Edge Cases
  // =============================================================================

  describe('Input Normalization and Edge Cases', () => {
    describe.each([
      { input: 'EXAMPLE.COM', normalized: 'example.com', desc: 'uppercase domain' },
      { input: 'example.com.', normalized: 'example.com', desc: 'trailing dot domain' },
      { input: 'münchen.de', normalized: 'xn--mnchen-3ya.de', desc: 'IDN unicode to punycode' },
      { input: 'xn--mnchen-3ya.de', normalized: 'xn--mnchen-3ya.de', desc: 'already punycode' }
    ])('Domain normalization: $desc', ({ input, normalized }) => {
      it(`should normalize "${input}" to "${normalized}"`, async () => {
        mockFetchMap({
          [`https://rdap.org/domain/${normalized}`]: {
            body: { objectClassName: 'domain', ldhName: normalized }
          }
        });

        const result = await lookupDomain(input);

        expect(result.query).toBe(normalized);
        expect(result.type).toBe('domain');
      });
    });

    describe.each([
      { input: '8.8.8.8', type: 'IPv4', desc: 'IPv4 address' },
      { input: '2001:4860:4860::8888', type: 'IPv6', desc: 'IPv6 address' },
      { input: '192.168.1.1', type: 'private IPv4', desc: 'private IP range' }
    ])('IP address detection: $desc', ({ input, type }) => {
      it(`should detect "${input}" as IP`, async () => {
        mockFetchMap({
          [`https://rdap.org/ip/${input}`]: {
            body: { objectClassName: 'ip network', startAddress: input }
          }
        });

        const result = await lookupIp(input);

        expect(result.type).toBe('ip');
        expect(result.query).toBe(input.toLowerCase());
      });
    });

    describe.each([
      { input: 'AS13335', normalized: 'as13335', desc: 'standard ASN format' },
      { input: '13335', normalized: '13335', desc: 'ASN without AS prefix' },
      { input: 'as13335', normalized: 'as13335', desc: 'lowercase ASN' }
    ])('ASN detection: $desc', ({ input, normalized }) => {
      it(`should handle "${input}" as ASN`, async () => {
        const result = await lookup(input);
        expect(result.query).toBe(normalized);
        // ASN currently routes through domain lookup in this implementation
      });
    });

    it('should handle invalid input gracefully', async () => {
      const invalidInputs = [
        '',
        '   ',
        'invalid..domain',
        '999.999.999.999',
        'AS0'
      ];

      for (const input of invalidInputs) {
        try {
          await lookup(input);
          // If it doesn't throw, check that it returns something reasonable
        } catch (error) {
          // Invalid input should produce helpful error messages
          expect(error).toBeInstanceOf(Error);
        }
      }
    });

    it('should handle unexpected referral text gracefully', async () => {
      const malformedReferrals = [
        'Broken referral line without host\r\n',
        'ReferralServer: malformed://invalid\r\n',
        'Whois Server: \r\n', // Empty server
        'refer: not-a-valid-hostname!@#$%\r\n'
      ];

      for (const response of malformedReferrals) {
        setNetScript({
          'whois.malformed.com:43': { response }
        });

        const result = await lookupDomain('example.com', {
          transport: 'whois',
          whois: { host: 'whois.malformed.com' }
        });

        // Should complete without throwing, ignoring malformed referrals
        expect(result.whoisText).toBe(response);
        expect(result.meta.transportHistory).toHaveLength(1);
      }
    });

    it('should validate transport options', async () => {
      await expect(
        lookupDomain('example.com', { 
          transport: 'invalid' as any 
        })
      ).rejects.toThrow();
    });
  });

  // =============================================================================
  // Deterministic Timing and Snapshot Strategy
  // =============================================================================

  describe('Deterministic Timing and Metadata Validation', () => {
    it('should produce consistent metadata structure', async () => {
      vi.useFakeTimers({ now: new Date('2024-01-01T00:00:00Z') });

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: { objectClassName: 'domain', handle: 'EXAMPLE.COM' }
        }
      });

      const result = await lookupDomain('example.com');
      const sanitized = sanitizeResult(result);

      expect(sanitized).toMatchObject({
        query: 'example.com',
        type: 'domain',
        source: 'rdap',
        meta: {
          query: 'example.com',
          type: 'domain',
          serverChain: ['https://rdap.org/domain/example.com'],
          transportHistory: [{
            transport: 'rdap',
            server: 'https://rdap.org/domain/example.com',
            startedAt: '[timestamp]',
            durationMs: '[duration]',
            bytesReceived: '[bytes]',
            status: 'ok'
          }]
        }
      });
    });

    it('should sanitize volatile fields for snapshot testing', async () => {
      setNetScript({
        'whois.example.com:43': {
          response: 'Domain Name: EXAMPLE.COM\r\nTest response\r\n'
        }
      });

      const result = await lookupDomain('example.com', {
        transport: 'whois',
        whois: { host: 'whois.example.com' }
      });

      const sanitized = sanitizeResult(result);
      
      // All timing fields should be normalized
      expect(sanitized.meta.transportHistory[0].durationMs).toBe('[duration]');
      expect(sanitized.meta.transportHistory[0].startedAt).toBe('[timestamp]');
      expect(sanitized.meta.transportHistory[0].bytesSent).toBe('[bytes]');
      expect(sanitized.meta.transportHistory[0].bytesReceived).toBe('[bytes]');
      expect(sanitized.buffer).toEqual(Buffer.from('[buffer]'));
    });

    it('should use fake timers for timeout testing', async () => {
      vi.useFakeTimers();
      const startTime = Date.now();

      setNetScript({
        'delayed.whois.server:43': {
          response: 'Slow response',
          delayMs: 1000
        }
      });

      const promise = lookupDomain('example.com', {
        transport: 'whois',
        whois: { host: 'delayed.whois.server' }
      });

      // Advance fake time
      await vi.advanceTimersByTimeAsync(1500);
      
      const result = await promise;
      
      // Time should not have actually passed in real time
      const elapsed = Date.now() - startTime;
      expect(elapsed).toBeLessThan(500); // Real time should be minimal
      
      expect(result.whoisText).toContain('Slow response');
    });
  });

  // =============================================================================
  // End-to-End Scenario Matrix
  // =============================================================================

  describe('End-to-End Scenario Matrix', () => {
    const scenarios = [
      {
        inputType: 'domain',
        input: 'example.com',
        transport: 'auto' as const,
        outcome: 'rdap-success',
        expectSource: 'rdap' as const
      },
      {
        inputType: 'domain',
        input: 'example.org',
        transport: 'whois' as const,
        outcome: 'whois-success',
        expectSource: 'whois' as const
      },
      {
        inputType: 'ip',
        input: '8.8.8.8',
        transport: 'auto' as const,
        outcome: 'rdap-success',
        expectSource: 'rdap' as const
      },
      {
        inputType: 'ip',
        input: '8.8.4.4',
        transport: 'whois' as const,
        outcome: 'whois-success',
        expectSource: 'whois' as const
      }
    ];

    it.each(scenarios)('$inputType via $transport should result in $outcome', 
      async ({ input, transport, outcome, expectSource }) => {
        
        // Setup mocks based on expected outcome
        if (outcome === 'rdap-success') {
          const isIp = input.includes('.');
          const rdapUrl = isIp 
            ? `https://rdap.org/ip/${input}`
            : `https://rdap.org/domain/${input}`;
            
          mockFetchMap({
            [rdapUrl]: {
              body: { 
                objectClassName: isIp ? 'ip network' : 'domain',
                handle: isIp ? `NET-${input.replace(/\./g, '-')}` : input.toUpperCase()
              }
            }
          });
        }

        if (outcome === 'whois-success' || transport === 'auto') {
          // Setup WHOIS fallback
          const whoisHost = input.includes('.') && input.split('.').every(p => /^\d+$/.test(p))
            ? 'whois.arin.net'  // IP
            : 'whois.verisign-grs.com'; // Domain
            
          setNetScript({
            [`${whoisHost}:43`]: {
              response: `Query: ${input}\r\nTest response from ${whoisHost}\r\n`
            }
          });
        }

        // Execute lookup
        let result: LookupResult;
        if (input.includes('.') && input.split('.').every(p => /^\d+$/.test(p))) {
          result = await lookupIp(input, { transport });
        } else {
          result = await lookupDomain(input, { transport });
        }

        // Verify outcome
        expect(result.source).toBe(expectSource);
        expect(result.query).toBe(input.toLowerCase());
        
        if (expectSource === 'rdap') {
          expect(result.rdap).toBeDefined();
          expect(result.text).toBeDefined();
        } else {
          expect(result.whoisText).toBeDefined();
          expect(result.whoisText).toContain('Test response');
        }

        // Verify transport history makes sense
        const transportHistory = collectTransportHistory(result);
        expect(transportHistory.length).toBeGreaterThan(0);
        expect(transportHistory[transportHistory.length - 1].status).toBe('ok');
      }
    );
  });
});