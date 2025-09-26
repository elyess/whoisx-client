import { createTimeoutSignal, TimeoutError } from './timeouts.js';

/**
 * Jitter mode for retry delays
 */
export type JitterMode = 'none' | 'full';

/**
 * Backoff mode for retry delays
 */
export type BackoffMode = 'constant' | 'exponential';

/**
 * Configuration options for retry behavior
 */
export interface RetryOptions {
  /** Number of retries after the first attempt (default: 3) */
  retries?: number;
  /** Base delay in milliseconds (default: 100) */
  minDelay?: number;
  /** Maximum delay cap in milliseconds (default: 30,000) */
  maxDelay?: number;
  /** Exponential backoff factor (default: 2) */
  factor?: number;
  /** Backoff strategy (default: 'exponential') */
  backoff?: BackoffMode;
  /** Jitter strategy (default: 'full') */
  jitter?: JitterMode;
  /** Optional timeout per attempt in milliseconds */
  timeoutPerAttempt?: number;
  /** AbortSignal to abort all attempts */
  signal?: AbortSignal;
  /** Function to determine if error should trigger retry (default: true unless AbortError) */
  shouldRetry?: (error: unknown, attempt: number) => boolean | Promise<boolean>;
  /** Callback invoked before each retry delay */
  onRetry?: (error: unknown, ctx: { attempt: number; nextDelay: number }) => void | Promise<void>;
}

/**
 * Default retry predicate - retries everything except AbortError
 */
const defaultShouldRetry = (err: unknown): boolean => {
  const name = (err as any)?.name;
  return name !== 'AbortError';
};

/**
 * Computes the delay for the next retry attempt
 * @param attempt Current attempt number (1-based)
 * @param options Delay computation options
 */
function computeDelay(attempt: number, options: Required<Pick<RetryOptions, 'minDelay' | 'maxDelay' | 'factor' | 'backoff' | 'jitter'>>): number {
  const { minDelay, maxDelay, factor, backoff, jitter } = options;
  
  // Calculate base delay
  let baseDelay: number;
  if (backoff === 'constant') {
    baseDelay = minDelay;
  } else {
    // Exponential backoff: minDelay * (factor ^ (attempt - 1))
    baseDelay = Math.min(maxDelay, minDelay * Math.pow(factor, attempt - 1));
  }
  
  // Apply jitter
  if (jitter === 'none') {
    return baseDelay;
  } else {
    // Full jitter (AWS style): random value between 0 and baseDelay
    return Math.floor(Math.random() * (baseDelay + 1));
  }
}

/**
 * Creates an abortable sleep promise
 * @param ms Milliseconds to sleep
 * @param signal Optional AbortSignal to cancel the sleep
 */
function abortableSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const timeoutId = setTimeout(resolve, ms);
    
    const onAbort = () => {
      clearTimeout(timeoutId);
      const reason = (signal as any)?.reason ?? createAbortError('Sleep was aborted');
      reject(reason);
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener('abort', onAbort, { once: true });
      }
    }
  });
}

/**
 * Creates an AbortError that works across environments
 */
function createAbortError(message = 'Aborted'): Error {
  try {
    return new DOMException(message, 'AbortError');
  } catch {
    // Fallback for environments without DOMException
    const error = new Error(message);
    error.name = 'AbortError';
    return error;
  }
}

/**
 * Executes an async task with configurable retry logic, jitter, and abort support
 * 
 * @param task Function to execute - receives attempt number and optional AbortSignal
 * @param options Retry configuration options
 * @returns Promise resolving to the task result
 * @throws The last error if all attempts fail, or AbortError if cancelled
 * @deprecated Use the new `retry` function from './retry.js' for enhanced features and better error classification
 */
export async function retryWithJitter<T>(
  task: (attempt: number, signal?: AbortSignal) => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    retries = 3,
    minDelay = 100,
    maxDelay = 30_000,
    factor = 2,
    backoff = 'exponential',
    jitter = 'full',
    timeoutPerAttempt,
    signal,
    shouldRetry = defaultShouldRetry,
    onRetry,
  } = options;

  const maxAttempts = Math.max(1, retries + 1);
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // Check if parent signal is already aborted
    if (signal?.aborted) {
      const reason = (signal as any).reason ?? createAbortError('Operation was aborted');
      throw reason;
    }

    // Set up per-attempt timeout if requested
    const attemptTimeoutCtrl = timeoutPerAttempt != null
      ? createTimeoutSignal(timeoutPerAttempt, {
          ...(signal && { parent: signal }),
          reason: new TimeoutError(`Attempt ${attempt} timed out after ${timeoutPerAttempt}ms`)
        })
      : null;
    
    const attemptSignal = attemptTimeoutCtrl?.signal ?? signal;

    try {
      // Execute the task
      const result = await task(attempt, attemptSignal);
      
      // Success! Clean up and return
      attemptTimeoutCtrl?.clear();
      return result;
    } catch (err) {
      // Clean up attempt timeout
      attemptTimeoutCtrl?.clear();
      
      // Check if parent signal was aborted during execution
      if (signal?.aborted) {
        const reason = (signal as any).reason ?? createAbortError('Operation was aborted');
        throw reason;
      }

      lastError = err;
      
      // Determine if we should retry
      const canRetry = attempt < maxAttempts && (await shouldRetry(err, attempt));
      
      if (!canRetry) {
        // No more retries - attach attempt metadata and throw
        if (typeof err === 'object' && err !== null) {
          (err as any).attempt = attempt;
        }
        throw err;
      }

      // Calculate delay for next attempt
      const nextDelay = computeDelay(attempt, {
        minDelay,
        maxDelay,
        factor,
        backoff,
        jitter
      });

      // Call retry callback if provided
      if (onRetry) {
        await onRetry(err, { attempt, nextDelay });
      }

      // Wait before next attempt (abortable)
      try {
        await abortableSleep(nextDelay, signal);
      } catch (sleepError) {
        // Sleep was aborted - throw the abort error instead of the task error
        throw sleepError;
      }
    }
  }

  // This should never be reached, but just in case...
  throw lastError ?? new Error('retryWithJitter: exhausted all attempts with unknown error');
}