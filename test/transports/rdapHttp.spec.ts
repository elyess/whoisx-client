import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { WhoisError } from '../../src/errors.js';
import { rdapHttp } from '../../src/transports/rdapHttp.js';
import { mockFetchMap, resetFetchMock, setFetchMock } from '../mocks/rdap.js';

// Sample RDAP domain response for testing
const sampleDomainRdap = {
  objectClassName: 'domain',
  handle: 'D123456789-LROR',
  ldhName: 'example.com',
  unicodeName: 'example.com',
  status: ['client delete prohibited', 'client transfer prohibited'],
  events: [
    { eventAction: 'registration', eventDate: '2000-01-01T12:00:00Z' },
    { eventAction: 'last changed', eventDate: '2023-12-15T10:30:00Z' },
    { eventAction: 'expiration', eventDate: '2024-01-01T12:00:00Z' }
  ],
  entities: [
    {
      handle: 'REG123',
      roles: ['registrar'],
      vcardArray: ['vcard', [['fn', {}, 'text', 'Example Registrar Inc.']]],
      publicIds: [{ type: 'IANA Registrar ID', identifier: '1234' }]
    }
  ],
  nameservers: [
    { ldhName: 'ns2.example.com' },
    { ldhName: 'ns1.example.com' }
  ],
  secureDNS: { delegationSigned: false },
  links: [{ rel: 'self', href: 'https://rdap.verisign.com/com/v1/domain/example.com' }],
  rdapConformance: ['rdap_level_0']
};

// Sample IP network RDAP response
const sampleIpRdap = {
  objectClassName: 'ip network',
  handle: 'NET-192-0-2-0-1',
  startAddress: '192.0.2.0',
  endAddress: '192.0.2.255',
  ipVersion: 'v4',
  name: 'EXAMPLE-NET',
  type: 'ALLOCATED',
  country: 'US',
  events: [
    { eventAction: 'last changed', eventDate: '2023-06-15T14:20:00Z' }
  ],
  entities: [
    {
      handle: 'EXAMPLEORG',
      roles: ['registrant'],
      vcardArray: ['vcard', [['org', {}, 'text', 'Example Organization']]]
    }
  ],
  links: [{ rel: 'self', href: 'https://rdap.arin.net/registry/ip/192.0.2.0' }]
};

// Sample ASN RDAP response
const sampleAsnRdap = {
  objectClassName: 'autnum',
  handle: 'AS64496',
  startAutnum: 64496,
  endAutnum: 64496,
  name: 'EXAMPLE-AS',
  type: 'ALLOCATED',
  country: 'US',
  events: [
    { eventAction: 'last changed', eventDate: '2023-08-10T09:45:00Z' }
  ],
  entities: [
    {
      handle: 'EXAMPLEORG2',
      roles: ['registrant'],
      vcardArray: ['vcard', [['org', {}, 'text', 'Example AS Organization']]]
    }
  ],
  links: [{ rel: 'self', href: 'https://rdap.arin.net/registry/autnum/64496' }]
};

describe('rdapHttp', () => {
  beforeEach(() => {
    resetFetchMock();
  });

  afterEach(() => {
    resetFetchMock();
    vi.clearAllTimers();
  });

  describe('success scenarios', () => {
    it('handles successful domain query with default aggregator', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: sampleDomainRdap
        }
      });

      const result = await rdapHttp('example.com');

      expect(result.protocol).toBe('rdap');
      expect(result.encoding).toBe('utf-8');
      expect(result.query).toBe('example.com');
      expect(result.source).toBe('https://rdap.org/domain/example.com');
      
      // Check formatted raw text
      expect(result.raw).toContain('Domain Name: EXAMPLE.COM');
      expect(result.raw).toContain('Registry Domain ID: D123456789-LROR');
      expect(result.raw).toContain('Registrar: Example Registrar Inc.');
      expect(result.raw).toContain('Registrar IANA ID: 1234');
      expect(result.raw).toContain('Creation Date: 2000-01-01T12:00:00Z');
      expect(result.raw).toContain('Registry Expiry Date: 2024-01-01T12:00:00Z');
      expect(result.raw).toContain('Updated Date: 2023-12-15T10:30:00Z');
      expect(result.raw).toContain('Domain Status: client delete prohibited');
      expect(result.raw).toContain('Domain Status: client transfer prohibited');
      expect(result.raw).toContain('Name Server: NS1.EXAMPLE.COM');
      expect(result.raw).toContain('Name Server: NS2.EXAMPLE.COM');
      expect(result.raw).toContain('DNSSEC: unsigned');
      expect(result.raw).toContain('RDAP Server: https://rdap.verisign.com/com/v1/domain/example.com');
      
      // Check metadata
      expect(result.meta?.objectClassName).toBe('domain');
      expect(result.meta?.ldhName).toBe('example.com');
      expect(result.meta?.handle).toBe('D123456789-LROR');
      expect(Array.isArray(result.meta?.status)).toBe(true);
      expect(Array.isArray(result.meta?.events)).toBe(true);
      expect(Array.isArray(result.meta?.entities)).toBe(true);
      expect(Array.isArray(result.meta?.nameservers)).toBe(true);
      expect(typeof result.meta?.elapsedMs).toBe('number');
    });

    it('handles successful query with custom baseUrl', async () => {
      mockFetchMap({
        'https://rdap.verisign.com/com/v1/domain/example.com': {
          body: sampleDomainRdap
        }
      });

      const result = await rdapHttp('example.com', {
        baseUrl: 'https://rdap.verisign.com/com/v1'
      });

      expect(result.source).toBe('https://rdap.verisign.com/com/v1/domain/example.com');
    });

    it('handles successful query with explicit URL', async () => {
      const explicitUrl = 'https://custom.rdap.server/lookup?domain=example.com';
      
      mockFetchMap({
        [explicitUrl]: {
          body: sampleDomainRdap
        }
      });

      const result = await rdapHttp('example.com', {
        url: explicitUrl
      });

      expect(result.source).toBe(explicitUrl);
    });

    it('handles IP address query', async () => {
      mockFetchMap({
        'https://rdap.org/ip/192.0.2.100': {
          body: sampleIpRdap
        }
      });

      const result = await rdapHttp('192.0.2.100');

      expect(result.protocol).toBe('rdap');
      expect(result.source).toBe('https://rdap.org/ip/192.0.2.100');
      expect(result.raw).toContain('NetRange: 192.0.2.0 - 192.0.2.255');
      expect(result.raw).toContain('NetName: EXAMPLE-NET');
      expect(result.raw).toContain('NetHandle: NET-192-0-2-0-1');
      expect(result.raw).toContain('Organization: Example Organization (EXAMPLEORG)');
      expect(result.raw).toContain('Country: US');
      expect(result.raw).toContain('Updated Date: 2023-06-15T14:20:00Z');
    });

    it('handles ASN query', async () => {
      mockFetchMap({
        'https://rdap.org/autnum/AS64496': {
          body: sampleAsnRdap
        }
      });

      const result = await rdapHttp('AS64496');

      expect(result.protocol).toBe('rdap');
      expect(result.source).toBe('https://rdap.org/autnum/AS64496');
      expect(result.raw).toContain('ASNumber: 64496');
      expect(result.raw).toContain('ASName: EXAMPLE-AS');
      expect(result.raw).toContain('Organization: Example AS Organization');
      expect(result.raw).toContain('Country: US');
    });

    it('handles domain without nameservers gracefully', async () => {
      const domainWithoutNS = {
        ...sampleDomainRdap,
        nameservers: undefined
      };

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: domainWithoutNS
        }
      });

      const result = await rdapHttp('example.com');
      
      expect(result.raw).toContain('Domain Name: EXAMPLE.COM');
      expect(result.raw).not.toContain('Name Server:');
    });

    it('handles custom headers', async () => {
      let capturedHeaders: Record<string, string> = {};
      
      setFetchMock(async (input, init) => {
        capturedHeaders = init?.headers as Record<string, string> || {};
        return new Response(JSON.stringify(sampleDomainRdap), {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' }
        });
      });

      await rdapHttp('example.com', {
        headers: { 'X-Custom-Header': 'test-value' }
      });

      expect(capturedHeaders['X-Custom-Header']).toBe('test-value');
      expect(capturedHeaders['Accept']).toContain('application/rdap+json');
      expect(capturedHeaders['User-Agent']).toBe('whoisx-client/rdap-transport');
    });
  });

  describe('error scenarios', () => {
    it('throws rdap_not_found for 404 responses', async () => {
      mockFetchMap({
        'https://rdap.org/domain/nonexistent.com': {
          status: 404,
          body: { errorCode: 404, title: 'Not Found' }
        }
      });

      await expect(rdapHttp('nonexistent.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttp('nonexistent.com')).rejects.toHaveProperty('code', 'rdap_not_found');
    });

    it('throws rdap_not_found for bootstrap 404 (unsupported TLD)', async () => {
      mockFetchMap({
        'https://rdap.org/domain/test.invalidtld': {
          status: 404,
          body: { errorCode: 404, title: 'TLD not supported' }
        }
      });

      await expect(rdapHttp('test.invalidtld')).rejects.toThrow(WhoisError);
      await expect(rdapHttp('test.invalidtld')).rejects.toHaveProperty('code', 'rdap_not_found');
    });

    it('throws transport_failure for other 4xx errors', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 403,
          body: { errorCode: 403, title: 'Forbidden' }
        }
      });

      await expect(rdapHttp('example.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttp('example.com')).rejects.toHaveProperty('code', 'transport_failure');
    });

    it('throws transport_failure for JSON parse errors', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 200,
          body: 'invalid json{'
        }
      });

      await expect(rdapHttp('example.com')).rejects.toThrow(WhoisError);
      await expect(rdapHttp('example.com')).rejects.toHaveProperty('code', 'transport_failure');
    });

    it('validates required query parameter', async () => {
      await expect(rdapHttp('')).rejects.toThrow(WhoisError);
      await expect(rdapHttp('')).rejects.toHaveProperty('code', 'transport_failure');
    });

    it('handles rdap_timeout for request timeout', async () => {
      setFetchMock(async (input, init) => {
        // Check if signal is aborted and throw timeout error
        if (init?.signal?.aborted) {
          throw new Error('RDAP request timeout after 50ms');
        }
        // Return a promise that will be aborted by timeout
        return new Promise((resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new Error('RDAP request timeout after 50ms'));
          });
        });
      });

      await expect(rdapHttp('example.com', { timeoutMs: 50 })).rejects.toThrow(WhoisError);
      await expect(rdapHttp('example.com', { timeoutMs: 50 })).rejects.toHaveProperty('code', 'rdap_timeout');
    });

    it('handles AbortSignal cancellation', async () => {
      const controller = new AbortController();
      
      setFetchMock(async (input, init) => {
        return new Promise((resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted', 'AbortError'));
          });
          // Abort immediately for this test
          setTimeout(() => controller.abort('Test cancellation'), 10);
        });
      });

      await expect(rdapHttp('example.com', { signal: controller.signal })).rejects.toThrow();
    });
  });

  describe('retry scenarios', () => {
    it('retries 5xx errors and succeeds', async () => {
      vi.useFakeTimers();
      let callCount = 0;
      
      setFetchMock(async () => {
        callCount++;
        if (callCount === 1) {
          return new Response('Internal Server Error', { status: 502 });
        }
        return new Response(JSON.stringify(sampleDomainRdap), {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' }
        });
      });

      const promise = rdapHttp('example.com');
      
      // Advance time to allow retry
      await vi.advanceTimersByTimeAsync(300);
      
      const result = await promise;
      
      expect(callCount).toBe(2);
      expect(result.protocol).toBe('rdap');
      
      vi.useRealTimers();
    });

    it('retries 429 with Retry-After header (seconds)', async () => {
      vi.useFakeTimers();
      let callCount = 0;
      
      setFetchMock(async () => {
        callCount++;
        if (callCount === 1) {
          return new Response('Rate Limited', {
            status: 429,
            headers: { 'retry-after': '1' }
          });
        }
        return new Response(JSON.stringify(sampleDomainRdap), {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' }
        });
      });

      const promise = rdapHttp('example.com');
      
      // Advance time to trigger retry
      await vi.advanceTimersByTimeAsync(1000);
      
      const result = await promise;
      
      expect(callCount).toBe(2);
      expect(result.protocol).toBe('rdap');
      
      vi.useRealTimers();
    });

    it('retries 429 with Retry-After header (HTTP date)', async () => {
      vi.useFakeTimers();
      let callCount = 0;
      
      // Set a retry date 2 seconds in the future
      const retryDate = new Date(Date.now() + 2000).toUTCString();
      
      setFetchMock(async () => {
        callCount++;
        if (callCount === 1) {
          return new Response('Rate Limited', {
            status: 429,
            headers: { 'retry-after': retryDate }
          });
        }
        return new Response(JSON.stringify(sampleDomainRdap), {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' }
        });
      });

      const promise = rdapHttp('example.com');
      
      // Advance time to trigger retry
      await vi.advanceTimersByTimeAsync(2000);
      
      const result = await promise;
      
      expect(callCount).toBe(2);
      expect(result.protocol).toBe('rdap');
      
      vi.useRealTimers();
    });

    it('caps Retry-After at maximum value', async () => {
      vi.useFakeTimers();
      let callCount = 0;
      
      setFetchMock(async () => {
        callCount++;
        if (callCount === 1) {
          // Request retry after 2 hours (should be capped at 60 seconds)
          return new Response('Rate Limited', {
            status: 429,
            headers: { 'retry-after': '7200' }
          });
        }
        return new Response(JSON.stringify(sampleDomainRdap), {
          status: 200,
          headers: { 'content-type': 'application/rdap+json' }
        });
      });

      const promise = rdapHttp('example.com');
      
      // Advance by maximum retry time (60 seconds)
      await vi.advanceTimersByTimeAsync(60000);
      
      const result = await promise;
      
      expect(callCount).toBe(2);
      expect(result.protocol).toBe('rdap');
      
      vi.useRealTimers();
    });

    it('does not retry 404 responses', async () => {
      let callCount = 0;
      
      setFetchMock(async () => {
        callCount++;
        return new Response('Not Found', { status: 404 });
      });

      await expect(rdapHttp('nonexistent.com')).rejects.toThrow(WhoisError);
      expect(callCount).toBe(1); // No retries
    });

    it('exhausts retries for persistent 5xx errors', async () => {
      let callCount = 0;
      
      setFetchMock(async () => {
        callCount++;
        return new Response('Internal Server Error', { status: 502 });
      });

      await expect(rdapHttp('example.com', { retries: 2 })).rejects.toThrow();
      expect(callCount).toBe(3); // Initial + 2 retries
    });
  });

  describe('edge cases', () => {
    it('handles different content types', async () => {
      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          status: 200,
          headers: { 'content-type': 'application/rdap+json; charset=UTF-8' },
          body: sampleDomainRdap
        }
      });

      const result = await rdapHttp('example.com');
      
      expect(result.encoding).toBe('utf-8');
      expect(result.protocol).toBe('rdap');
    });

    it('handles generic object class fallback', async () => {
      const genericRdap = {
        objectClassName: 'entity',
        handle: 'ENTITY123',
        name: 'Test Entity',
        status: ['active'],
        events: [{ eventAction: 'last changed', eventDate: '2023-01-01T00:00:00Z' }],
        links: [{ rel: 'self', href: 'https://rdap.example.com/entity/ENTITY123' }]
      };

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: genericRdap
        }
      });

      const result = await rdapHttp('example.com');
      
      expect(result.raw).toContain('Object Class: entity');
      expect(result.raw).toContain('Handle: ENTITY123');
      expect(result.raw).toContain('Name: Test Entity');
      expect(result.raw).toContain('Status: active');
    });

    it('handles IPv6 addresses', async () => {
      mockFetchMap({
        'https://rdap.org/ip/2001%3Adb8%3A%3A1': {
          body: {
            ...sampleIpRdap,
            startAddress: '2001:db8::',
            endAddress: '2001:db8::ffff',
            ipVersion: 'v6'
          }
        }
      });

      const result = await rdapHttp('2001:db8::1');
      
      expect(result.source).toBe('https://rdap.org/ip/2001%3Adb8%3A%3A1');
      expect(result.raw).toContain('NetRange: 2001:db8:: - 2001:db8::ffff');
    });

    it('handles domain with DNSSEC signed delegation', async () => {
      const domainWithDnssec = {
        ...sampleDomainRdap,
        secureDNS: { delegationSigned: true }
      };

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: domainWithDnssec
        }
      });

      const result = await rdapHttp('example.com');
      
      expect(result.raw).toContain('DNSSEC: signedDelegation');
    });

    it('handles missing optional fields gracefully', async () => {
      const minimalRdap = {
        objectClassName: 'domain',
        ldhName: 'minimal.com'
      };

      mockFetchMap({
        'https://rdap.org/domain/minimal.com': {
          body: minimalRdap
        }
      });

      const result = await rdapHttp('minimal.com');
      
      expect(result.raw).toContain('Domain Name: MINIMAL.COM');
      expect(result.raw).toContain('DNSSEC: unsigned');
      expect(result.meta?.objectClassName).toBe('domain');
      expect(result.meta?.ldhName).toBe('minimal.com');
    });

    it('sorts status and nameservers for consistent output', async () => {
      const unsortedDomain = {
        ...sampleDomainRdap,
        status: ['z-status', 'a-status', 'm-status'],
        nameservers: [
          { ldhName: 'ns3.example.com' },
          { ldhName: 'ns1.example.com' },
          { ldhName: 'ns2.example.com' }
        ]
      };

      mockFetchMap({
        'https://rdap.org/domain/example.com': {
          body: unsortedDomain
        }
      });

      const result = await rdapHttp('example.com');
      const lines = result.raw.split('\n');
      
      // Check status sorting
      const statusLines = lines.filter(line => line.startsWith('Domain Status:'));
      expect(statusLines[0]).toContain('a-status');
      expect(statusLines[1]).toContain('m-status');
      expect(statusLines[2]).toContain('z-status');
      
      // Check nameserver sorting
      const nsLines = lines.filter(line => line.startsWith('Name Server:'));
      expect(nsLines[0]).toContain('NS1.EXAMPLE.COM');
      expect(nsLines[1]).toContain('NS2.EXAMPLE.COM');
      expect(nsLines[2]).toContain('NS3.EXAMPLE.COM');
    });
  });
});