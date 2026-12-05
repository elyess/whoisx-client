import { beforeEach, describe, expect, it, vi } from 'vitest';

import { isWhoisError, WhoisError } from '../src/errors.js';
import type { WhoisTcpOptions, WhoisTcpResult } from '../src/types.js';

const tcpMock = vi.fn<(opts: WhoisTcpOptions) => Promise<WhoisTcpResult>>();

vi.mock('../src/transport/whois-tcp.js', () => ({
  whoisTcp: (opts: WhoisTcpOptions) => tcpMock(opts),
}));

import {
  lookup,
  lookupAsn,
  lookupDomain,
  lookupDomains,
  lookupIp,
  lookupMany,
} from '../src/lookup.js';
import { parseReferral } from '../src/transport/referral.js';

function makeTcpResult(host: string, text: string, port = 43): WhoisTcpResult {
  const buffer = Buffer.from(text, 'utf8');
  const referral = parseReferral(buffer, host);
  return {
    buffer,
    elapsedMs: 5,
    referral,
    referralHost: referral?.host ?? null,
    truncated: false,
    remote: { host, port },
    attempts: 1,
  };
}

describe('lookup orchestrator', () => {
  beforeEach(() => {
    tcpMock.mockReset();
  });

  it('uses RDAP first and returns structured RDAP data + UTF-8 raw text', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            objectClassName: 'domain',
            ldhName: 'example.com',
            rdapConformance: ['rdap_level_0'],
            status: ['active'],
          }),
          { status: 200, headers: { 'content-type': 'application/rdap+json' } },
        ),
    );

    const res = await lookupDomain('EXAMPLE.COM.', {
      offline: true,
      rdap: { fetch: fetchMock as unknown as typeof fetch },
    });

    expect(res.protocol).toBe('rdap');
    expect(res.normalizedQuery).toBe('example.com');
    expect(res.tld).toBe('com');
    expect(res.encoding).toBe('utf-8');
    expect(res.rdap?.ldhName).toBe('example.com');
    expect(res.raw).toContain('Domain Name: EXAMPLE.COM');
    expect(res.meta.rdapConformance).toEqual(['rdap_level_0']);
    expect(res.meta.hops).toHaveLength(1);
    expect(tcpMock).not.toHaveBeenCalled();
  });

  it('automatically falls back to WHOIS when RDAP returns 404 and records full hop history', async () => {
    const fetch404 = vi.fn(async () => new Response('Not Found', { status: 404 }));
    tcpMock.mockResolvedValueOnce(
      makeTcpResult('whois.verisign-grs.com', 'Domain Name: EXAMPLE.COM\nStatus: ok\n'),
    );

    const res = await lookup('example.com', {
      offline: true,
      rdap: { fetch: fetch404 as unknown as typeof fetch },
    });

    expect(res.protocol).toBe('whois');
    expect(res.source).toBe('whois.verisign-grs.com');
    expect(res.raw).toContain('Domain Name: EXAMPLE.COM');
    expect(res.meta.hops).toHaveLength(2);
    expect(res.meta.hops[0]).toMatchObject({ protocol: 'rdap', status: 'not_found' });
    expect(res.meta.hops[1]).toMatchObject({ protocol: 'whois', status: 'ok' });
  });

  it('respects strict transport: "rdap" without falling back to WHOIS', async () => {
    const fetch404 = vi.fn(async () => new Response('Not Found', { status: 404 }));

    await expect(
      lookupDomain('example.com', {
        transport: 'rdap',
        offline: true,
        rdap: { fetch: fetch404 as unknown as typeof fetch },
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'rdap_not_found');

    expect(tcpMock).not.toHaveBeenCalled();
  });

  it('follows WHOIS referral chains to the actual referred registrar host and formats server queries', async () => {
    tcpMock
      .mockResolvedValueOnce(
        makeTcpResult(
          'whois.verisign-grs.com',
          'Domain Name: EXAMPLE.COM\r\nRegistrar WHOIS Server: whois.registrar.example\r\n',
        ),
      )
      .mockResolvedValueOnce(
        makeTcpResult(
          'whois.registrar.example',
          'Domain Name: EXAMPLE.COM\r\nRegistrant Organization: Example Corp\r\n',
        ),
      );

    const res = await lookupDomain('example.com', { transport: 'whois', offline: true });

    expect(tcpMock).toHaveBeenCalledTimes(2);
    expect(tcpMock.mock.calls[0]?.[0]).toMatchObject({
      host: 'whois.verisign-grs.com',
      query: 'domain example.com',
    });
    expect(tcpMock.mock.calls[1]?.[0]).toMatchObject({
      host: 'whois.registrar.example',
      query: 'example.com',
      blockPrivateIps: true,
    });
    expect(res.source).toBe('whois.registrar.example');
    expect(res.raw).toContain('Registrant Organization: Example Corp');
    expect(res.meta.serverChain).toEqual(['whois.verisign-grs.com', 'whois.registrar.example']);
  });

  it('stops on referral cycles and enforces max follow depth (throwing referral_limit)', async () => {
    // Cycle A -> B -> A resolves gracefully with B's response
    tcpMock
      .mockResolvedValueOnce(
        makeTcpResult('whois.a.example', 'Whois Server: whois.b.example\nData from A\n'),
      )
      .mockResolvedValueOnce(
        makeTcpResult('whois.b.example', 'Whois Server: whois.a.example\nData from B\n'),
      );

    const cycleRes = await lookupDomain('example.com', {
      transport: 'whois',
      whois: { host: 'whois.a.example' },
    });
    expect(cycleRes.source).toBe('whois.b.example');
    expect(tcpMock).toHaveBeenCalledTimes(2);

    // Exceeding follow depth (follow: 1 with A -> B -> C) throws referral_limit
    tcpMock.mockReset();
    tcpMock
      .mockResolvedValueOnce(makeTcpResult('whois.a.example', 'Whois Server: whois.b.example\n'))
      .mockResolvedValueOnce(makeTcpResult('whois.b.example', 'Whois Server: whois.c.example\n'));

    await expect(
      lookupDomain('example.com', {
        transport: 'whois',
        follow: 1,
        whois: { host: 'whois.a.example' },
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'referral_limit');
  });

  it('keeps upstream registry response if downstream registrar referral fails', async () => {
    tcpMock
      .mockResolvedValueOnce(
        makeTcpResult(
          'whois.verisign-grs.com',
          'Domain Name: EXAMPLE.COM\nRegistrar WHOIS Server: whois.down.example\n',
        ),
      )
      .mockRejectedValueOnce(new WhoisError('connect_timeout', 'timed out'));

    const res = await lookupDomain('example.com', { transport: 'whois', offline: true });
    expect(res.source).toBe('whois.verisign-grs.com');
    expect(res.raw).toContain('Domain Name: EXAMPLE.COM');
    expect(res.meta.hops).toHaveLength(2);
    expect(res.meta.hops[1]?.status).toBe('timeout');
  });

  it('supports IPv4, IPv6, CIDR, and ASN lookups and validates typed helper inputs', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('/autnum/13335')) {
        return new Response(
          JSON.stringify({ objectClassName: 'autnum', startAutnum: 13335, name: 'CLOUDFLARENET' }),
          { status: 200, headers: { 'content-type': 'application/rdap+json' } },
        );
      }
      return new Response(
        JSON.stringify({
          objectClassName: 'ip network',
          startAddress: '8.8.8.0',
          endAddress: '8.8.8.255',
          name: 'GOGL',
        }),
        { status: 200, headers: { 'content-type': 'application/rdap+json' } },
      );
    });

    const ipRes = await lookupIp('8.8.8.8', {
      offline: true,
      rdap: { fetch: fetchMock as unknown as typeof fetch },
    });
    expect(ipRes.kind).toBe('ipv4');
    expect(ipRes.raw).toContain('NetRange: 8.8.8.0 - 8.8.8.255');

    const asnRes = await lookupAsn(13335, {
      offline: true,
      rdap: { fetch: fetchMock as unknown as typeof fetch },
    });
    expect(asnRes.kind).toBe('asn');
    expect(asnRes.raw).toContain('ASNumber: AS13335');

    await expect(lookupDomain('8.8.8.8')).rejects.toSatisfy(
      (err: unknown) => isWhoisError(err) && err.code === 'invalid_query',
    );
    await expect(lookupIp('example.com')).rejects.toSatisfy(
      (err: unknown) => isWhoisError(err) && err.code === 'invalid_query',
    );
    await expect(lookupIp('AS13335')).rejects.toSatisfy(
      (err: unknown) => isWhoisError(err) && err.code === 'invalid_query',
    );
    await expect(lookupAsn('example.com')).rejects.toSatisfy(
      (err: unknown) => isWhoisError(err) && err.code === 'invalid_query',
    );
    await expect(lookupDomains(['8.8.8.8'])).rejects.toSatisfy(
      (err: unknown) => isWhoisError(err) && err.code === 'invalid_query',
    );
  });

  it('runs lookupMany with bounded concurrency and preserves order', async () => {
    let active = 0;
    let peak = 0;

    tcpMock.mockImplementation(async (opts) => {
      active++;
      peak = Math.max(peak, active);
      await new Promise((r) => setTimeout(r, 10));
      active--;
      if (opts.query.includes('fail.com')) {
        throw new WhoisError('transport_failure', 'unreachable');
      }
      return makeTcpResult(opts.host, `Domain: ${opts.query}\n`);
    });

    const settled = await lookupMany(['a.com', 'fail.com', 'b.com', 'c.com', 'd.com'], {
      transport: 'whois',
      concurrency: 2,
      offline: true,
    });

    expect(peak).toBeLessThanOrEqual(2);
    expect(settled.map((s) => s.query)).toEqual(['a.com', 'fail.com', 'b.com', 'c.com', 'd.com']);
    expect(settled[0]?.ok).toBe(true);
    expect(settled[1]?.ok).toBe(false);
    expect(settled[4]?.ok).toBe(true);

    // lookupDomains resolves array when all succeed
    const okList = await lookupDomains(['a.com', 'b.com'], {
      transport: 'whois',
      concurrency: 2,
      offline: true,
    });
    expect(okList).toHaveLength(2);

    // lookupDomains rejects when any lookup fails
    await expect(
      lookupDomains(['a.com', 'fail.com'], { transport: 'whois', offline: true }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'transport_failure');

    // NaN concurrency falls back to default concurrency instead of returning empty holes
    const nanBatch = await lookupMany(['a.com'], {
      transport: 'whois',
      concurrency: Number.NaN,
      offline: true,
    });
    expect(nanBatch).toHaveLength(1);
    expect(nanBatch[0]?.ok).toBe(true);
  });

  it('falls back to WHOIS when RDAP hangs under default timeoutMs', async () => {
    const hangingFetch = vi.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const reason: unknown = init.signal?.reason;
            reject(reason instanceof Error ? reason : new DOMException('Aborted', 'AbortError'));
          });
        }),
    );
    tcpMock.mockResolvedValueOnce(
      makeTcpResult('whois.verisign-grs.com', 'Domain Name: EXAMPLE.COM\nStatus: ok\n'),
    );

    const res = await lookupDomain('example.com', {
      offline: true,
      timeoutMs: 120,
      retries: 0,
      rdap: { fetch: hangingFetch as unknown as typeof fetch },
    });

    expect(res.protocol).toBe('whois');
    expect(res.source).toBe('whois.verisign-grs.com');
    expect(res.meta.hops).toHaveLength(2);
    expect(res.meta.hops[0]).toMatchObject({ protocol: 'rdap', status: 'timeout' });
    expect(res.meta.hops[1]).toMatchObject({ protocol: 'whois', status: 'ok' });
  });

  it('allows RDAP retries when explicit rdap.timeoutMs is shorter than overall timeoutMs', async () => {
    let attempts = 0;
    const flakyFetch = vi.fn((_url: unknown, init?: RequestInit) => {
      attempts++;
      if (attempts === 1) {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const reason: unknown = init.signal?.reason;
            reject(reason instanceof Error ? reason : new DOMException('Aborted', 'AbortError'));
          });
        });
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({ objectClassName: 'domain', ldhName: 'example.com', status: ['active'] }),
          { status: 200, headers: { 'content-type': 'application/rdap+json' } },
        ),
      );
    });

    const res = await lookupDomain('example.com', {
      transport: 'rdap',
      offline: true,
      timeoutMs: 1_000,
      retries: 2,
      rdap: { timeoutMs: 30, fetch: flakyFetch as unknown as typeof fetch },
    });

    expect(attempts).toBe(2);
    expect(res.protocol).toBe('rdap');
  });

  it('falls back to RDAP when preferRdap is false and WHOIS fails in auto mode', async () => {
    tcpMock.mockRejectedValueOnce(new WhoisError('connect_timeout', 'WHOIS down'));
    const fetchOk = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ objectClassName: 'domain', ldhName: 'example.com', status: ['active'] }),
          { status: 200, headers: { 'content-type': 'application/rdap+json' } },
        ),
    );

    const res = await lookupDomain('example.com', {
      transport: 'auto',
      preferRdap: false,
      offline: true,
      retries: 0,
      rdap: { fetch: fetchOk as unknown as typeof fetch },
    });

    expect(tcpMock).toHaveBeenCalledTimes(1);
    expect(fetchOk).toHaveBeenCalledTimes(1);
    expect(res.protocol).toBe('rdap');
    expect(res.meta.hops).toHaveLength(2);
    expect(res.meta.hops[0]).toMatchObject({ protocol: 'whois', status: 'timeout' });
    expect(res.meta.hops[1]).toMatchObject({ protocol: 'rdap', status: 'ok' });
  });

  it('does not abort WHOIS phase at responseTimeoutMs when preferRdap is false', async () => {
    tcpMock.mockImplementationOnce(async (opts) => {
      await new Promise((r) => setTimeout(r, 45));
      expect(opts.signal?.aborted).toBe(false);
      return makeTcpResult(opts.host, 'Domain Name: EXAMPLE.COM\nStatus: ok\n');
    });

    const res = await lookupDomain('example.com', {
      transport: 'auto',
      preferRdap: false,
      offline: true,
      timeoutMs: 1_000,
      retries: 2,
      whois: { responseTimeoutMs: 20 },
    });

    expect(res.protocol).toBe('whois');
    expect(tcpMock).toHaveBeenCalledTimes(1);
  });

  it('supports preferRdap: false, follow: 0, and AbortSignal cancellation', async () => {
    const fetchMock = vi.fn();
    tcpMock.mockResolvedValueOnce(
      makeTcpResult(
        'whois.verisign-grs.com',
        'Domain Name: EXAMPLE.COM\nRegistrar WHOIS Server: whois.registrar.example\n',
      ),
    );

    const res = await lookupDomain('example.com', {
      preferRdap: false,
      follow: 0,
      offline: true,
      rdap: { fetch: fetchMock as unknown as typeof fetch },
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(tcpMock).toHaveBeenCalledTimes(1);
    expect(res.source).toBe('whois.verisign-grs.com');

    const controller = new AbortController();
    controller.abort();
    await expect(
      lookupDomain('example.com', { signal: controller.signal, offline: true }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'aborted');
  });
});
