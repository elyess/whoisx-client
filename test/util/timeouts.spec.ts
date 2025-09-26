import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  TimeoutError,
  createTimeoutSignal,
  withTimeout,
  raceAbortSignals,
} from '../../src/util/timeouts.js';

describe('TimeoutError', () => {
  it('creates timeout error with default message', () => {
    const error = new TimeoutError();
    
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('TimeoutError');
    expect(error.code).toBe('ETIMEOUT');
    expect(error.message).toBe('Operation timed out');
  });

  it('creates timeout error with custom message', () => {
    const error = new TimeoutError('Custom timeout message');
    
    expect(error.message).toBe('Custom timeout message');
    expect(error.name).toBe('TimeoutError');
    expect(error.code).toBe('ETIMEOUT');
  });
});

describe('createTimeoutSignal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates timeout signal that aborts after specified time', async () => {
    const { signal, clear } = createTimeoutSignal(100);
    
    expect(signal.aborted).toBe(false);
    
    // Advance time by 50ms - should not be aborted yet
    vi.advanceTimersByTime(50);
    expect(signal.aborted).toBe(false);
    
    // Advance time to 100ms - should be aborted now
    vi.advanceTimersByTime(50);
    expect(signal.aborted).toBe(true);
    
    // Check that reason is a TimeoutError
    const reason = (signal as any).reason;
    expect(reason).toBeInstanceOf(TimeoutError);
    expect(reason.message).toBe('Timed out after 100ms');
    
    clear();
  });

  it('respects parent signal abort', () => {
    const parent = new AbortController();
    const { signal, clear } = createTimeoutSignal(1000, { parent: parent.signal });
    
    expect(signal.aborted).toBe(false);
    
    // Abort parent
    const abortReason = new Error('Parent aborted');
    parent.abort(abortReason);
    
    expect(signal.aborted).toBe(true);
    expect((signal as any).reason).toBe(abortReason);
    
    clear();
  });

  it('aborts immediately if parent is already aborted', () => {
    const parent = new AbortController();
    const abortReason = new Error('Already aborted');
    parent.abort(abortReason);
    
    const { signal, clear } = createTimeoutSignal(1000, { parent: parent.signal });
    
    expect(signal.aborted).toBe(true);
    expect((signal as any).reason).toBe(abortReason);
    
    clear();
  });

  it('uses custom timeout reason', async () => {
    const customReason = new Error('Custom timeout');
    const { signal, clear } = createTimeoutSignal(100, { reason: customReason });
    
    vi.advanceTimersByTime(100);
    
    expect(signal.aborted).toBe(true);
    expect((signal as any).reason).toBe(customReason);
    
    clear();
  });

  it('clears timeout when clear is called', async () => {
    const { signal, clear } = createTimeoutSignal(100);
    
    // Clear before timeout
    clear();
    
    // Advance past timeout
    vi.advanceTimersByTime(200);
    
    expect(signal.aborted).toBe(false);
  });
});

describe('withTimeout', () => {
  it('resolves with result if task completes within timeout', async () => {
    const task = vi.fn(async (signal: AbortSignal) => {
      return 'success';
    });

    const result = await withTimeout(task, 100);
    expect(result).toBe('success');
    expect(task).toHaveBeenCalledWith(expect.any(AbortSignal));
  });

  it('rejects with timeout error if task exceeds timeout', async () => {
    const task = vi.fn(async (signal: AbortSignal) => {
      // Simulate task that respects abort signal
      return new Promise<string>((resolve, reject) => {
        const timeoutId = setTimeout(() => resolve('should not reach'), 200);
        
        signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          reject((signal as any).reason);
        });
      });
    });

    await expect(withTimeout(task, 50)).rejects.toMatchObject({
      name: 'TimeoutError',
      message: 'Timed out after 50ms'
    });
  });

  it('respects parent signal', async () => {
    const parent = new AbortController();
    const abortReason = new Error('Parent abort');
    
    const task = vi.fn(async (signal: AbortSignal) => {
      return new Promise<string>((resolve, reject) => {
        const timeoutId = setTimeout(() => resolve('should not reach'), 100);
        
        signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          reject((signal as any).reason);
        });
      });
    });

    const promise = withTimeout(task, 200, { signal: parent.signal });
    
    // Abort parent immediately
    parent.abort(abortReason);
    
    await expect(promise).rejects.toBe(abortReason);
  });
});

describe('raceAbortSignals', () => {
  it('returns never-aborting signal for empty array', () => {
    const signal = raceAbortSignals([]);
    expect(signal.aborted).toBe(false);
  });

  it('returns the signal itself for single signal', () => {
    const controller = new AbortController();
    const signal = raceAbortSignals([controller.signal]);
    expect(signal).toBe(controller.signal);
  });

  it('returns already aborted signal if one exists', () => {
    const controller1 = new AbortController();
    const controller2 = new AbortController();
    const abortReason = new Error('Already aborted');
    
    controller1.abort(abortReason);
    
    const signal = raceAbortSignals([controller1.signal, controller2.signal]);
    
    expect(signal.aborted).toBe(true);
    expect((signal as any).reason).toBe(abortReason);
  });

  it('aborts when first signal aborts', () => {
    const controller1 = new AbortController();
    const controller2 = new AbortController();
    
    const signal = raceAbortSignals([controller1.signal, controller2.signal]);
    expect(signal.aborted).toBe(false);
    
    const abortReason = new Error('First abort');
    controller1.abort(abortReason);
    
    expect(signal.aborted).toBe(true);
    expect((signal as any).reason).toBe(abortReason);
  });

  it('ignores undefined signals', () => {
    const controller = new AbortController();
    const signal = raceAbortSignals([undefined, controller.signal, undefined]);
    
    expect(signal).toBe(controller.signal);
  });
});