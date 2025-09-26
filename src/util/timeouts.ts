import type { Socket } from 'node:net';

/**
 * Lightweight error class for timeout operations
 */
export class TimeoutError extends Error {
  override name = 'TimeoutError';
  code = 'ETIMEOUT' as const;

  constructor(message = 'Operation timed out') {
    super(message);
  }
}

/**
 * Creates an AbortSignal that aborts when any of the input signals abort
 * @param signals Array of signals to race, undefined entries are ignored
 * @returns Combined AbortSignal that aborts with the first signal's reason
 */
export function raceAbortSignals(signals: Array<AbortSignal | undefined>): AbortSignal {
  const filteredSignals = signals.filter((s): s is AbortSignal => s != null);
  
  if (filteredSignals.length === 0) {
    // Return a never-aborting signal
    return new AbortController().signal;
  }
  
  if (filteredSignals.length === 1) {
    return filteredSignals[0]!;
  }

  const ctrl = new AbortController();
  const onAbort = (evt: Event) => {
    if (!ctrl.signal.aborted) {
      const source = evt.target as AbortSignal;
      const reason = (source as any).reason ?? createAbortError('Aborted');
      ctrl.abort(reason);
    }
    cleanup();
  };

  const cleanup = () => {
    filteredSignals.forEach(s => s.removeEventListener('abort', onAbort));
  };

  // Add listeners to all signals
  for (const signal of filteredSignals) {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  // Check if any signal is already aborted
  const alreadyAborted = filteredSignals.find(s => s.aborted);
  if (alreadyAborted) {
    const reason = (alreadyAborted as any).reason ?? createAbortError('Aborted');
    ctrl.abort(reason);
    cleanup();
  }

  return ctrl.signal;
}

/**
 * Creates a derived AbortSignal that aborts after the specified timeout
 * and also aborts if an optional parent signal aborts first
 */
export function createTimeoutSignal(
  ms: number,
  options?: { parent?: AbortSignal; reason?: any }
): { controller: AbortController; signal: AbortSignal; clear: () => void; timeoutId: ReturnType<typeof setTimeout> } {
  const ctrl = new AbortController();
  const reason = options?.reason ?? new TimeoutError(`Timed out after ${ms}ms`);
  
  // Set up the timeout
  const timeoutId = setTimeout(() => {
    if (!ctrl.signal.aborted) {
      ctrl.abort(reason);
    }
  }, ms);

  // Set up parent signal handling
  const onParentAbort = () => {
    if (!ctrl.signal.aborted) {
      const parentReason = (options?.parent as any)?.reason ?? createAbortError('Aborted');
      ctrl.abort(parentReason);
    }
    cleanup();
  };

  const cleanup = () => {
    clearTimeout(timeoutId);
    options?.parent?.removeEventListener('abort', onParentAbort);
  };

  // Handle parent signal
  if (options?.parent) {
    if (options.parent.aborted) {
      // Parent is already aborted
      const parentReason = (options.parent as any).reason ?? createAbortError('Aborted');
      ctrl.abort(parentReason);
      cleanup();
    } else {
      // Listen for parent abort
      options.parent.addEventListener('abort', onParentAbort, { once: true });
    }
  }

  return {
    controller: ctrl,
    signal: ctrl.signal,
    clear: cleanup,
    timeoutId
  };
}

/**
 * Convenience wrapper to run an async function with a timeout signal
 * @param fn Function to execute with the timeout signal
 * @param ms Timeout in milliseconds
 * @param options Optional parent signal and custom timeout reason
 */
export async function withTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  ms: number,
  options?: { signal?: AbortSignal; reason?: any }
): Promise<T> {
  const { signal, clear } = createTimeoutSignal(ms, {
    ...(options?.signal && { parent: options.signal }),
    ...(options?.reason && { reason: options.reason })
  });
  
  try {
    return await fn(signal);
  } finally {
    clear();
  }
}

/**
 * Applies timeout behavior to a Node.js Socket with optional AbortSignal integration
 * @param socket The socket to apply timeout to
 * @param ms Timeout in milliseconds
 * @param options Configuration options
 */
export function applySocketTimeout(
  socket: Socket,
  ms: number,
  options?: {
    signal?: AbortSignal;
    onTimeout?: () => void;
    destroyOnTimeout?: boolean;
  }
): { clear: () => void } {
  let cleared = false;

  const onTimeout = () => {
    if (cleared) return;
    
    // Call custom timeout handler if provided
    options?.onTimeout?.();
    
    // Destroy socket by default unless explicitly disabled
    if (options?.destroyOnTimeout !== false) {
      const err = new TimeoutError(`Socket timed out after ${ms}ms`);
      socket.destroy(err as any);
    }
  };

  // Set the socket timeout
  socket.setTimeout(ms, onTimeout);

  // Handle AbortSignal if provided
  const onAbort = () => {
    if (cleared) return;
    
    // Clear socket timeout first
    socket.setTimeout(0);
    
    // Destroy socket with abort error
    const abortError = createAbortError('Aborted');
    socket.destroy(abortError as any);
    cleanup();
  };

  const onClose = () => cleanup();

  const cleanup = () => {
    if (cleared) return;
    cleared = true;
    
    // Clear socket timeout
    socket.setTimeout(0);
    
    // Remove event listeners
    socket.off('close', onClose);
    options?.signal?.removeEventListener('abort', onAbort);
  };

  // Listen for socket close to cleanup
  socket.once('close', onClose);

  // Handle abort signal
  if (options?.signal) {
    if (options.signal.aborted) {
      // Signal is already aborted
      onAbort();
    } else {
      // Listen for future abort
      options.signal.addEventListener('abort', onAbort, { once: true });
    }
  }

  return { clear: cleanup };
}

/**
 * Creates an AbortError that works across Node.js versions
 * Falls back to Error if DOMException is not available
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