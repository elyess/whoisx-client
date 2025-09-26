import { describe, it, expect, vi } from 'vitest';

import { retryWithJitter } from '../../src/util/retryWithJitter.js';

describe('retryWithJitter', () => {
  it('succeeds on first attempt', async () => {
    const task = vi.fn(async () => 'success');
    
    const result = await retryWithJitter(task);
    
    expect(result).toBe('success');
    expect(task).toHaveBeenCalledTimes(1);
    expect(task).toHaveBeenCalledWith(1, undefined);
  });

  it('succeeds within allowed attempts', async () => {
    let count = 0;
    const task = vi.fn(async () => {
      count++;
      if (count < 3) {
        throw new Error('transient');
      }
      return 'success';
    });

    const result = await retryWithJitter(task, {
      retries: 5,
      minDelay: 1, // Very short delay
      maxDelay: 5,
      jitter: 'none',
      backoff: 'constant'
    });
    
    expect(result).toBe('success');
    expect(task).toHaveBeenCalledTimes(3);
    expect(count).toBe(3);
  });

  it('throws after max attempts exceeded', async () => {
    let count = 0;
    const task = vi.fn(async () => {
      count++;
      throw new Error(`attempt ${count} failed`);
    });

    await expect(retryWithJitter(task, {
      retries: 2,
      minDelay: 1,
      maxDelay: 5,
      jitter: 'none',
      backoff: 'constant'
    })).rejects.toMatchObject({
      message: 'attempt 3 failed',
      attempt: 3
    });
    
    expect(task).toHaveBeenCalledTimes(3); // 1 initial + 2 retries
    expect(count).toBe(3);
  });

  it('aborts when parent AbortSignal is cancelled initially', async () => {
    const abortController = new AbortController();
    abortController.abort(new Error('Operation cancelled'));
    
    const task = vi.fn(async () => {
      return 'success';
    });

    await expect(retryWithJitter(task, {
      retries: 5,
      minDelay: 1,
      signal: abortController.signal
    })).rejects.toMatchObject({
      message: 'Operation cancelled'
    });
    
    expect(task).not.toHaveBeenCalled();
  });

  it('does not retry AbortError by default', async () => {
    const task = vi.fn(async () => {
      const error = new Error('Operation aborted');
      error.name = 'AbortError';
      throw error;
    });

    await expect(retryWithJitter(task, {
      retries: 3,
      minDelay: 1
    })).rejects.toMatchObject({
      name: 'AbortError',
      message: 'Operation aborted',
      attempt: 1
    });
    
    expect(task).toHaveBeenCalledTimes(1); // No retries for abort
  });

  it('calls onRetry callback with context', async () => {
    let count = 0;
    const onRetry = vi.fn();
    const task = vi.fn(async () => {
      count++;
      if (count < 3) {
        throw new Error(`transient error ${count}`);
      }
      return 'success';
    });

    const result = await retryWithJitter(task, {
      retries: 3,
      minDelay: 1,
      jitter: 'none',
      backoff: 'constant',
      onRetry
    });
    
    expect(result).toBe('success');
    expect(onRetry).toHaveBeenCalledTimes(2); // Called for each retry
    
    // Check first retry callback
    expect(onRetry).toHaveBeenNthCalledWith(1, 
      expect.objectContaining({ message: 'transient error 1' }),
      expect.objectContaining({ attempt: 1, nextDelay: 1 })
    );
    
    // Check second retry callback
    expect(onRetry).toHaveBeenNthCalledWith(2,
      expect.objectContaining({ message: 'transient error 2' }),
      expect.objectContaining({ attempt: 2, nextDelay: 1 })
    );
  });

  it('respects custom shouldRetry function', async () => {
    let count = 0;
    const shouldRetry = vi.fn((error: unknown, attempt: number) => {
      // Only retry errors with 'retry' in the message
      const message = (error as Error).message;
      return message.includes('retry');
    });
    
    const task = vi.fn(async () => {
      count++;
      if (count === 1) {
        throw new Error('should retry this');
      } else {
        throw new Error('do not continue');
      }
    });

    // Should fail after retry because shouldRetry returns false for 'do not retry this'
    await expect(retryWithJitter(task, {
      retries: 5,
      minDelay: 1,
      jitter: 'none',
      shouldRetry
    })).rejects.toMatchObject({
      message: 'do not continue',
      attempt: 2
    });
    
    expect(task).toHaveBeenCalledTimes(2);
    expect(shouldRetry).toHaveBeenCalledTimes(2);
  });

  it('uses constant backoff with no jitter', async () => {
    let count = 0;
    const delays: number[] = [];
    const task = vi.fn(async () => {
      count++;
      throw new Error(`attempt ${count}`);
    });
    
    const onRetry = vi.fn((error: unknown, ctx: { attempt: number; nextDelay: number }) => {
      delays.push(ctx.nextDelay);
    });

    await expect(retryWithJitter(task, {
      retries: 3,
      minDelay: 100,
      backoff: 'constant',
      jitter: 'none',
      onRetry
    })).rejects.toThrow();
    
    // All delays should be the same with constant backoff
    expect(delays).toEqual([100, 100, 100]);
  });

  it('uses exponential backoff with no jitter', async () => {
    let count = 0;
    const delays: number[] = [];
    const task = vi.fn(async () => {
      count++;
      throw new Error(`attempt ${count}`);
    });
    
    const onRetry = vi.fn((error: unknown, ctx: { attempt: number; nextDelay: number }) => {
      delays.push(ctx.nextDelay);
    });

    await expect(retryWithJitter(task, {
      retries: 3,
      minDelay: 100,
      factor: 2,
      maxDelay: 1000,
      backoff: 'exponential',
      jitter: 'none',
      onRetry
    })).rejects.toThrow();
    
    // Should be: 100, 200, 400
    expect(delays).toEqual([100, 200, 400]);
  });

  it('respects maxDelay cap', async () => {
    let count = 0;
    const delays: number[] = [];
    const task = vi.fn(async () => {
      count++;
      throw new Error(`attempt ${count}`);
    });
    
    const onRetry = vi.fn((error: unknown, ctx: { attempt: number; nextDelay: number }) => {
      delays.push(ctx.nextDelay);
    });

    await expect(retryWithJitter(task, {
      retries: 4,
      minDelay: 100,
      factor: 3,
      maxDelay: 250, // Cap at 250ms
      backoff: 'exponential',
      jitter: 'none',
      onRetry
    })).rejects.toThrow();
    
    // Should be: 100, 250 (capped), 250 (capped), 250 (capped)
    expect(delays).toEqual([100, 250, 250, 250]);
  });

  it('handles async shouldRetry function', async () => {
    let count = 0;
    const shouldRetry = vi.fn(async (error: unknown, attempt: number) => {
      // Simulate async decision making with minimal delay
      await new Promise(resolve => setTimeout(resolve, 1));
      return attempt < 2;
    });
    
    const task = vi.fn(async () => {
      count++;
      throw new Error(`attempt ${count}`);
    });

    await expect(retryWithJitter(task, {
      retries: 5,
      minDelay: 1,
      jitter: 'none',
      shouldRetry
    })).rejects.toMatchObject({
      message: 'attempt 2',
      attempt: 2
    });
    
    expect(task).toHaveBeenCalledTimes(2);
    expect(shouldRetry).toHaveBeenCalledTimes(2);
  });
});