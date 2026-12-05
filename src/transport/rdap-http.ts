import {
  createMaxSizeError,
  isWhoisError,
  mapToWhoisError,
  WhoisError,
} from '../errors.js';
import { normalizeQuery, toRdapPath } from '../query/normalize.js';
import { isSafeHttpUrl, resolveServers } from '../query/resolve.js';
import type { NormalizedQuery, RdapHttpOptions, RdapHttpResult } from '../types.js';
import { parseCharsetFromContentType } from '../util/encoding.js';
import { retry } from '../util/retry.js';
import { createTimeoutSignal } from '../util/timeout.js';

const DEFAULT_RDAP_TIMEOUT_MS = 10_000;
const DEFAULT_RDAP_RETRIES = 2;
const DEFAULT_RDAP_MAX_BYTES = 5 * 1024 * 1024;
const MAX_RETRY_AFTER_MS = 60_000;
const MAX_REDIRECTS = 5;
const DEFAULT_RDAP_AGGREGATOR = 'https://rdap.org/';

/** Parses an HTTP Retry-After value (seconds or HTTP-date), capped at 60s. */
export function parseRetryAfterMs(
  headerValue: string | undefined,
  nowMs: number = Date.now(),
): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  if (!trimmed) return undefined;

  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Math.min(MAX_RETRY_AFTER_MS, Math.max(0, seconds * 1000));
  }

  const timestamp = Date.parse(trimmed);
  if (!Number.isNaN(timestamp)) {
    const delta = Math.max(0, timestamp - nowMs);
    return Math.min(MAX_RETRY_AFTER_MS, delta);
  }

  return undefined;
}

export function resolveRdapUrl(
  queryOrNormalized: string | NormalizedQuery,
  options?: { readonly url?: string; readonly baseUrl?: string },
): string {
  if (options?.url) {
    return options.url;
  }

  const normalized =
    typeof queryOrNormalized === 'string' ? normalizeQuery(queryOrNormalized) : queryOrNormalized;
  const path = toRdapPath(normalized);

  let base = options?.baseUrl;
  if (!base) {
    const servers = resolveServers(normalized);
    base = servers.rdapBaseUrls[0] ?? DEFAULT_RDAP_AGGREGATOR;
  }

  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path}`;
}

function normalizeHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    result[lower] = result[lower] !== undefined ? `${result[lower]}, ${value}` : value;
  });
  return result;
}

async function readBoundedResponseBuffer(
  response: Response,
  maxBytes: number,
  url: string,
  attempt: number,
): Promise<Buffer> {
  const contentLengthHeader = response.headers.get('content-length');
  if (contentLengthHeader && /^\d+$/.test(contentLengthHeader.trim())) {
    if (Number(contentLengthHeader.trim()) > maxBytes) {
      await response.body?.cancel().catch(() => {});
      throw createMaxSizeError(maxBytes, url, attempt);
    }
  }

  if (!response.body) {
    const arrayBuf = await response.arrayBuffer();
    if (arrayBuf.byteLength > maxBytes) {
      throw createMaxSizeError(maxBytes, url, attempt);
    }
    return Buffer.from(arrayBuf);
  }

  const reader = response.body.getReader() as unknown as {
    read: () => Promise<{ done: boolean; value?: Uint8Array }>;
    cancel: () => Promise<void>;
    releaseLock: () => void;
  };
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    for (;;) {
      const result = await reader.read();
      if (result.done) break;
      const chunk = result.value;
      if (!chunk) continue;

      totalBytes += chunk.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        throw createMaxSizeError(maxBytes, url, attempt);
      }
      chunks.push(chunk);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, totalBytes);
}

/** Fetches an RDAP endpoint over HTTP and returns the raw Buffer plus normalized headers. */
export async function rdapHttp(
  queryOrNormalized: string | NormalizedQuery,
  options: RdapHttpOptions = {},
): Promise<RdapHttpResult> {
  const url = resolveRdapUrl(queryOrNormalized, {
    ...(options.url !== undefined && { url: options.url }),
    ...(options.baseUrl !== undefined && { baseUrl: options.baseUrl }),
  });

  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    throw new WhoisError('rdap_unavailable', 'Global fetch API is not available in this runtime', {
      server: url,
    });
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_RDAP_TIMEOUT_MS;
  const maxAttempts = Math.max(1, (options.retries ?? DEFAULT_RDAP_RETRIES) + 1);
  const maxBytes = options.maxBytes ?? DEFAULT_RDAP_MAX_BYTES;
  const startedAt = Date.now();

  const headers: Record<string, string> = {
    Accept: 'application/rdap+json, application/json;q=0.9',
    ...options.headers,
  };

  const { value, attempts } = await retry(
    async (attempt) => {
      const timeoutHandle = createTimeoutSignal(timeoutMs, options.signal);

      try {
        let currentUrl = url;
        let requestHeaders: Record<string, string> = { ...headers };
        let response: Response | undefined;

        for (let redirects = 0; ; redirects++) {
          response = await fetchImpl(currentUrl, {
            method: 'GET',
            headers: requestHeaders,
            redirect: 'manual',
            signal: timeoutHandle.signal,
          });

          if (response.status >= 300 && response.status < 400) {
            const location = response.headers.get('location');
            if (!location) break;
            await response.body?.cancel().catch(() => {});

            if (redirects >= MAX_REDIRECTS) {
              throw new WhoisError(
                'rdap_unavailable',
                `RDAP exceeded maximum redirects (${MAX_REDIRECTS}) at ${currentUrl}`,
                { server: currentUrl, attempt, statusCode: response.status },
              );
            }

            let nextUrl: string;
            try {
              nextUrl = new URL(location, currentUrl).toString();
            } catch {
              throw new WhoisError(
                'rdap_unavailable',
                `RDAP returned invalid redirect URL: ${location}`,
                { server: currentUrl, attempt, statusCode: response.status },
              );
            }

            const safeNext = isSafeHttpUrl(nextUrl);
            if (!safeNext) {
              throw new WhoisError(
                'rdap_unavailable',
                `Refused unsafe RDAP redirect target: ${nextUrl}`,
                { server: nextUrl, attempt, statusCode: response.status },
              );
            }

            // Strip credential headers when crossing origins (matches Fetch redirect: 'follow')
            if (safeNext.origin !== new URL(currentUrl).origin) {
              const filtered: Record<string, string> = {};
              for (const [k, v] of Object.entries(requestHeaders)) {
                const lower = k.toLowerCase();
                if (
                  lower === 'authorization' ||
                  lower === 'proxy-authorization' ||
                  lower === 'cookie'
                ) {
                  continue;
                }
                filtered[k] = v;
              }
              requestHeaders = filtered;
            }

            currentUrl = nextUrl;
            continue;
          }

          break;
        }

        const normalizedHeaders = normalizeHeaders(response.headers);
        const finalUrl = response.url || currentUrl;

        if (response.status === 404) {
          await response.body?.cancel().catch(() => {});
          throw new WhoisError('rdap_not_found', `RDAP resource not found (HTTP 404) at ${finalUrl}`, {
            server: finalUrl,
            attempt,
            statusCode: 404,
          });
        }

        if (response.status === 429) {
          await response.body?.cancel().catch(() => {});
          const retryAfterMs = parseRetryAfterMs(normalizedHeaders['retry-after']);
          throw new WhoisError('rate_limited', `RDAP rate limited (HTTP 429) at ${finalUrl}`, {
            server: finalUrl,
            attempt,
            statusCode: 429,
            ...(retryAfterMs !== undefined && { retryAfterMs }),
          });
        }

        if (response.status >= 500) {
          await response.body?.cancel().catch(() => {});
          throw new WhoisError(
            'transport_failure',
            `RDAP server error (HTTP ${response.status}) at ${finalUrl}`,
            {
              server: finalUrl,
              attempt,
              statusCode: response.status,
            },
          );
        }

        if (!response.ok) {
          await response.body?.cancel().catch(() => {});
          throw new WhoisError(
            'transport_failure',
            `RDAP request failed (HTTP ${response.status}) at ${finalUrl}`,
            {
              server: finalUrl,
              attempt,
              statusCode: response.status,
            },
          );
        }

        const buffer = await readBoundedResponseBuffer(response, maxBytes, finalUrl, attempt);
        const charsetFromHeader = parseCharsetFromContentType(normalizedHeaders['content-type']);

        return {
          buffer,
          status: response.status,
          url: finalUrl,
          headers: normalizedHeaders,
          ...(charsetFromHeader !== undefined && { charsetFromHeader }),
        };
      } catch (error) {
        if (isWhoisError(error)) {
          throw error;
        }
        if (options.signal?.aborted) {
          throw mapToWhoisError(options.signal.reason ?? error, 'aborted', {
            server: url,
            attempt,
          });
        }
        if (timeoutHandle.didTimeout()) {
          throw new WhoisError('rdap_timeout', `RDAP request timed out after ${timeoutMs}ms`, {
            server: url,
            attempt,
            cause: error,
          });
        }
        throw mapToWhoisError(error, 'transport_failure', { server: url, attempt });
      } finally {
        timeoutHandle.clear();
      }
    },
    {
      maxAttempts,
      baseDelayMs: 250,
      jitter: 'full',
      ...(options.signal !== undefined && { signal: options.signal }),
    },
  );

  return {
    ...value,
    elapsedMs: Date.now() - startedAt,
    attempts,
  };
}
