import { afterEach, describe, expect, it, vi } from 'vitest';

import { normalizeQuery } from '../src/query/normalize.js';
import {
  clearBootstrapCache,
  getSupportedTlds,
  getTldInfo,
  isSupportedTld,
  resolveServers,
  resolveServersAsync,
} from '../src/query/resolve.js';

describe('query/resolve', () => {
  afterEach(() => {
    clearBootstrapCache();
  });

  it('exposes a comprehensive static TLD registry with both WHOIS and RDAP endpoints', () => {
    expect(getSupportedTlds().length).toBeGreaterThan(1000);
    expect(isSupportedTld('com')).toBe(true);
    expect(isSupportedTld('org')).toBe(true);
    expect(isSupportedTld('unknowntldxyz')).toBe(false);

    const comInfo = getTldInfo('com');
    expect(comInfo?.whois).toBe('whois.verisign-grs.com');
    expect(comInfo?.rdap?.[0]).toContain('rdap.verisign.com');
  });

  it('resolves domain servers statically including multi-level TLDs', () => {
    const com = resolveServers(normalizeQuery('example.com'));
    expect(com.source).toBe('static');
    expect(com.whoisHost).toBe('whois.verisign-grs.com');
    expect(com.rdapBaseUrls.length).toBeGreaterThan(0);

    const euOrg = resolveServers(normalizeQuery('test.eu.org'));
    expect(euOrg.source).toBe('static');
    expect(euOrg.whoisHost).toBe('whois.eu.org');
  });

  it('falls back to IANA and rdap.org for unknown TLDs', () => {
    const res = resolveServers(normalizeQuery('example.unknowntldxyz'));
    expect(res.source).toBe('fallback');
    expect(res.whoisHost).toBe('whois.iana.org');
    expect(res.rdapBaseUrls).toEqual(['https://rdap.org/']);
  });

  it('resolves IPv4, IPv6, CIDR, and ASN queries accurately to their authoritative RIR', () => {
    // ARIN (8.8.8.8, AS13335, 2606:4700::1)
    expect(resolveServers(normalizeQuery('8.8.8.8')).whoisHost).toBe('whois.arin.net');
    expect(resolveServers(normalizeQuery('8.8.8.0/24')).whoisHost).toBe('whois.arin.net');
    expect(resolveServers(normalizeQuery('AS13335')).whoisHost).toBe('whois.arin.net');
    expect(resolveServers(normalizeQuery('2606:4700::1')).whoisHost).toBe('whois.arin.net');

    // APNIC (1.1.1.1, 1.1.1.0/24)
    expect(resolveServers(normalizeQuery('1.1.1.1')).whoisHost).toBe('whois.apnic.net');
    expect(resolveServers(normalizeQuery('1.1.1.0/24')).rdapBaseUrls).toEqual([
      'https://rdap.apnic.net/',
    ]);

    // RIPE NCC (193.0.6.139, 2a00:1450::1)
    expect(resolveServers(normalizeQuery('193.0.6.139')).whoisHost).toBe('whois.ripe.net');
    expect(resolveServers(normalizeQuery('2a00:1450::1')).whoisHost).toBe('whois.ripe.net');

    // AFRINIC (41.0.0.1)
    expect(resolveServers(normalizeQuery('41.0.0.1')).whoisHost).toBe('whois.afrinic.net');

    // LACNIC (200.0.0.1)
    expect(resolveServers(normalizeQuery('200.0.0.1')).whoisHost).toBe('whois.lacnic.net');
  });

  it('uses live IANA RDAP bootstrap fallback, caches results, and filters unsafe URLs', async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          services: [
            [
              ['customtld'],
              [
                'http://localhost:8080/',
                'http://localhost./',
                'http://sub.localhost/',
                'http://metadata.google.internal./',
                'http://[::1]:8080/',
                'http://169.254.169.254/latest/meta-data/',
                'http://127.0.0.2/',
                'http://[::ffff:127.0.0.1]/',
                'https://rdap.custom.example/v1',
              ],
            ],
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    const query = normalizeQuery('site.customtld');

    // Offline mode skips fetch completely
    const offlineRes = await resolveServersAsync(query, {
      offline: true,
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(offlineRes.source).toBe('fallback');

    // Online mode fetches bootstrap, strips localhost SSRF URL, normalizes trailing slash
    const onlineRes = await resolveServersAsync(query, {
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(onlineRes.source).toBe('bootstrap');
    expect(onlineRes.rdapBaseUrls).toEqual(['https://rdap.custom.example/v1/']);

    // Second call uses in-memory cache
    const cachedRes = await resolveServersAsync(query, {
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cachedRes.rdapBaseUrls).toEqual(['https://rdap.custom.example/v1/']);
  });

  it('matches live bootstrap entries for IPv4, IPv6, and ASN fallback ranges', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.endsWith('asn.json')) {
        return new Response(
          JSON.stringify({ services: [[['64512-65534'], ['https://rdap.private-asn.example/']]] }),
          { status: 200 },
        );
      }
      if (url.endsWith('ipv4.json')) {
        return new Response(
          JSON.stringify({ services: [[['10.0.0.0/8'], ['https://rdap.private-v4.example/']]] }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({ services: [[['fc00::/7'], ['https://rdap.private-v6.example/']]] }),
        { status: 200 },
      );
    });

    const asn = await resolveServersAsync(normalizeQuery('AS64512'), {
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(asn.source).toBe('bootstrap');
    expect(asn.rdapBaseUrls).toEqual(['https://rdap.private-asn.example/']);

    const v4 = await resolveServersAsync(normalizeQuery('10.1.2.3'), {
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(v4.source).toBe('bootstrap');
    expect(v4.rdapBaseUrls).toEqual(['https://rdap.private-v4.example/']);

    const v6 = await resolveServersAsync(normalizeQuery('fd00::1'), {
      fetch: fetchMock as unknown as typeof fetch,
    });
    expect(v6.source).toBe('bootstrap');
    expect(v6.rdapBaseUrls).toEqual(['https://rdap.private-v6.example/']);
  });

  it('deduplicates concurrent IANA bootstrap fetches while cache is cold', async () => {
    let fetchCalls = 0;
    const slowFetch = vi.fn(async () => {
      fetchCalls++;
      await new Promise((r) => setTimeout(r, 20));
      return new Response(
        JSON.stringify({ services: [[['dedupetld'], ['https://rdap.dedupe.example/']]] }),
        { status: 200 },
      );
    });

    const query = normalizeQuery('site.dedupetld');
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        resolveServersAsync(query, { fetch: slowFetch as unknown as typeof fetch }),
      ),
    );

    expect(fetchCalls).toBe(1);
    for (const res of results) {
      expect(res.source).toBe('bootstrap');
      expect(res.rdapBaseUrls).toEqual(['https://rdap.dedupe.example/']);
    }
  });

  it('recovers when an in-flight bootstrap fetch hangs instead of wedging permanently', async () => {
    vi.useFakeTimers();
    try {
      const hungFetch = vi.fn(
        (_url: unknown, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              const reason: unknown = init.signal?.reason;
              reject(reason instanceof Error ? reason : new DOMException('Aborted', 'AbortError'));
            });
          }),
      );

      const query = normalizeQuery('site.hungtld');
      const firstPromise = resolveServersAsync(query, {
        fetch: hungFetch as unknown as typeof fetch,
      });

      await vi.advanceTimersByTimeAsync(10_000);
      const firstRes = await firstPromise;
      expect(firstRes.source).toBe('fallback');

      // Subsequent call must start a fresh fetch rather than sticking to the old hung promise
      const healthyFetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({ services: [[['hungtld'], ['https://rdap.recovered.example/']]] }),
          { status: 200 },
        );
      });
      const recovered = await resolveServersAsync(query, {
        fetch: healthyFetch as unknown as typeof fetch,
      });
      expect(healthyFetch).toHaveBeenCalledTimes(1);
      expect(recovered.source).toBe('bootstrap');
      expect(recovered.rdapBaseUrls).toEqual(['https://rdap.recovered.example/']);
    } finally {
      vi.useRealTimers();
    }
  });
});
