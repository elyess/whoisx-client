import { describe, expect, it, vi } from 'vitest';

import { isWhoisError } from '../src/errors.js';
import { formatRdapAsText, parseRdapJson } from '../src/transport/rdap-format.js';
import { parseRetryAfterMs, rdapHttp, resolveRdapUrl } from '../src/transport/rdap-http.js';

describe('transport/rdap-http & rdap-format', () => {
  it('resolves RDAP URLs from explicit url, baseUrl, or bundled registry', () => {
    expect(resolveRdapUrl('example.com', { url: 'https://custom.example/domain/example.com' })).toBe(
      'https://custom.example/domain/example.com',
    );
    expect(resolveRdapUrl('example.com', { baseUrl: 'https://rdap.example/v1' })).toBe(
      'https://rdap.example/v1/domain/example.com',
    );
    expect(resolveRdapUrl('2001:db8::1', { baseUrl: 'https://rdap.arin.net/registry/' })).toBe(
      'https://rdap.arin.net/registry/ip/2001%3Adb8%3A%3A1',
    );
    expect(resolveRdapUrl('AS13335', { baseUrl: 'https://rdap.arin.net/registry/' })).toBe(
      'https://rdap.arin.net/registry/autnum/13335',
    );
  });

  it('parses Retry-After delta-seconds and HTTP-date capped at 60s', () => {
    expect(parseRetryAfterMs('5')).toBe(5_000);
    expect(parseRetryAfterMs('120')).toBe(60_000);
    const now = Date.UTC(2026, 0, 1, 0, 0, 0);
    const future = new Date(now + 12_000).toUTCString();
    expect(parseRetryAfterMs(future, now)).toBe(12_000);
    expect(parseRetryAfterMs('invalid')).toBeUndefined();
  });

  it('returns raw Buffer on 200 and parses RDAP JSON with decode-first charset recovery', async () => {
    const body = Buffer.from(
      JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'bücher.de',
        handle: 'DOM-1',
        status: ['server transfer prohibited', 'active'],
        nameservers: [{ ldhName: 'NS2.EXAMPLE.DE' }, { ldhName: 'NS1.EXAMPLE.DE' }],
        secureDNS: { delegationSigned: true },
        events: [
          { eventAction: 'registration', eventDate: '2020-01-01T00:00:00Z' },
          { eventAction: 'expiration', eventDate: '2027-01-01T00:00:00Z' },
        ],
        entities: [
          {
            roles: ['registrar'],
            vcardArray: ['vcard', [['fn', {}, 'text', 'Bücher Registrar GmbH']]],
            publicIds: [{ type: 'IANA Registrar ID', identifier: '42' }],
          },
        ],
      }),
      'utf8',
    );

    const fetchMock = vi.fn(
      async () =>
        new Response(body, {
          status: 200,
          headers: { 'content-type': 'application/rdap+json; charset=iso-8859-1' },
        }),
    );

    const res = await rdapHttp('example.com', {
      baseUrl: 'https://rdap.example/',
      fetch: fetchMock as unknown as typeof fetch,
    });

    expect(res.status).toBe(200);
    expect(res.charsetFromHeader).toBe('iso-8859-1');

    const { data } = parseRdapJson(res.buffer, {
      httpContentType: res.headers['content-type'] ?? '',
    });
    const text = formatRdapAsText(data, res.url);
    expect(text).toContain('Registrar: Bücher Registrar GmbH');
    expect(text).toContain('Registrar IANA ID: 42');
    expect(text).toContain('DNSSEC: signedDelegation');
    // Sorted deterministically
    expect(text.indexOf('Name Server: ns1.example.de')).toBeLessThan(
      text.indexOf('Name Server: ns2.example.de'),
    );
    expect(text.indexOf('Domain Status: active')).toBeLessThan(
      text.indexOf('Domain Status: server transfer prohibited'),
    );
  });

  it('formats IP network and ASN RDAP payloads deterministically', () => {
    const ipText = formatRdapAsText(
      {
        objectClassName: 'ip network',
        startAddress: '8.8.8.0',
        endAddress: '8.8.8.255',
        cidr0_cidrs: [{ v4prefix: '8.8.8.0', length: 24 }],
        name: 'GOGL',
        handle: 'NET-8-8-8-0-2',
        country: 'US',
      },
      'https://rdap.arin.net/registry/ip/8.8.8.8',
    );
    expect(ipText).toContain('NetRange: 8.8.8.0 - 8.8.8.255');
    expect(ipText).toContain('CIDR: 8.8.8.0/24');
    expect(ipText).toContain('Country: US');

    const asnText = formatRdapAsText({
      objectClassName: 'autnum',
      startAutnum: 13335,
      endAutnum: 13335,
      name: 'CLOUDFLARENET',
      country: 'US',
    });
    expect(asnText).toContain('ASNumber: AS13335');
    expect(asnText).toContain('ASName: CLOUDFLARENET');
  });

  it('throws non-retryable rdap_not_found on HTTP 404 and transport_failure on 400', async () => {
    const fetch404 = vi.fn(async () => new Response('Not Found', { status: 404 }));
    await expect(
      rdapHttp('missing.com', {
        baseUrl: 'https://rdap.example/',
        retries: 2,
        fetch: fetch404 as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'rdap_not_found');
    expect(fetch404).toHaveBeenCalledTimes(1);

    const fetch400 = vi.fn(async () => new Response('Bad Request', { status: 400 }));
    await expect(
      rdapHttp('bad.com', {
        baseUrl: 'https://rdap.example/',
        retries: 2,
        fetch: fetch400 as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'transport_failure');
    expect(fetch400).toHaveBeenCalledTimes(1);
  });

  it('retries HTTP 429 (honoring Retry-After) and HTTP 503', async () => {
    let calls = 0;
    const fetchRetry = vi.fn(async () => {
      calls++;
      if (calls === 1) {
        return new Response('Too Many Requests', {
          status: 429,
          headers: { 'retry-after': '0' },
        });
      }
      if (calls === 2) {
        return new Response('Service Unavailable', { status: 503 });
      }
      return new Response(JSON.stringify({ objectClassName: 'domain', ldhName: 'ok.com' }), {
        status: 200,
        headers: { 'content-type': 'application/rdap+json' },
      });
    });

    const res = await rdapHttp('ok.com', {
      baseUrl: 'https://rdap.example/',
      retries: 3,
      fetch: fetchRetry as unknown as typeof fetch,
    });
    expect(res.attempts).toBe(3);
    expect(res.status).toBe(200);
  });

  it('enforces maxBytes while streaming response body', async () => {
    const huge = new Response('x'.repeat(200), { status: 200 });
    await expect(
      rdapHttp('huge.com', {
        baseUrl: 'https://rdap.example/',
        maxBytes: 50,
        retries: 1,
        fetch: (async () => huge) as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'max_size_exceeded');
  });

  it('maps per-attempt timeout to rdap_timeout and external AbortSignal to aborted', async () => {
    const hangingFetch = vi.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const reason: unknown = init.signal?.reason;
            reject(reason instanceof Error ? reason : new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    await expect(
      rdapHttp('slow.com', {
        baseUrl: 'https://rdap.example/',
        timeoutMs: 25,
        retries: 0,
        fetch: hangingFetch as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'rdap_timeout');

    const controller = new AbortController();
    setTimeout(() => controller.abort(), 10);
    await expect(
      rdapHttp('abort.com', {
        baseUrl: 'https://rdap.example/',
        timeoutMs: 5000,
        retries: 2,
        signal: controller.signal,
        fetch: hangingFetch as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'aborted');
  });

  it('rejects oversized Content-Length immediately and throws transport_failure on invalid RDAP JSON', async () => {
    const oversized = new Response('short', {
      status: 200,
      headers: { 'content-length': '999999' },
    });
    await expect(
      rdapHttp('oversized.com', {
        baseUrl: 'https://rdap.example/',
        maxBytes: 100,
        retries: 0,
        fetch: (async () => oversized) as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'max_size_exceeded');

    expect(() => parseRdapJson(Buffer.from('not-json'), { server: 'https://rdap.example/' })).toThrow();
    expect(() => parseRdapJson(Buffer.from('[1,2,3]'), { server: 'https://rdap.example/' })).toThrow();
  });

  it('follows safe RDAP redirects, strips cross-origin credentials, and refuses unsafe redirects', async () => {
    const seenHeaders: Array<Record<string, string>> = [];
    const safeRedirectFetch = vi.fn(async (url: string, init?: RequestInit) => {
      seenHeaders.push({ ...(init?.headers as Record<string, string>) });
      if (url === 'https://rdap.example/domain/example.com') {
        return new Response(null, {
          status: 302,
          headers: { location: 'https://rdap.authoritative.example/domain/example.com' },
        });
      }
      return new Response(JSON.stringify({ objectClassName: 'domain', ldhName: 'example.com' }), {
        status: 200,
        headers: { 'content-type': 'application/rdap+json' },
      });
    });

    const ok = await rdapHttp('example.com', {
      baseUrl: 'https://rdap.example/',
      headers: {
        Authorization: 'Bearer secret-token',
        Cookie: 'session=abc',
        'X-Custom': 'keep',
      },
      retries: 0,
      fetch: safeRedirectFetch as unknown as typeof fetch,
    });
    expect(ok.url).toBe('https://rdap.authoritative.example/domain/example.com');
    expect(safeRedirectFetch).toHaveBeenCalledTimes(2);
    expect(seenHeaders[0]?.['Authorization']).toBe('Bearer secret-token');
    expect(seenHeaders[1]?.['Authorization']).toBeUndefined();
    expect(seenHeaders[1]?.['Cookie']).toBeUndefined();
    expect(seenHeaders[1]?.['X-Custom']).toBe('keep');

    const unsafeRedirectFetch = vi.fn(async () => {
      return new Response(null, {
        status: 302,
        headers: { location: 'http://169.254.169.254/latest/meta-data/' },
      });
    });

    await expect(
      rdapHttp('example.com', {
        baseUrl: 'https://rdap.example/',
        retries: 2,
        fetch: unsafeRedirectFetch as unknown as typeof fetch,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'rdap_unavailable');
    expect(unsafeRedirectFetch).toHaveBeenCalledTimes(1);
  });
});
