import { isWhoisError, mapToWhoisError, type WhoisErrorCode } from '../errors.js';

export type JitterMode = 'none' | 'full' | 'equal' | 'decorrelated';

export interface RetryContext {
  readonly attempt: number;
  readonly maxAttempts: number;
  readonly error: unknown;
  readonly delayMs: number;
}

export interface RetryHookResult {
  readonly skip?: boolean;
  readonly delayMs?: number;
}

export interface RetryOptions {
  /** Total attempts including the first try (default: 3) */
  readonly maxAttempts?: number;
  readonly baseDelayMs?: number;
  readonly maxDelayMs?: number;
  readonly backoffFactor?: number;
  readonly jitter?: JitterMode;
  readonly totalTimeoutMs?: number;
  readonly signal?: AbortSignal;
  readonly shouldRetry?: (error: unknown, attempt: number) => boolean;
  readonly onRetry?: (context: RetryContext) => RetryHookResult | void;
  readonly random?: () => number;
}

const RETRYABLE_WHOIS_CODES = new Set<WhoisErrorCode>([
  'timeout',
  'connect_timeout',
  'response_timeout',
  'transport_failure',
  'rdap_timeout',
  'rate_limited',
]);

const NON_RETRYABLE_WHOIS_CODES = new Set<WhoisErrorCode>([
  'invalid_query',
  'aborted',
  'referral_limit',
  'rdap_not_found',
  'rdap_unavailable',
  'retry_exhausted',
  'max_size_exceeded',
]);

const RETRYABLE_HTTP_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);
const NON_RETRYABLE_HTTP_STATUSES = new Set([400, 401, 403, 404, 409, 410, 422]);

const RETRYABLE_NODE_CODES = new Set([
  'ECONNRESET',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EPIPE',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'ESOCKETTIMEDOUT',
]);

const NON_RETRYABLE_NODE_CODES = new Set(['EINVAL', 'EPROTO', 'EACCES', 'ENOENT', 'ABORT_ERR']);

export function isRetryableError(error: unknown): boolean {
  if (isWhoisError(error)) {
    if (error.statusCode !== undefined) {
      if (RETRYABLE_HTTP_STATUSES.has(error.statusCode)) return true;
      if (NON_RETRYABLE_HTTP_STATUSES.has(error.statusCode)) return false;
    }
    if (RETRYABLE_WHOIS_CODES.has(error.code)) return true;
    if (NON_RETRYABLE_WHOIS_CODES.has(error.code)) return false;
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return false;
  }

  if (typeof error === 'object' && error !== null) {
    const status =
      'status' in error && typeof (error as { status?: unknown }).status === 'number'
        ? (error as { status: number }).status
        : 'statusCode' in error && typeof (error as { statusCode?: unknown }).statusCode === 'number'
          ? (error as { statusCode: number }).statusCode
          : undefined;
    if (status !== undefined) {
      if (RETRYABLE_HTTP_STATUSES.has(status)) return true;
      if (NON_RETRYABLE_HTTP_STATUSES.has(status)) return false;
    }

    const code =
      'code' in error && typeof (error as { code?: unknown }).code === 'string'
        ? (error as { code: string }).code
        : undefined;
    if (code !== undefined) {
      if (RETRYABLE_NODE_CODES.has(code)) return true;
      if (NON_RETRYABLE_NODE_CODES.has(code)) return false;
    }
  }

  if (error instanceof Error && error.name === 'TimeoutError') {
    return true;
  }

  return false;
}

export function computeBackoffDelay(
  attempt: number,
  options: {
    readonly baseDelayMs: number;
    readonly maxDelayMs: number;
    readonly backoffFactor: number;
    readonly jitter: JitterMode;
    readonly prevDelayMs: number;
    readonly random: () => number;
  },
): number {
  const { baseDelayMs, maxDelayMs, backoffFactor, jitter, prevDelayMs, random } = options;
  const raw = Math.min(maxDelayMs, baseDelayMs * Math.pow(backoffFactor, Math.max(0, attempt - 1)));

  switch (jitter) {
    case 'none':
      return Math.round(raw);
    case 'full':
      return Math.round(random() * raw);
    case 'equal':
      return Math.round(raw / 2 + random() * (raw / 2));
    case 'decorrelated': {
      const upper = Math.max(baseDelayMs, prevDelayMs * backoffFactor);
      const next = baseDelayMs + random() * (upper - baseDelayMs);
      return Math.round(Math.min(maxDelayMs, next));
    }
  }
}

function sleepWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    if (signal?.aborted) {
      return Promise.reject(
        mapToWhoisError(signal.reason ?? new DOMException('Operation aborted', 'AbortError'), 'aborted'),
      );
    }
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(
        mapToWhoisError(signal.reason ?? new DOMException('Operation aborted', 'AbortError'), 'aborted'),
      );
      return;
    }

    const onAbort = (): void => {
      clearTimeout(timer);
      reject(
        mapToWhoisError(signal?.reason ?? new DOMException('Operation aborted', 'AbortError'), 'aborted'),
      );
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    timer.unref?.();

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export interface RetryExecutionResult<T> {
  readonly value: T;
  readonly attempts: number;
}

export async function retry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<RetryExecutionResult<T>> {
  const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
  const baseDelayMs = options.baseDelayMs ?? 250;
  const maxDelayMs = options.maxDelayMs ?? 30_000;
  const backoffFactor = options.backoffFactor ?? 2;
  const jitter: JitterMode = options.jitter ?? 'full';
  const random = options.random ?? Math.random;
  const startedAt = Date.now();
  let prevDelayMs = baseDelayMs;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (options.signal?.aborted) {
      throw mapToWhoisError(
        options.signal.reason ?? new DOMException('Operation aborted', 'AbortError'),
        'aborted',
      );
    }

    try {
      const value = await operation(attempt);
      return { value, attempts: attempt };
    } catch (error) {
      if (attempt >= maxAttempts) {
        throw error;
      }

      if (options.signal?.aborted) {
        throw mapToWhoisError(
          options.signal.reason ?? new DOMException('Operation aborted', 'AbortError'),
          'aborted',
        );
      }

      const canRetry = options.shouldRetry
        ? options.shouldRetry(error, attempt)
        : isRetryableError(error);
      if (!canRetry) {
        throw error;
      }

      let delayMs = computeBackoffDelay(attempt, {
        baseDelayMs,
        maxDelayMs,
        backoffFactor,
        jitter,
        prevDelayMs,
        random,
      });

      if (isWhoisError(error) && error.retryAfterMs !== undefined) {
        delayMs = Math.max(0, error.retryAfterMs);
      }

      const hookResult = options.onRetry?.({
        attempt,
        maxAttempts,
        error,
        delayMs,
      });

      if (hookResult?.skip) {
        throw error;
      }
      if (hookResult?.delayMs !== undefined) {
        delayMs = Math.max(0, hookResult.delayMs);
      }

      if (options.totalTimeoutMs !== undefined) {
        const remaining = options.totalTimeoutMs - (Date.now() - startedAt);
        if (remaining <= 0) {
          throw error;
        }
        delayMs = Math.min(delayMs, remaining);
      }

      prevDelayMs = delayMs;
      await sleepWithSignal(delayMs, options.signal);
    }
  }

  /* istanbul ignore next */
  throw new Error('Retry loop exited unexpectedly');
}
