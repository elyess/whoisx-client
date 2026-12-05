import { lookup as dnsLookup } from 'node:dns';
import { createConnection, type LookupFunction, type NetConnectOpts, type Socket } from 'node:net';

import {
  createMaxSizeError,
  createTimeoutError,
  isWhoisError,
  mapToWhoisError,
  WhoisError,
} from '../errors.js';
import { isPublicUnicastIp } from '../query/resolve.js';
import type { WhoisTcpOptions, WhoisTcpResult } from '../types.js';
import { retry } from '../util/retry.js';

import { parseReferral } from './referral.js';

const DEFAULT_WHOIS_PORT = 43;
const DEFAULT_CONNECT_TIMEOUT_MS = 5_000;
const DEFAULT_RESPONSE_TIMEOUT_MS = 10_000;
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024; // 2 MiB
const DEFAULT_RETRIES = 2;
const DEFAULT_BACKOFF_MS = 250;
const DEFAULT_TERMINATOR = '\r\n';

interface SingleAttemptResult {
  readonly buffer: Buffer;
  readonly truncated: boolean;
}

function executeSingleTcpAttempt(
  options: {
    readonly host: string;
    readonly port: number;
    readonly query: string;
    readonly connectTimeoutMs: number;
    readonly responseTimeoutMs: number;
    readonly maxBytes: number;
    readonly truncateOnMaxBytes: boolean;
    readonly queryTerminator: string;
    readonly bindAddress?: string;
    readonly blockPrivateIps: boolean;
    readonly signal?: AbortSignal;
  },
  attempt: number,
): Promise<SingleAttemptResult> {
  return new Promise<SingleAttemptResult>((resolve, reject) => {
    if (options.signal?.aborted) {
      reject(
        mapToWhoisError(
          options.signal.reason ?? new DOMException('Operation aborted', 'AbortError'),
          'aborted',
          { server: options.host, attempt },
        ),
      );
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let truncated = false;
    let connected = false;
    let settled = false;
    let connectTimer: ReturnType<typeof setTimeout> | undefined;
    let responseTimer: ReturnType<typeof setTimeout> | undefined;

    const safeLookup: LookupFunction = (hostname, opts, cb) => {
      dnsLookup(hostname, opts, (err, address, family) => {
        if (err) {
          cb(err, address as never, family);
          return;
        }
        if (Array.isArray(address)) {
          const blocked = address.find((entry) => !isPublicUnicastIp(entry.address));
          if (blocked) {
            cb(
              new WhoisError(
                'invalid_query',
                `Refused connection to non-public IP address ${blocked.address} for ${hostname}`,
                { server: hostname, attempt },
              ),
              address as never,
              family,
            );
            return;
          }
          cb(null, address as never, family);
          return;
        }
        if (!isPublicUnicastIp(address)) {
          cb(
            new WhoisError(
              'invalid_query',
              `Refused connection to non-public IP address ${address} for ${hostname}`,
              { server: hostname, attempt },
            ),
            address,
            family,
          );
          return;
        }
        cb(null, address, family);
      });
    };

    const connectOpts: NetConnectOpts = {
      host: options.host,
      port: options.port,
      ...(options.bindAddress !== undefined && { localAddress: options.bindAddress }),
      ...(options.blockPrivateIps && { lookup: safeLookup }),
    };

    let socket: Socket;
    try {
      socket = createConnection(connectOpts);
    } catch (error) {
      reject(mapToWhoisError(error, 'transport_failure', { server: options.host, attempt }));
      return;
    }

    const cleanup = (): void => {
      if (connectTimer !== undefined) {
        clearTimeout(connectTimer);
        connectTimer = undefined;
      }
      if (responseTimer !== undefined) {
        clearTimeout(responseTimer);
        responseTimer = undefined;
      }
      options.signal?.removeEventListener('abort', onAbort);
    };

    const finishResolve = (): void => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        buffer: Buffer.concat(chunks, totalBytes),
        truncated,
      });
    };

    const finishReject = (error: WhoisError): void => {
      if (settled) return;
      settled = true;
      cleanup();
      if (!socket.destroyed) {
        socket.destroy();
      }
      reject(error);
    };

    const resetResponseTimer = (): void => {
      if (responseTimer !== undefined) {
        clearTimeout(responseTimer);
      }
      responseTimer = setTimeout(() => {
        finishReject(
          createTimeoutError('response', options.responseTimeoutMs, options.host, attempt),
        );
      }, options.responseTimeoutMs);
      responseTimer.unref?.();
    };

    const onAbort = (): void => {
      finishReject(
        mapToWhoisError(
          options.signal?.reason ?? new DOMException('Operation aborted', 'AbortError'),
          'aborted',
          { server: options.host, attempt },
        ),
      );
    };

    options.signal?.addEventListener('abort', onAbort, { once: true });

    connectTimer = setTimeout(() => {
      finishReject(createTimeoutError('connect', options.connectTimeoutMs, options.host, attempt));
    }, options.connectTimeoutMs);
    connectTimer.unref?.();

    socket.once('connect', () => {
      if (settled) return;
      connected = true;
      if (connectTimer !== undefined) {
        clearTimeout(connectTimer);
        connectTimer = undefined;
      }

      socket.setNoDelay?.(true);
      socket.setKeepAlive?.(true);
      resetResponseTimer();

      const payload = `${options.query}${options.queryTerminator}`;
      socket.write(payload, 'utf8', (writeErr) => {
        if (writeErr && !settled) {
          finishReject(
            mapToWhoisError(writeErr, 'transport_failure', { server: options.host, attempt }),
          );
        }
      });
    });

    socket.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
      resetResponseTimer();

      if (totalBytes + buf.length > options.maxBytes) {
        if (options.truncateOnMaxBytes) {
          const remaining = options.maxBytes - totalBytes;
          if (remaining > 0) {
            chunks.push(buf.subarray(0, remaining));
            totalBytes += remaining;
          }
          truncated = true;
          if (!socket.destroyed) {
            socket.destroy();
          }
          finishResolve();
          return;
        }

        finishReject(createMaxSizeError(options.maxBytes, options.host, attempt));
        return;
      }

      chunks.push(buf);
      totalBytes += buf.length;
    });

    socket.once('end', () => {
      finishResolve();
    });

    socket.once('close', (hadError: boolean) => {
      if (settled) return;
      if (!hadError && connected) {
        finishResolve();
      } else if (!hadError && !connected) {
        finishReject(
          new WhoisError('transport_failure', 'Connection closed before establishing session', {
            server: options.host,
            attempt,
          }),
        );
      }
    });

    socket.once('error', (err: Error) => {
      if (settled) return;
      const mapped = isWhoisError(err)
        ? err
        : mapToWhoisError(err, 'transport_failure', { server: options.host, attempt });
      finishReject(mapped);
    });
  });
}

/** Sends a WHOIS query over TCP (RFC 3912) and returns the raw Buffer plus parsed referral. */
export async function whoisTcp(options: WhoisTcpOptions): Promise<WhoisTcpResult> {
  const host = options.host.trim();
  if (!host) {
    throw new WhoisError('invalid_query', 'WHOIS host must be a non-empty hostname');
  }
  if (/[\r\n]/.test(options.query)) {
    throw new WhoisError('invalid_query', 'WHOIS query must not contain CR or LF characters');
  }

  const port = options.port ?? DEFAULT_WHOIS_PORT;
  const connectTimeoutMs = options.connectTimeoutMs ?? DEFAULT_CONNECT_TIMEOUT_MS;
  const responseTimeoutMs = options.responseTimeoutMs ?? DEFAULT_RESPONSE_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const truncateOnMaxBytes = options.truncateOnMaxBytes ?? false;
  const maxAttempts = Math.max(1, (options.retries ?? DEFAULT_RETRIES) + 1);
  const backoffMs = options.backoffMs ?? DEFAULT_BACKOFF_MS;
  const queryTerminator = options.queryTerminator ?? DEFAULT_TERMINATOR;
  const blockPrivateIps = options.blockPrivateIps ?? false;

  const startedAt = Date.now();

  const { value, attempts } = await retry(
    (attempt) =>
      executeSingleTcpAttempt(
        {
          host,
          port,
          query: options.query,
          connectTimeoutMs,
          responseTimeoutMs,
          maxBytes,
          truncateOnMaxBytes,
          queryTerminator,
          blockPrivateIps,
          ...(options.bindAddress !== undefined && { bindAddress: options.bindAddress }),
          ...(options.signal !== undefined && { signal: options.signal }),
        },
        attempt,
      ),
    {
      maxAttempts,
      baseDelayMs: backoffMs,
      jitter: 'full',
      ...(options.signal !== undefined && { signal: options.signal }),
    },
  );

  const elapsedMs = Date.now() - startedAt;
  const referral = parseReferral(value.buffer, host);

  return {
    buffer: value.buffer,
    elapsedMs,
    referral,
    referralHost: referral?.host ?? null,
    truncated: value.truncated,
    remote: { host, port },
    attempts,
  };
}
