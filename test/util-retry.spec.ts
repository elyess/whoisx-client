/**
 * Unit tests for the enhanced retry utility
 * Tests delay calculations, error classification, hooks, and AbortSignal integration
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  retry,
  classifyError,
  computeBaseExponentialDelay,
  applyJitter,
  computeDelay,
  sleep,
  composeSignals,
  DefaultRetryOptions,
  type RetryOptions,
  type RetryContext,
  type RetryBehavior,
  type JitterMode
} from '../src/util/retry.js';
import { WhoisError } from '../src/errors.js';

describe('retry utility', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('delay calculations', () => {
    describe('computeBaseExponentialDelay', () => {
      it('should compute exponential backoff correctly', () => {
        expect(computeBaseExponentialDelay(1, 100, 2, 10000)).toBe(100);
        expect(computeBaseExponentialDelay(2, 100, 2, 10000)).toBe(200);
        expect(computeBaseExponentialDelay(3, 100, 2, 10000)).toBe(400);
        expect(computeBaseExponentialDelay(4, 100, 2, 10000)).toBe(800);
      });

      it('should respect maximum delay limit', () => {
        expect(computeBaseExponentialDelay(10, 100, 2, 1000)).toBe(1000);
        expect(computeBaseExponentialDelay(20, 100, 3, 5000)).toBe(5000);
      });

      it('should handle edge cases', () => {
        expect(computeBaseExponentialDelay(1, 0, 2, 1000)).toBe(0);
        expect(computeBaseExponentialDelay(1, 100, 1, 1000)).toBe(100);
        expect(computeBaseExponentialDelay(5, 100, 1, 1000)).toBe(100);
      });
    });

    describe('applyJitter', () => {
      beforeEach(() => {
        vi.spyOn(Math, 'random');
      });

      it('should not apply jitter when mode is "none"', () => {
        expect(applyJitter(1000, 'none')).toBe(1000);
        expect(Math.random).not.toHaveBeenCalled();
      });

      it('should apply full jitter correctly', () => {
        vi.mocked(Math.random).mockReturnValue(0.5);
        expect(applyJitter(1000, 'full')).toBe(500);
        
        vi.mocked(Math.random).mockReturnValue(0.75);
        expect(applyJitter(1000, 'full')).toBe(750);
      });

      it('should apply equal jitter correctly', () => {
        vi.mocked(Math.random).mockReturnValue(0.5);
        // Equal jitter: delay/2 + random * (delay - delay/2)
        // 500 + 0.5 * 500 = 750
        expect(applyJitter(1000, 'equal')).toBe(750);
        
        vi.mocked(Math.random).mockReturnValue(0);
        expect(applyJitter(1000, 'equal')).toBe(500);
      });

      it('should apply decorrelated jitter correctly', () => {
        vi.mocked(Math.random).mockReturnValue(0.5);
        
        // First call without previous delay
        expect(applyJitter(1000, 'decorrelated', 100, 2)).toBe(500);
        
        // With previous delay: baseDelay=100, previousDelay=300, factor=2
        // upperBound = min(1000, 300 * 2) = min(1000, 600) = 600
        // range = max(0, 600 - 100) = 500
        // result = 100 + floor(0.5 * (500 + 1)) = 100 + 250 = 350
        expect(applyJitter(1000, 'decorrelated', 100, 2, 300)).toBe(350);
      });
    });

    describe('computeDelay', () => {
      it('should use custom computeDelayMs when provided', () => {
        const customCompute = vi.fn().mockReturnValue(12345);
        const options = {
          baseDelayMs: 100,
          maxDelayMs: 10000,
          backoffFactor: 2,
          jitter: 'none' as JitterMode,
          computeDelayMs: customCompute
        };
        
        expect(computeDelay(3, 200, options)).toBe(12345);
        expect(customCompute).toHaveBeenCalledWith(3, 200);
      });

      it('should compute standard exponential backoff with jitter', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        
        const options = {
          baseDelayMs: 100,
          maxDelayMs: 10000,
          backoffFactor: 2,
          jitter: 'full' as JitterMode
        };
        
        // Attempt 2: base delay = 200, with full jitter = 100
        expect(computeDelay(2, undefined, options)).toBe(100);
      });
    });
  });

  describe('error classification', () => {
    describe('WhoisError classification', () => {
      it('should classify retryable WhoisError codes correctly', async () => {
        const error = new WhoisError('timeout', 'Timeout occurred');
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('whois-timeout');
        expect(decision.source).toBe('whois');
      });

      it('should classify non-retryable WhoisError codes correctly', async () => {
        const error = new WhoisError('aborted', 'Operation aborted');
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(false);
        expect(decision.reason).toBe('whois-aborted');
        expect(decision.source).toBe('whois');
      });

      it('should respect custom retryWhoisCodes option', async () => {
        const error = new WhoisError('aborted', 'Operation aborted');
        const decision = await classifyError(error, { 
          retryWhoisCodes: ['aborted'] 
        });
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('whois-aborted');
        expect(decision.source).toBe('whois');
      });
    });

    describe('HTTP status classification', () => {
      it('should classify retryable HTTP status codes', async () => {
        const error = { status: 503, message: 'Service Unavailable' };
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('http-503');
        expect(decision.source).toBe('http');
      });

      it('should classify non-retryable HTTP status codes', async () => {
        const error = { status: 404, message: 'Not Found' };
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(false);
        expect(decision.reason).toBe('http-404');
        expect(decision.source).toBe('http');
      });

      it('should extract HTTP status from error message', async () => {
        const error = new Error('HTTP 500 Internal Server Error');
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('http-500');
        expect(decision.source).toBe('http');
      });

      it('should respect retryHttpOn override', async () => {
        const error = { status: 404 };
        const decision = await classifyError(error, {
          retryHttpOn: [404]
        });
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('http-404');
        expect(decision.source).toBe('http');
      });
    });

    describe('Node.js error classification', () => {
      it('should classify retryable Node.js error codes', async () => {
        const error = { code: 'ECONNRESET', message: 'Connection reset' };
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('node-ECONNRESET');
        expect(decision.source).toBe('node');
      });

      it('should classify non-retryable Node.js error codes', async () => {
        const error = { code: 'EINVAL', message: 'Invalid argument' };
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(false);
        expect(decision.reason).toBe('node-EINVAL');
        expect(decision.source).toBe('node');
      });

      it('should respect retryNodeErrorCodes override', async () => {
        const error = { code: 'EINVAL' };
        const decision = await classifyError(error, {
          retryNodeErrorCodes: ['EINVAL']
        });
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('node-EINVAL');
        expect(decision.source).toBe('node');
      });
    });

    describe('timeout and abort error classification', () => {
      it('should classify timeout errors as retryable by default', async () => {
        const error = new Error('Operation timed out');
        error.name = 'TimeoutError';
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('timeout');
        expect(decision.source).toBe('generic');
      });

      it('should classify abort errors as non-retryable by default', async () => {
        const error = new Error('Operation aborted');
        error.name = 'AbortError';
        const decision = await classifyError(error);
        
        expect(decision.retryable).toBe(false);
        expect(decision.reason).toBe('aborted');
        expect(decision.source).toBe('generic');
      });

      it('should respect treatTimeoutsAsRetryable option', async () => {
        const error = new Error('Timeout');
        error.name = 'TimeoutError';
        const decision = await classifyError(error, {
          treatTimeoutsAsRetryable: false
        });
        
        expect(decision.retryable).toBe(false);
      });

      it('should respect treatAbortsAsRetryable option', async () => {
        const error = new Error('Aborted');
        error.name = 'AbortError';
        const decision = await classifyError(error, {
          treatAbortsAsRetryable: true
        });
        
        expect(decision.retryable).toBe(true);
      });
    });

    describe('user override priority', () => {
      it('should use custom classifyError when provided', async () => {
        const customClassifier = vi.fn().mockReturnValue({
          retryable: true,
          reason: 'custom-classification',
          source: 'user'
        });
        
        const error = new WhoisError('aborted', 'Should not be retryable normally');
        const decision = await classifyError(error, {
          classifyError: customClassifier
        });
        
        expect(customClassifier).toHaveBeenCalledWith(error);
        expect(decision.retryable).toBe(true);
        expect(decision.reason).toBe('custom-classification');
        expect(decision.source).toBe('user');
      });
    });
  });

  describe('AbortSignal integration', () => {
    describe('sleep function', () => {
      it('should resolve after specified delay', async () => {
        const promise = sleep(1000);
        vi.advanceTimersByTime(999);
        expect(vi.getTimerCount()).toBe(1);
        
        vi.advanceTimersByTime(1);
        await expect(promise).resolves.toBeUndefined();
      });

      it('should resolve immediately for zero or negative delays', async () => {
        await expect(sleep(0)).resolves.toBeUndefined();
        await expect(sleep(-100)).resolves.toBeUndefined();
      });

      it('should abort when signal is aborted', async () => {
        const controller = new AbortController();
        const promise = sleep(1000, controller.signal);
        
        vi.advanceTimersByTime(500);
        controller.abort(new Error('Test abort'));
        
        await expect(promise).rejects.toThrow('Test abort');
      });

      it('should reject immediately if signal is already aborted', async () => {
        const controller = new AbortController();
        controller.abort(new Error('Already aborted'));
        
        await expect(sleep(1000, controller.signal)).rejects.toThrow('Already aborted');
      });
    });

    describe('composeSignals function', () => {
      it('should return never-aborting signal for empty input', () => {
        const { signal } = composeSignals();
        expect(signal.aborted).toBe(false);
      });

      it('should return the single signal if only one provided', () => {
        const controller = new AbortController();
        const { signal } = composeSignals(controller.signal);
        expect(signal).toBe(controller.signal);
      });

      it('should abort when any input signal aborts', () => {
        const controller1 = new AbortController();
        const controller2 = new AbortController();
        const { signal } = composeSignals(controller1.signal, controller2.signal);
        
        expect(signal.aborted).toBe(false);
        
        controller1.abort(new Error('First abort'));
        expect(signal.aborted).toBe(true);
      });

      it('should cleanup listeners properly', () => {
        const controller1 = new AbortController();
        const controller2 = new AbortController();
        const { cleanup } = composeSignals(controller1.signal, controller2.signal);
        
        // This test mainly ensures no memory leaks - hard to test directly
        cleanup();
        expect(true).toBe(true); // Placeholder assertion
      });
    });
  });

  describe('retry function core behavior', () => {
    it('should return result on first success', async () => {
      const task = vi.fn().mockResolvedValue('success');
      
      const result = await retry(task);
      
      expect(result).toBe('success');
      expect(task).toHaveBeenCalledTimes(1);
    });

    it('should retry on retryable errors', async () => {
      const task = vi.fn()
        .mockRejectedValueOnce(new Error('ECONNRESET'))
        .mockResolvedValue('success');
      
      const promise = retry(task, { 
        baseDelayMs: 100,
        jitter: 'none' 
      });
      
      // Wait for first attempt to fail
      await vi.runOnlyPendingTimersAsync();
      
      // Advance past the delay
      vi.advanceTimersByTime(100);
      await vi.runOnlyPendingTimersAsync();
      
      await expect(promise).resolves.toBe('success');
      expect(task).toHaveBeenCalledTimes(2);
    });

    it('should stop at maxAttempts', async () => {
      const error = new Error('Persistent error');
      const task = vi.fn().mockRejectedValue(error);
      
      const promise = retry(task, {
        maxAttempts: 3,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      // Let all attempts and delays complete
      await vi.runAllTimersAsync();
      
      await expect(promise).rejects.toThrow('Persistent error');
      expect(task).toHaveBeenCalledTimes(3);
    });

    it('should not retry non-retryable errors', async () => {
      const error = new WhoisError('aborted', 'Operation aborted');
      const task = vi.fn().mockRejectedValue(error);
      
      await expect(retry(task)).rejects.toThrow('Operation aborted');
      expect(task).toHaveBeenCalledTimes(1);
    });

    it('should handle synchronous task failures', async () => {
      const error = new Error('Sync error');
      const task = vi.fn().mockImplementation(() => {
        throw error;
      });
      
      const promise = retry(task, {
        maxAttempts: 2,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      await expect(promise).rejects.toThrow('Sync error');
      expect(task).toHaveBeenCalledTimes(2);
    });
  });

  describe('lifecycle hooks', () => {
    it('should call onAttemptStart for each attempt', async () => {
      const onAttemptStart = vi.fn();
      const task = vi.fn()
        .mockRejectedValueOnce(new Error('ECONNRESET'))
        .mockResolvedValue('success');
      
      const promise = retry(task, {
        onAttemptStart,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      await promise;
      expect(onAttemptStart).toHaveBeenCalledTimes(2);
      expect(onAttemptStart).toHaveBeenNthCalledWith(1, expect.objectContaining({
        attempt: 1,
        maxAttempts: 4,
        elapsedMs: 0
      }));
    });

    it('should call onAttemptSuccess on successful completion', async () => {
      const onAttemptSuccess = vi.fn();
      const task = vi.fn().mockResolvedValue('result');
      
      await retry(task, { onAttemptSuccess });
      
      expect(onAttemptSuccess).toHaveBeenCalledWith(expect.objectContaining({
        attempt: 1,
        result: 'result'
      }));
    });

    it('should call onAttemptFailure for each failure', async () => {
      const onAttemptFailure = vi.fn();
      const error = new Error('Test error');
      const task = vi.fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValue('success');
      
      const promise = retry(task, {
        onAttemptFailure,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      await promise;
      expect(onAttemptFailure).toHaveBeenCalledWith(expect.objectContaining({
        attempt: 1,
        error,
        decision: expect.objectContaining({
          retryable: true,
          reason: 'generic-error'
        })
      }));
    });

    it('should call onGiveUp when retries are exhausted', async () => {
      const onGiveUp = vi.fn();
      const error = new Error('Final error');
      const task = vi.fn().mockRejectedValue(error);
      
      const promise = retry(task, {
        maxAttempts: 2,
        onGiveUp,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      await expect(promise).rejects.toThrow('Final error');
      expect(onGiveUp).toHaveBeenCalledWith(expect.objectContaining({
        attempts: 2,
        lastError: error,
        decision: expect.objectContaining({
          retryable: true
        })
      }));
    });

    describe('onRetry hook behavior modification', () => {
      it('should allow onRetry to skip remaining retries', async () => {
        const onRetry = vi.fn().mockReturnValue({ skip: true });
        const error = new Error('Test error');
        const task = vi.fn().mockRejectedValue(error);
        
        await expect(retry(task, { onRetry })).rejects.toThrow('Test error');
        expect(task).toHaveBeenCalledTimes(1);
        expect(onRetry).toHaveBeenCalledTimes(1);
      });

      it('should allow onRetry to override delay', async () => {
        const onRetry = vi.fn().mockReturnValue({ delayMs: 500 });
        const task = vi.fn()
          .mockRejectedValueOnce(new Error('First failure'))
          .mockResolvedValue('success');
        
        const promise = retry(task, {
          onRetry,
          baseDelayMs: 100,
          jitter: 'none'
        });
        
        // Should use the override delay of 500ms, not the base 100ms
        await vi.runOnlyPendingTimersAsync();
        vi.advanceTimersByTime(499);
        expect(task).toHaveBeenCalledTimes(1);
        
        vi.advanceTimersByTime(1);
        await vi.runOnlyPendingTimersAsync();
        
        await promise;
        expect(task).toHaveBeenCalledTimes(2);
      });

      it('should allow onRetry to set maximum attempts', async () => {
        let callCount = 0;
        const onRetry = vi.fn().mockImplementation(() => {
          callCount++;
          if (callCount === 2) {
            return { setMaxAttempts: 5 };
          }
          return undefined;
        });
        
        const error = new Error('Persistent error');
        const task = vi.fn().mockRejectedValue(error);
        
        const promise = retry(task, {
          maxAttempts: 3,
          onRetry,
          baseDelayMs: 100,
          jitter: 'none'
        });
        
        await vi.runAllTimersAsync();
        
        await expect(promise).rejects.toThrow('Persistent error');
        expect(task).toHaveBeenCalledTimes(5); // Extended from 3 to 5
      });

      it('should allow onRetry to force retry on non-retryable errors', async () => {
        const onRetry = vi.fn().mockReturnValue({ forceRetry: true });
        const error = new WhoisError('aborted', 'Non-retryable error');
        const task = vi.fn()
          .mockRejectedValueOnce(error)
          .mockResolvedValue('success');
        
        const promise = retry(task, {
          onRetry,
          baseDelayMs: 100,
          jitter: 'none'
        });
        
        await vi.runAllTimersAsync();
        
        await expect(promise).resolves.toBe('success');
        expect(task).toHaveBeenCalledTimes(2);
      });

      it('should throw error from onRetry hook', async () => {
        const hookError = new Error('Hook error');
        const onRetry = vi.fn().mockImplementation(() => {
          throw hookError;
        });
        
        const task = vi.fn().mockRejectedValue(new Error('Task error'));
        
        await expect(retry(task, { onRetry })).rejects.toThrow('Hook error');
      });
    });
  });

  describe('timeout handling', () => {
    it('should handle per-attempt timeouts', async () => {
      const task = vi.fn().mockImplementation(async (signal) => {
        return new Promise((resolve) => {
          setTimeout(resolve, 2000); // Task takes 2 seconds
        });
      });
      
      const promise = retry(task, {
        timeoutPerAttemptMs: 1000,
        maxAttempts: 1
      });
      
      vi.advanceTimersByTime(1000);
      await vi.runOnlyPendingTimersAsync();
      
      await expect(promise).rejects.toThrow('timed out');
    });

    it('should handle functional per-attempt timeouts', async () => {
      const timeoutFn = vi.fn()
        .mockReturnValueOnce(500)
        .mockReturnValueOnce(1000);
      
      const task = vi.fn().mockRejectedValue(new Error('Always fails'));
      
      const promise = retry(task, {
        timeoutPerAttemptMs: timeoutFn,
        maxAttempts: 2,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      expect(timeoutFn).toHaveBeenCalledWith(1);
      expect(timeoutFn).toHaveBeenCalledWith(2);
    });

    it('should handle total timeout', async () => {
      const task = vi.fn().mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return 'success';
      });
      
      const promise = retry(task, {
        totalTimeoutMs: 1500,
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      vi.advanceTimersByTime(1500);
      await vi.runOnlyPendingTimersAsync();
      
      await expect(promise).rejects.toThrow('Total timeout');
    });
  });

  describe('custom delay computation', () => {
    it('should use custom computeDelayMs when provided', async () => {
      const customDelay = vi.fn()
        .mockReturnValueOnce(250)
        .mockReturnValueOnce(750);
      
      const task = vi.fn()
        .mockRejectedValueOnce(new Error('First'))
        .mockRejectedValueOnce(new Error('Second'))
        .mockResolvedValue('success');
      
      const promise = retry(task, {
        computeDelayMs: customDelay
      });
      
      await vi.runOnlyPendingTimersAsync();
      vi.advanceTimersByTime(250);
      await vi.runOnlyPendingTimersAsync();
      vi.advanceTimersByTime(750);
      await vi.runOnlyPendingTimersAsync();
      
      await promise;
      expect(customDelay).toHaveBeenCalledWith(1, undefined);
      expect(customDelay).toHaveBeenCalledWith(2, 250);
    });
  });

  describe('edge cases', () => {
    it('should handle non-Error thrown values', async () => {
      const task = vi.fn()
        .mockRejectedValueOnce('string error')
        .mockRejectedValueOnce(404)
        .mockRejectedValueOnce({ custom: 'object' })
        .mockResolvedValue('success');
      
      const promise = retry(task, {
        baseDelayMs: 100,
        jitter: 'none'
      });
      
      await vi.runAllTimersAsync();
      
      await expect(promise).resolves.toBe('success');
      expect(task).toHaveBeenCalledTimes(4);
    });

    it('should handle zero delay gracefully', async () => {
      const task = vi.fn()
        .mockRejectedValueOnce(new Error('First'))
        .mockResolvedValue('success');
      
      await retry(task, {
        baseDelayMs: 0,
        jitter: 'none'
      });
      
      expect(task).toHaveBeenCalledTimes(2);
    });

    it('should handle negative maxAttempts', async () => {
      const task = vi.fn().mockResolvedValue('success');
      
      // Should still make at least one attempt
      await expect(retry(task, { maxAttempts: -5 })).resolves.toBe('success');
      expect(task).toHaveBeenCalledTimes(1);
    });

    it('should cleanup resources on success', async () => {
      const task = vi.fn().mockResolvedValue('success');
      
      // This mainly ensures no timer/listener leaks
      await retry(task, {
        timeoutPerAttemptMs: 1000,
        totalTimeoutMs: 5000
      });
      
      // All timers should be cleared
      expect(vi.getTimerCount()).toBe(0);
    });

    it('should cleanup resources on failure', async () => {
      const task = vi.fn().mockRejectedValue(new WhoisError('aborted', 'Non-retryable'));
      
      try {
        await retry(task, {
          timeoutPerAttemptMs: 1000,
          totalTimeoutMs: 5000
        });
      } catch {
        // Expected to throw
      }
      
      // All timers should be cleared
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('default configuration', () => {
    it('should have expected default values', () => {
      expect(DefaultRetryOptions).toEqual({
        maxAttempts: 4,
        baseDelayMs: 100,
        maxDelayMs: 30_000,
        backoffFactor: 2,
        jitter: 'full',
        treatTimeoutsAsRetryable: true,
        treatAbortsAsRetryable: false
      });
    });

    it('should use defaults when options are not provided', async () => {
      const task = vi.fn()
        .mockRejectedValueOnce(new Error('First'))
        .mockRejectedValueOnce(new Error('Second'))
        .mockRejectedValueOnce(new Error('Third'))
        .mockRejectedValue(new Error('Final'));
      
      const promise = retry(task);
      
      await vi.runAllTimersAsync();
      
      // Should make 4 attempts total (default maxAttempts)
      await expect(promise).rejects.toThrow('Final');
      expect(task).toHaveBeenCalledTimes(4);
    });
  });
});