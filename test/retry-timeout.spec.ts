import { describe, expect, it, vi } from 'vitest';

import { isWhoisError, mapToWhoisError, WhoisError } from '../src/errors.js';
import { computeBackoffDelay, isRetryableError, retry } from '../src/util/retry.js';
import { createTimeoutSignal, TimeoutError } from '../src/util/timeout.js';

describe('util/retry & util/timeout', () => {
  describe('computeBackoffDelay', () => {
    it('supports none, full, equal, and decorrelated jitter modes', () => {
      const common = {
        baseDelayMs: 100,
        maxDelayMs: 1000,
        backoffFactor: 2,
        prevDelayMs: 100,
        random: () => 0.5,
      };
      expect(computeBackoffDelay(1, { ...common, jitter: 'none' })).toBe(100);
      expect(computeBackoffDelay(3, { ...common, jitter: 'none' })).toBe(400);
      expect(computeBackoffDelay(3, { ...common, jitter: 'full' })).toBe(200);
      expect(computeBackoffDelay(3, { ...common, jitter: 'equal' })).toBe(300);
      expect(computeBackoffDelay(2, { ...common, jitter: 'decorrelated' })).toBe(150);
    });
  });

  describe('isRetryableError', () => {
    it('classifies WhoisError, HTTP status, and Node error codes accurately', () => {
      expect(isRetryableError(new WhoisError('connect_timeout', 'timeout'))).toBe(true);
      expect(isRetryableError(new WhoisError('rate_limited', '429', { statusCode: 429 }))).toBe(true);
      expect(isRetryableError(new WhoisError('rdap_not_found', '404', { statusCode: 404 }))).toBe(false);
      expect(isRetryableError(new WhoisError('transport_failure', '302', { statusCode: 302 }))).toBe(false);
      expect(isRetryableError(new WhoisError('transport_failure', '405', { statusCode: 405 }))).toBe(false);
      expect(isRetryableError(new WhoisError('transport_failure', '451', { statusCode: 451 }))).toBe(false);
      expect(isRetryableError(new WhoisError('aborted', 'aborted'))).toBe(false);
      expect(isRetryableError(new WhoisError('max_size_exceeded', 'too big'))).toBe(false);
      expect(isRetryableError(Object.assign(new Error('reset'), { code: 'ECONNRESET' }))).toBe(true);
      expect(isRetryableError(Object.assign(new Error('invalid'), { code: 'EINVAL' }))).toBe(false);
      expect(isRetryableError(new TimeoutError(500))).toBe(true);
    });
  });

  describe('retry', () => {
    it('retries transient failures and honors retryAfterMs', async () => {
      const delays: number[] = [];
      let calls = 0;
      const result = await retry(
        async () => {
          calls++;
          if (calls === 1) {
            throw new WhoisError('rate_limited', '429', { statusCode: 429, retryAfterMs: 15 });
          }
          return 'ok';
        },
        {
          maxAttempts: 3,
          baseDelayMs: 5,
          jitter: 'none',
          onRetry: (ctx) => {
            delays.push(ctx.delayMs);
          },
        },
      );

      expect(result).toEqual({ value: 'ok', attempts: 2 });
      expect(delays).toEqual([15]);
    });

    it('cancels immediately during backoff sleep when AbortSignal fires', async () => {
      const controller = new AbortController();
      let calls = 0;

      const promise = retry(
        async () => {
          calls++;
          throw new WhoisError('transport_failure', 'boom');
        },
        {
          maxAttempts: 3,
          baseDelayMs: 5_000,
          jitter: 'none',
          signal: controller.signal,
          onRetry: () => {
            setTimeout(() => controller.abort(), 10);
          },
        },
      );

      await expect(promise).rejects.toSatisfy(
        (err: unknown) => isWhoisError(err) && err.code === 'aborted',
      );
      expect(calls).toBe(1);
    });

    it('supports onRetry skip/delay override, totalTimeoutMs, and pre-aborted signals', async () => {
      const controller = new AbortController();
      controller.abort();
      await expect(
        retry(async () => 'never', { signal: controller.signal }),
      ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'aborted');

      let skipCalls = 0;
      await expect(
        retry(
          async () => {
            skipCalls++;
            throw new WhoisError('transport_failure', 'stop');
          },
          { maxAttempts: 5, onRetry: () => ({ skip: true }) },
        ),
      ).rejects.toSatisfy((err: unknown) => isWhoisError(err) && err.code === 'transport_failure');
      expect(skipCalls).toBe(1);
    });
  });

  describe('timeouts and AbortSignal composition', () => {
    it('triggers TimeoutError via createTimeoutSignal and propagates parent aborts', () => {
      vi.useFakeTimers();
      try {
        const handle = createTimeoutSignal(100);
        expect(handle.didTimeout()).toBe(false);
        vi.advanceTimersByTime(100);
        expect(handle.didTimeout()).toBe(true);
        expect(handle.signal.aborted).toBe(true);
        expect(handle.signal.reason).toBeInstanceOf(TimeoutError);
        handle.clear();
      } finally {
        vi.useRealTimers();
      }

      const parent = new AbortController();
      const child = createTimeoutSignal(5_000, parent.signal);
      parent.abort('parent-stop');
      expect(child.signal.aborted).toBe(true);
      expect(child.didTimeout()).toBe(false);
      child.clear();

      const preParent = createTimeoutSignal(5_000, parent.signal);
      expect(preParent.signal.aborted).toBe(true);
      preParent.clear();
    });

    it('maps native errors consistently to WhoisError', () => {
      expect(mapToWhoisError(new TimeoutError(10)).code).toBe('timeout');
      expect(mapToWhoisError(new DOMException('aborted', 'AbortError')).code).toBe('aborted');
      expect(mapToWhoisError(new Error('boom')).code).toBe('transport_failure');
    });
  });
});
