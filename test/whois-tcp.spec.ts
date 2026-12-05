import { EventEmitter } from 'node:events';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isWhoisError } from '../src/errors.js';

interface ScriptStep {
  connectDelayMs?: number;
  chunks?: Array<{ data: Buffer | string; delayMs?: number }>;
  errorAfterConnect?: NodeJS.ErrnoException;
  errorBeforeConnect?: NodeJS.ErrnoException;
  neverConnect?: boolean;
  neverEnd?: boolean;
  earlyClose?: boolean;
}

const scriptQueue: ScriptStep[] = [];
const writtenQueries: Array<{ host: string; port: number; payload: string }> = [];

class FakeSocket extends EventEmitter {
  public destroyed = false;
  private readonly host: string;
  private readonly port: number;
  private readonly timers: Array<ReturnType<typeof setTimeout>> = [];

  public constructor(host: string, port: number, step: ScriptStep) {
    super();
    this.host = host;
    this.port = port;

    if (step.neverConnect) {
      return;
    }

    const schedule = (fn: () => void, ms: number): void => {
      const t = setTimeout(() => {
        if (!this.destroyed) fn();
      }, ms);
      this.timers.push(t);
    };

    if (step.errorBeforeConnect) {
      schedule(() => {
        this.emit('error', step.errorBeforeConnect);
        this.emit('close', true);
      }, step.connectDelayMs ?? 1);
      return;
    }

    schedule(() => {
      this.emit('connect');
    }, step.connectDelayMs ?? 1);

    this.on('__written', () => {
      if (step.errorAfterConnect) {
        schedule(() => {
          this.emit('error', step.errorAfterConnect);
          this.emit('close', true);
        }, 2);
        return;
      }

      let elapsed = 2;
      for (const chunk of step.chunks ?? []) {
        elapsed += chunk.delayMs ?? 1;
        schedule(() => {
          this.emit('data', Buffer.isBuffer(chunk.data) ? chunk.data : Buffer.from(chunk.data));
        }, elapsed);
      }

      if (!step.neverEnd) {
        schedule(() => {
          if (step.earlyClose) {
            this.emit('close', false);
          } else {
            this.emit('end');
            this.emit('close', false);
          }
        }, elapsed + 2);
      }
    });
  }

  public setNoDelay(): this {
    return this;
  }

  public setKeepAlive(): this {
    return this;
  }

  public write(payload: string, _enc?: string, cb?: (err?: Error) => void): boolean {
    writtenQueries.push({ host: this.host, port: this.port, payload });
    cb?.();
    this.emit('__written');
    return true;
  }

  public destroy(): this {
    this.destroyed = true;
    for (const t of this.timers) clearTimeout(t);
    this.timers.length = 0;
    return this;
  }
}

vi.mock('node:dns', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:dns')>();
  return {
    ...actual,
    lookup: vi.fn((hostname: string, opts: unknown, cb?: unknown) => {
      const callback = (typeof opts === 'function' ? opts : cb) as (
        err: NodeJS.ErrnoException | null,
        address: string | Array<{ address: string; family: number }>,
        family: number,
      ) => void;
      const isAll = typeof opts === 'object' && opts !== null && (opts as { all?: boolean }).all;
      if (hostname === 'private-dns.example') {
        callback(null, isAll ? [{ address: '169.254.169.254', family: 4 }] : '169.254.169.254', 4);
        return;
      }
      callback(null, isAll ? [{ address: '93.184.216.34', family: 4 }] : '93.184.216.34', 4);
    }),
  };
});

vi.mock('node:net', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:net')>();
  return {
    ...actual,
    createConnection: vi.fn(
      (opts: { host?: string; port?: number; lookup?: (...args: unknown[]) => void }) => {
        const step = scriptQueue.shift();
        if (!step) {
          throw new Error(`Unexpected TCP connection to ${opts.host}:${opts.port}`);
        }
        const socket = new FakeSocket(opts.host ?? 'localhost', opts.port ?? 43, step);
        if (opts.lookup && opts.host) {
          opts.lookup(opts.host, { all: true }, (err: Error | null) => {
            if (err) {
              setTimeout(() => {
                if (!socket.destroyed) socket.emit('error', err);
              }, 0);
            }
          });
        }
        return socket;
      },
    ),
  };
});

import { whoisTcp } from '../src/transport/whois-tcp.js';

describe('transport/whois-tcp', () => {
  beforeEach(() => {
    scriptQueue.length = 0;
    writtenQueries.length = 0;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('assembles multi-chunk responses and parses referrals', async () => {
    scriptQueue.push({
      chunks: [
        { data: 'Domain Name: EXAMPLE.COM\r\n' },
        { data: 'Registrar WHOIS Server: whois.registrar.example\r\n' },
      ],
    });

    const result = await whoisTcp({
      host: 'whois.verisign-grs.com',
      query: 'domain example.com',
    });

    expect(writtenQueries).toEqual([
      { host: 'whois.verisign-grs.com', port: 43, payload: 'domain example.com\r\n' },
    ]);
    expect(result.buffer.toString('utf8')).toContain('Domain Name: EXAMPLE.COM');
    expect(result.referralHost).toBe('whois.registrar.example');
    expect(result.truncated).toBe(false);
    expect(result.attempts).toBe(1);
  });

  it('resolves partial buffer cleanly on early server close', async () => {
    scriptQueue.push({
      chunks: [{ data: 'Partial WHOIS response\r\n' }],
      earlyClose: true,
    });

    const res = await whoisTcp({ host: 'whois.example.com', query: 'example.com', retries: 0 });
    expect(res.buffer.toString('utf8')).toBe('Partial WHOIS response\r\n');
    expect(res.truncated).toBe(false);
  });

  it('retries transient TCP errors (ECONNRESET) and succeeds on retry', async () => {
    const resetErr: NodeJS.ErrnoException = Object.assign(new Error('socket hang up'), {
      code: 'ECONNRESET',
    });
    scriptQueue.push({ errorAfterConnect: resetErr });
    scriptQueue.push({ chunks: [{ data: 'Domain Name: RETRIED.COM\r\n' }] });

    const res = await whoisTcp({
      host: 'whois.verisign-grs.com',
      query: 'retried.com',
      retries: 2,
      backoffMs: 1,
    });

    expect(res.attempts).toBe(2);
    expect(res.buffer.toString('utf8')).toContain('RETRIED.COM');
  });

  it('distinguishes connect_timeout from response_timeout', async () => {
    scriptQueue.push({ neverConnect: true });
    await expect(
      whoisTcp({
        host: 'whois.slow.example',
        query: 'example.com',
        connectTimeoutMs: 25,
        retries: 0,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'connect_timeout');

    scriptQueue.push({ chunks: [{ data: 'first chunk' }], neverEnd: true });
    await expect(
      whoisTcp({
        host: 'whois.stalled.example',
        query: 'example.com',
        connectTimeoutMs: 50,
        responseTimeoutMs: 25,
        retries: 0,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'response_timeout');
  });

  it('enforces maxBytes in both strict error and truncate modes without retrying', async () => {
    scriptQueue.push({ chunks: [{ data: '0123456789ABCDEF' }] });
    await expect(
      whoisTcp({
        host: 'whois.big.example',
        query: 'big.com',
        maxBytes: 8,
        retries: 2,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'max_size_exceeded');
    expect(writtenQueries).toHaveLength(1);

    scriptQueue.push({ chunks: [{ data: '0123456789ABCDEF' }] });
    const truncated = await whoisTcp({
      host: 'whois.big.example',
      query: 'big.com',
      maxBytes: 8,
      truncateOnMaxBytes: true,
    });
    expect(truncated.truncated).toBe(true);
    expect(truncated.buffer.toString('utf8')).toBe('01234567');
  });

  it('aborts promptly when AbortSignal fires and does not retry', async () => {
    const controller = new AbortController();
    scriptQueue.push({ neverConnect: true });
    setTimeout(() => controller.abort(), 10);

    await expect(
      whoisTcp({
        host: 'whois.abort.example',
        query: 'abort.com',
        connectTimeoutMs: 5000,
        retries: 2,
        signal: controller.signal,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'aborted');
  });

  it('rejects queries containing CR or LF characters before opening a socket', async () => {
    await expect(
      whoisTcp({ host: 'whois.example.com', query: 'example.com\r\nFLUSHALL' }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'invalid_query');
    expect(writtenQueries).toHaveLength(0);
  });

  it('blocks non-public DNS targets when blockPrivateIps is enabled', async () => {
    scriptQueue.push({ neverConnect: true });
    await expect(
      whoisTcp({
        host: 'private-dns.example',
        query: 'example.com',
        blockPrivateIps: true,
        retries: 2,
      }),
    ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'invalid_query');

    scriptQueue.push({ chunks: [{ data: 'Domain Name: PUBLIC.COM\r\n' }] });
    const ok = await whoisTcp({
      host: 'public-dns.example',
      query: 'public.com',
      blockPrivateIps: true,
      retries: 0,
    });
    expect(ok.buffer.toString('utf8')).toContain('PUBLIC.COM');
  });
});
