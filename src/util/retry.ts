/**
 * Enhanced retry utility with exponential backoff, jitter, and intelligent error classification.
 * 
 * This module provides a robust retry system that builds upon the project's existing retry
 * infrastructure with improved error classification, enhanced configuration options, and
 * comprehensive lifecycle hooks.
 * 
 * Key features:
 * - Automatic error classification by code (HTTP, Node.js, WhoisError)
 * - Multiple jitter modes (none, full, equal, decorrelated)
 * - Comprehensive lifecycle hooks and per-attempt timeouts
 * - Full AbortSignal integration with proper cleanup
 * - Backward compatibility with existing retryWithJitter API
 * 
 * @example Basic usage
 * ```typescript
 * import { retry } from './retry.js';
 * 
 * const result = await retry(async (signal) => {
 *   const response = await fetch('https://api.example.com/data', { signal });
 *   if (!response.ok) throw new Error(`HTTP ${response.status}`);
 *   return response.json();
 * });
 * ```
 * 
 * @example Custom configuration
 * ```typescript
 * const result = await retry(task, {
 *   maxAttempts: 5,
 *   baseDelayMs: 200,
 *   maxDelayMs: 10000,
 *   jitter: 'decorrelated',
 *   onRetry: (ctx) => console.log(`Retry ${ctx.attempt}/${ctx.maxAttempts}`)
 * });
 * ```
 * 
 * @see docs/retry.md for detailed documentation and migration guide
 */

import { isWhoisError, type WhoisErrorCode } from '../errors.js';
import { createTimeoutSignal } from './timeouts.js';

/**
 * Jitter modes for retry delays
 */
export type JitterMode = 'none' | 'full' | 'equal' | 'decorrelated';

/**
 * Decision result from error classification
 */
export interface RetryDecision {
  /** Whether this error should trigger a retry attempt */
  retryable: boolean;
  /** Human-readable reason for the decision */
  reason: string;
  /** Source of the classification decision */
  source: 'whois' | 'http' | 'node' | 'generic' | 'user';
}

/**
 * Context provided to retry hooks with error classification results
 */
export interface RetryContext {
  /** Current attempt that just failed (1-based) */
  attempt: number;
  /** Maximum attempts allowed */
  maxAttempts: number;
  /** Total elapsed time across all attempts (ms) */
  elapsedMs: number;
  /** Computed delay before next retry (ms) */
  nextDelayMs: number;
  /** Previous delay used (ms), if any */
  previousDelayMs?: number;
  /** Error classification decision */
  decision: RetryDecision;
  /** The error that caused this retry */
  error: unknown;
  /** Combined abort signal for user/timeout cancellation */
  signal: AbortSignal;
}

/**
 * Behavior modification returned by retry hooks
 */
export interface RetryBehavior {
  /** Skip retry and fail immediately with last error */
  skip?: boolean;
  /** Override the computed delay (ms) */
  delayMs?: number;
  /** Dynamically update maximum attempts */
  setMaxAttempts?: number;
  /** Force retry even if error was classified as non-retryable */
  forceRetry?: boolean;
}

/**
 * Context provided to attempt lifecycle hooks
 */
export interface AttemptContext {
  /** Current attempt number (1-based) */
  attempt: number;
  /** Maximum attempts allowed */
  maxAttempts: number;
  /** Total elapsed time so far (ms) */
  elapsedMs: number;
  /** Timeout for this specific attempt (ms), if configured */
  timeoutPerAttemptMs?: number;
  /** Combined abort signal for this attempt */
  signal: AbortSignal;
}

/**
 * Context for successful attempt completion
 */
export interface AttemptResultContext extends AttemptContext {
  /** The successful result from the task */
  result: unknown;
}

/**
 * Context for failed attempt
 */
export interface AttemptErrorContext extends AttemptContext {
  /** The error that occurred */
  error: unknown;
  /** Error classification decision */
  decision: RetryDecision;
}

/**
 * Context when giving up after all retries exhausted
 */
export interface GiveUpContext {
  /** Total number of attempts made */
  attempts: number;
  /** Total elapsed time across all attempts (ms) */
  elapsedMs: number;
  /** The final error that caused failure */
  lastError: unknown;
  /** Error classification for the final error */
  decision: RetryDecision;
}

/**
 * Task function that can be retried
 */
export type RetryableTask<T> = (signal: AbortSignal) => Promise<T>;

/**
 * Configuration options for retry behavior
 */
export interface RetryOptions {
  // Basic retry control
  /** Maximum number of attempts (default: 4) */
  maxAttempts?: number;
  /** Base delay in milliseconds (default: 100) */
  baseDelayMs?: number;
  /** Maximum delay cap in milliseconds (default: 30000) */
  maxDelayMs?: number;
  /** Exponential backoff factor (default: 2) */
  backoffFactor?: number;
  /** Jitter strategy (default: 'full') */
  jitter?: JitterMode;
  
  // Timeout control
  /** Timeout per attempt in ms, or function to compute based on attempt number */
  timeoutPerAttemptMs?: number | ((attempt: number) => number);
  /** Total timeout across all attempts (ms) */
  totalTimeoutMs?: number;
  /** AbortSignal to cancel the entire retry operation */
  signal?: AbortSignal;
  
  // Error classification
  /** Custom error classifier (overrides all built-in classification) */
  classifyError?: (error: unknown) => RetryDecision | Promise<RetryDecision>;
  /** HTTP status codes to retry (extends default retryable codes) */
  retryHttpOn?: number[];
  /** Node.js error codes to retry (extends default retryable codes) */
  retryNodeErrorCodes?: string[];
  /** WhoisError codes to retry (extends default retryable codes) */
  retryWhoisCodes?: WhoisErrorCode[];
  /** Whether timeout errors are retryable (default: true) */
  treatTimeoutsAsRetryable?: boolean;
  /** Whether AbortSignal aborts are retryable (default: false) */
  treatAbortsAsRetryable?: boolean;
  
  // Lifecycle hooks
  /** Called before each retry with context and ability to modify behavior */
  onRetry?: (context: RetryContext) => void | RetryBehavior | Promise<void | RetryBehavior>;
  /** Called before each attempt starts */
  onAttemptStart?: (context: AttemptContext) => void | Promise<void>;
  /** Called when an attempt succeeds */
  onAttemptSuccess?: (context: AttemptResultContext) => void | Promise<void>;
  /** Called when an attempt fails */
  onAttemptFailure?: (context: AttemptErrorContext) => void | Promise<void>;
  /** Called when giving up after all retries exhausted */
  onGiveUp?: (context: GiveUpContext) => void | Promise<void>;
  
  // Advanced customization
  /** Custom delay computation (overrides backoff+jitter calculation) */
  computeDelayMs?: (attempt: number, previousDelayMs?: number) => number;
}

/**
 * Default retry configuration
 */
export const DefaultRetryOptions: Required<Omit<RetryOptions, 'signal' | 'classifyError' | 'retryHttpOn' | 'retryNodeErrorCodes' | 'retryWhoisCodes' | 'onRetry' | 'onAttemptStart' | 'onAttemptSuccess' | 'onAttemptFailure' | 'onGiveUp' | 'computeDelayMs' | 'timeoutPerAttemptMs' | 'totalTimeoutMs'>> = {
  maxAttempts: 4,
  baseDelayMs: 100,
  maxDelayMs: 30_000,
  backoffFactor: 2,
  jitter: 'full',
  treatTimeoutsAsRetryable: true,
  treatAbortsAsRetryable: false,
};

/**
 * HTTP status codes that are retryable by default
 */
const RETRYABLE_HTTP_STATUSES = new Set([
  408, // Request Timeout
  425, // Too Early
  429, // Too Many Requests
  500, // Internal Server Error
  502, // Bad Gateway
  503, // Service Unavailable
  504, // Gateway Timeout
]);

/**
 * HTTP status codes that are not retryable by default
 */
const NON_RETRYABLE_HTTP_STATUSES = new Set([
  400, // Bad Request
  401, // Unauthorized
  403, // Forbidden
  404, // Not Found
  409, // Conflict
  410, // Gone
  422, // Unprocessable Entity
]);

/**
 * Node.js error codes that are retryable by default
 */
const RETRYABLE_NODE_CODES = new Set([
  'ECONNRESET',     // Connection reset by peer
  'ENOTFOUND',      // DNS lookup failed
  'EAI_AGAIN',      // DNS temporary failure
  'EPIPE',          // Broken pipe
  'ETIMEDOUT',      // Operation timed out
  'ECONNREFUSED',   // Connection refused
  'ESOCKETTIMEDOUT', // Socket timeout
  'UND_ERR_HEADERS_TIMEOUT', // Undici headers timeout
  'UND_ERR_BODY_TIMEOUT',    // Undici body timeout
]);

/**
 * Node.js error codes that are not retryable by default
 */
const NON_RETRYABLE_NODE_CODES = new Set([
  'EINVAL',         // Invalid argument
  'EPROTO',         // Protocol error
  'EACCES',         // Permission denied
  'ENOENT',         // No such file or directory
]);

/**
 * WhoisError codes that are retryable by default
 */
const RETRYABLE_WHOIS_CODES = new Set<WhoisErrorCode>([
  'timeout',
  'connect_timeout',
  'response_timeout',
  'transport_failure',
  'rdap_timeout',
]);

/**
 * WhoisError codes that are not retryable by default
 */
const NON_RETRYABLE_WHOIS_CODES = new Set<WhoisErrorCode>([
  'aborted',
  'referral_limit',
  'rdap_not_found',
  'retry_exhausted',
  'max_size_exceeded',
  'rdap_unavailable',
]);

/**
 * Classifies an error to determine if it should be retried
 * 
 * @param error Error to classify
 * @param options Classification options
 * @returns RetryDecision indicating whether to retry and why
 */
export async function classifyError(error: unknown, options: RetryOptions = {}): Promise<RetryDecision> {
  // 1. User override takes absolute priority
  if (options.classifyError) {
    return await options.classifyError(error);
  }
  
  // 2. Check WhoisError codes
  if (isWhoisError(error)) {
    const isRetryable = options.retryWhoisCodes?.includes(error.code) ?? 
                        RETRYABLE_WHOIS_CODES.has(error.code);
    const isNonRetryable = NON_RETRYABLE_WHOIS_CODES.has(error.code);
    
    if (isRetryable) {
      return {
        retryable: true,
        reason: `whois-${error.code}`,
        source: 'whois'
      };
    }
    
    if (isNonRetryable) {
      return {
        retryable: false,
        reason: `whois-${error.code}`,
        source: 'whois'
      };
    }
  }
  
  // 3. Check HTTP status codes (from error with status property or message)
  const httpStatus = extractHttpStatus(error);
  if (httpStatus !== null) {
    const isRetryable = options.retryHttpOn?.includes(httpStatus) ?? 
                        RETRYABLE_HTTP_STATUSES.has(httpStatus);
    const isNonRetryable = NON_RETRYABLE_HTTP_STATUSES.has(httpStatus);
    
    if (isRetryable) {
      return {
        retryable: true,
        reason: `http-${httpStatus}`,
        source: 'http'
      };
    }
    
    if (isNonRetryable) {
      return {
        retryable: false,
        reason: `http-${httpStatus}`,
        source: 'http'
      };
    }
  }
  
  // 4. Check Node.js error codes
  const nodeCode = extractNodeErrorCode(error);
  if (nodeCode) {
    const isRetryable = options.retryNodeErrorCodes?.includes(nodeCode) ?? 
                        RETRYABLE_NODE_CODES.has(nodeCode);
    const isNonRetryable = NON_RETRYABLE_NODE_CODES.has(nodeCode);
    
    if (isRetryable) {
      return {
        retryable: true,
        reason: `node-${nodeCode}`,
        source: 'node'
      };
    }
    
    if (isNonRetryable) {
      return {
        retryable: false,
        reason: `node-${nodeCode}`,
        source: 'node'
      };
    }
  }
  
  // 5. Check timeout errors
  if (isTimeoutError(error)) {
    return {
      retryable: options.treatTimeoutsAsRetryable ?? DefaultRetryOptions.treatTimeoutsAsRetryable,
      reason: 'timeout',
      source: 'generic'
    };
  }
  
  // 6. Check abort errors
  if (isAbortError(error)) {
    return {
      retryable: options.treatAbortsAsRetryable ?? DefaultRetryOptions.treatAbortsAsRetryable,
      reason: 'aborted',
      source: 'generic'
    };
  }
  
  // 7. Generic fallback - be conservative and retry by default
  return {
    retryable: true,
    reason: 'generic-error',
    source: 'generic'
  };
}

/**
 * Computes exponential backoff delay without jitter
 */
export function computeBaseExponentialDelay(
  attempt: number,
  baseDelayMs: number,
  factor: number,
  maxDelayMs: number
): number {
  const delay = baseDelayMs * Math.pow(factor, attempt - 1);
  return Math.min(maxDelayMs, delay);
}

/**
 * Applies jitter to a delay value
 */
export function applyJitter(
  delay: number,
  mode: JitterMode,
  baseDelayMs: number = 100,
  factor: number = 2,
  previousDelayMs?: number
): number {
  switch (mode) {
    case 'none':
      return delay;
    
    case 'full':
      // AWS style: random value between 0 and delay
      return Math.floor(Math.random() * (delay + 1));
    
    case 'equal':
      // Random value between delay/2 and delay
      const minDelay = Math.floor(delay / 2);
      return minDelay + Math.floor(Math.random() * (delay - minDelay + 1));
    
    case 'decorrelated':
      // AWS decorrelated jitter: min(maxDelay, random(baseDelay, prevDelay * factor))
      if (previousDelayMs === undefined) {
        return Math.floor(Math.random() * (delay + 1));
      }
      const upperBound = Math.min(delay, previousDelayMs * factor);
      const range = Math.max(0, upperBound - baseDelayMs);
      return baseDelayMs + Math.floor(Math.random() * (range + 1));
    
    default:
      return delay;
  }
}

/**
 * Computes the delay for the next retry attempt
 */
export function computeDelay(
  attempt: number,
  previousDelayMs: number | undefined,
  options: Required<Pick<RetryOptions, 'baseDelayMs' | 'maxDelayMs' | 'backoffFactor' | 'jitter'>> & Pick<RetryOptions, 'computeDelayMs'>
): number {
  // Use custom computation if provided
  if (options.computeDelayMs) {
    return Math.max(0, options.computeDelayMs(attempt, previousDelayMs));
  }
  
  // Compute base exponential delay
  const baseDelay = computeBaseExponentialDelay(
    attempt,
    options.baseDelayMs,
    options.backoffFactor,
    options.maxDelayMs
  );
  
  // Apply jitter
  return applyJitter(
    baseDelay,
    options.jitter,
    options.baseDelayMs,
    options.backoffFactor,
    previousDelayMs
  );
}

/**
 * Creates an abortable sleep promise
 */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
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
 * Composes multiple AbortSignals into a single signal that aborts when any input signal aborts
 */
export function composeSignals(...signals: (AbortSignal | undefined)[]): { signal: AbortSignal; cleanup: () => void } {
  const filteredSignals = signals.filter((s): s is AbortSignal => s != null);
  
  if (filteredSignals.length === 0) {
    return { signal: new AbortController().signal, cleanup: () => {} };
  }
  
  if (filteredSignals.length === 1) {
    return { signal: filteredSignals[0]!, cleanup: () => {} };
  }

  const controller = new AbortController();
  const listeners: (() => void)[] = [];
  
  const onAbort = (evt: Event) => {
    if (!controller.signal.aborted) {
      const source = evt.target as AbortSignal;
      const reason = (source as any).reason ?? createAbortError('Aborted');
      controller.abort(reason);
    }
  };

  const cleanup = () => {
    listeners.forEach(cleanup => cleanup());
    listeners.length = 0;
  };

  // Add listeners to all signals
  for (const signal of filteredSignals) {
    const removeListener = () => signal.removeEventListener('abort', onAbort);
    listeners.push(removeListener);
    signal.addEventListener('abort', onAbort, { once: true });
  }

  // Check if any signal is already aborted
  const alreadyAborted = filteredSignals.find(s => s.aborted);
  if (alreadyAborted) {
    const reason = (alreadyAborted as any).reason ?? createAbortError('Aborted');
    controller.abort(reason);
    cleanup();
  }

  return { signal: controller.signal, cleanup };
}

/**
 * Main retry function with exponential backoff, jitter, and intelligent error classification
 * 
 * @param task Function to retry - receives AbortSignal for cancellation
 * @param options Retry configuration options
 * @returns Promise resolving to task result or rejecting with final error
 * 
 * @example
 * ```typescript
 * const result = await retry(async (signal) => {
 *   const response = await fetch('/api/data', { signal });
 *   if (!response.ok) throw new Error(`HTTP ${response.status}`);
 *   return response.json();
 * }, {
 *   maxAttempts: 5,
 *   jitter: 'decorrelated'
 * });
 * ```
 */
export async function retry<T>(
  task: RetryableTask<T>,
  options: RetryOptions = {}
): Promise<T> {
  // Merge with defaults and ensure maxAttempts is at least 1
  const config = {
    maxAttempts: Math.max(1, options.maxAttempts ?? DefaultRetryOptions.maxAttempts),
    baseDelayMs: options.baseDelayMs ?? DefaultRetryOptions.baseDelayMs,
    maxDelayMs: options.maxDelayMs ?? DefaultRetryOptions.maxDelayMs,
    backoffFactor: options.backoffFactor ?? DefaultRetryOptions.backoffFactor,
    jitter: options.jitter ?? DefaultRetryOptions.jitter,
    treatTimeoutsAsRetryable: options.treatTimeoutsAsRetryable ?? DefaultRetryOptions.treatTimeoutsAsRetryable,
    treatAbortsAsRetryable: options.treatAbortsAsRetryable ?? DefaultRetryOptions.treatAbortsAsRetryable,
    ...options
  };

  const startTime = Date.now();
  let attempt = 0;
  let previousDelayMs: number | undefined;
  let lastError: unknown;
  let totalTimeoutController: ReturnType<typeof createTimeoutSignal> | null = null;
  
  // Set up total timeout if configured
  if (config.totalTimeoutMs && config.totalTimeoutMs > 0) {
    totalTimeoutController = createTimeoutSignal(config.totalTimeoutMs, {
      parent: config.signal,
      reason: new Error(`Total timeout of ${config.totalTimeoutMs}ms exceeded`)
    });
  }

  try {
    while (attempt < config.maxAttempts) {
      attempt++;
      const attemptStartTime = Date.now();
      const elapsedMs = attemptStartTime - startTime;
      
      // Check if total timeout exceeded
      if (totalTimeoutController?.signal.aborted) {
        const reason = (totalTimeoutController.signal as any).reason ?? new Error('Total timeout exceeded');
        throw reason;
      }
      
      // Determine per-attempt timeout
      let attemptTimeoutMs: number | undefined;
      if (config.timeoutPerAttemptMs) {
        attemptTimeoutMs = typeof config.timeoutPerAttemptMs === 'function'
          ? config.timeoutPerAttemptMs(attempt)
          : config.timeoutPerAttemptMs;
      }
      
      // Create per-attempt signal composition
      let attemptTimeoutController: ReturnType<typeof createTimeoutSignal> | null = null;
      if (attemptTimeoutMs && attemptTimeoutMs > 0) {
        attemptTimeoutController = createTimeoutSignal(attemptTimeoutMs, {
          parent: totalTimeoutController?.signal ?? config.signal,
          reason: new Error(`Attempt ${attempt} timed out after ${attemptTimeoutMs}ms`)
        });
      }

      const { signal: attemptSignal, cleanup: cleanupSignals } = composeSignals(
        config.signal,
        totalTimeoutController?.signal,
        attemptTimeoutController?.signal
      );

      // Create attempt context
      const attemptContext: AttemptContext = {
        attempt,
        maxAttempts: config.maxAttempts,
        elapsedMs,
        timeoutPerAttemptMs: attemptTimeoutMs,
        signal: attemptSignal
      };

      try {
        // Call onAttemptStart hook
        if (config.onAttemptStart) {
          await config.onAttemptStart(attemptContext);
        }

        // Execute the task
        const result = await task(attemptSignal);
        
        // Success! Call success hook and return
        if (config.onAttemptSuccess) {
          const successContext: AttemptResultContext = {
            ...attemptContext,
            result
          };
          await config.onAttemptSuccess(successContext);
        }
        
        return result;
        
      } catch (error) {
        lastError = error;
        
        // Clean up attempt-specific resources
        cleanupSignals();
        attemptTimeoutController?.clear();
        
        // Classify the error
        const decision = await classifyError(error, config);
        
        // Create error context
        const errorContext: AttemptErrorContext = {
          ...attemptContext,
          error,
          decision
        };
        
        // Call failure hook
        if (config.onAttemptFailure) {
          await config.onAttemptFailure(errorContext);
        }
        
        // Check if we should retry
        const canRetry = attempt < config.maxAttempts && decision.retryable;
        
        if (!canRetry) {
          // No more retries - call give up hook and throw
          if (config.onGiveUp) {
            const giveUpContext: GiveUpContext = {
              attempts: attempt,
              elapsedMs: Date.now() - startTime,
              lastError: error,
              decision
            };
            await config.onGiveUp(giveUpContext);
          }
          throw error;
        }
        
        // Compute delay for next attempt
        const nextDelayMs = computeDelay(attempt, previousDelayMs, {
          baseDelayMs: config.baseDelayMs,
          maxDelayMs: config.maxDelayMs,
          backoffFactor: config.backoffFactor,
          jitter: config.jitter,
          computeDelayMs: config.computeDelayMs
        });
        
        // Create retry context
        const retryContext: RetryContext = {
          attempt,
          maxAttempts: config.maxAttempts,
          elapsedMs: Date.now() - startTime,
          nextDelayMs,
          previousDelayMs,
          decision,
          error,
          signal: attemptSignal
        };
        
        // Call retry hook
        let behavior: RetryBehavior | undefined;
        if (config.onRetry) {
          const hookResult = await config.onRetry(retryContext);
          if (hookResult && typeof hookResult === 'object') {
            behavior = hookResult;
          }
        }
        
        // Process hook behavior
        if (behavior) {
          if (behavior.skip) {
            if (config.onGiveUp) {
              const giveUpContext: GiveUpContext = {
                attempts: attempt,
                elapsedMs: Date.now() - startTime,
                lastError: error,
                decision
              };
              await config.onGiveUp(giveUpContext);
            }
            throw error;
          }
          
          if (behavior.setMaxAttempts !== undefined) {
            config.maxAttempts = Math.max(attempt, behavior.setMaxAttempts);
          }
          
          // Force retry overrides the decision
          if (behavior.forceRetry) {
            decision.retryable = true;
          }
        }
        
        // Check if we can retry after processing hook behavior
        const finalCanRetry = attempt < config.maxAttempts && decision.retryable;
        
        if (!finalCanRetry) {
          // No more retries - call give up hook and throw
          if (config.onGiveUp) {
            const giveUpContext: GiveUpContext = {
              attempts: attempt,
              elapsedMs: Date.now() - startTime,
              lastError: error,
              decision
            };
            await config.onGiveUp(giveUpContext);
          }
          throw error;
        }
        
        // Use behavior delay override if provided
        const delayMs = behavior?.delayMs ?? nextDelayMs;
        
        // Wait before next attempt
        try {
          await sleep(delayMs, totalTimeoutController?.signal ?? config.signal);
        } catch (sleepError) {
          // Sleep was interrupted - throw the abort/timeout error
          throw sleepError;
        }
        
        previousDelayMs = delayMs;
      } finally {
        cleanupSignals();
        attemptTimeoutController?.clear();
      }
    }
    
    // This should never be reached, but just in case...
    throw lastError ?? new Error('Retry exhausted with unknown error');
    
  } finally {
    totalTimeoutController?.clear();
  }
}

// Helper functions for error detection

/**
 * Extracts HTTP status code from various error formats
 */
function extractHttpStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  
  const errorObj = error as any;
  
  // Direct status property
  if (typeof errorObj.status === 'number') {
    return errorObj.status;
  }
  
  // Response object with status
  if (errorObj.response && typeof errorObj.response.status === 'number') {
    return errorObj.response.status;
  }
  
  // Parse from message like "HTTP 404" or "Request failed with status code 500"
  const message = errorObj.message || '';
  if (typeof message === 'string') {
    const httpMatch = message.match(/HTTP\s+(\d{3})/i);
    if (httpMatch) return parseInt(httpMatch[1]!, 10);
    
    const statusMatch = message.match(/status\s+code\s+(\d{3})/i);
    if (statusMatch) return parseInt(statusMatch[1]!, 10);
  }
  
  return null;
}

/**
 * Extracts Node.js error code from error object
 */
function extractNodeErrorCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  
  const errorObj = error as any;
  return typeof errorObj.code === 'string' ? errorObj.code : null;
}

/**
 * Checks if error is a timeout-related error
 */
function isTimeoutError(error: unknown): boolean {
  if (!error) return false;
  
  const errorObj = error as any;
  const name = errorObj?.name;
  const message = errorObj?.message || '';
  
  return (
    name === 'TimeoutError' ||
    name === 'AbortError' && message.toLowerCase().includes('timeout') ||
    typeof message === 'string' && (
      message.toLowerCase().includes('timeout') ||
      message.toLowerCase().includes('timed out')
    )
  );
}

/**
 * Checks if error is an abort-related error
 */
function isAbortError(error: unknown): boolean {
  if (!error) return false;
  
  const errorObj = error as any;
  return errorObj?.name === 'AbortError';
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