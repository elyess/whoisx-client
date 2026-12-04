import type { Socket } from 'node:net';

export class TimeoutError extends Error {
  public readonly timeoutMs: number;

  public constructor(timeoutMs: number, message?: string) {
    super(message ?? `Operation timed out after ${timeoutMs}ms`);
    this.name = 'TimeoutError';
    this.timeoutMs = timeoutMs;
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, TimeoutError);
    }
  }
}

export interface TimeoutSignalHandle {
  readonly signal: AbortSignal;
  readonly didTimeout: () => boolean;
  readonly clear: () => void;
}

/** Aborts with TimeoutError after timeoutMs (and forwards parent aborts). Call clear() in finally. */
export function createTimeoutSignal(
  timeoutMs: number,
  parent?: AbortSignal,
): TimeoutSignalHandle {
  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = (): void => {
    clearTimeout(timer);
    if (!controller.signal.aborted) {
      controller.abort(parent?.reason ?? new DOMException('Operation aborted', 'AbortError'));
    }
  };

  if (parent?.aborted) {
    controller.abort(parent.reason ?? new DOMException('Operation aborted', 'AbortError'));
    return {
      signal: controller.signal,
      didTimeout: () => false,
      clear: () => {},
    };
  }

  parent?.addEventListener('abort', onParentAbort, { once: true });

  const timer = setTimeout(() => {
    timedOut = true;
    parent?.removeEventListener('abort', onParentAbort);
    if (!controller.signal.aborted) {
      controller.abort(new TimeoutError(timeoutMs));
    }
  }, Math.max(0, timeoutMs));
  timer.unref?.();

  const clear = (): void => {
    clearTimeout(timer);
    parent?.removeEventListener('abort', onParentAbort);
  };

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    clear,
  };
}

export function raceAbortSignals(
  signals: readonly (AbortSignal | undefined)[],
): { readonly signal: AbortSignal; readonly clear: () => void } {
  const active = signals.filter((s): s is AbortSignal => s !== undefined);
  const controller = new AbortController();

  for (const sig of active) {
    if (sig.aborted) {
      controller.abort(sig.reason);
      return { signal: controller.signal, clear: () => {} };
    }
  }

  const listeners: Array<{ sig: AbortSignal; fn: () => void }> = [];
  const clear = (): void => {
    for (const { sig, fn } of listeners) {
      sig.removeEventListener('abort', fn);
    }
    listeners.length = 0;
  };

  for (const sig of active) {
    const fn = (): void => {
      clear();
      if (!controller.signal.aborted) {
        controller.abort(sig.reason);
      }
    };
    sig.addEventListener('abort', fn, { once: true });
    listeners.push({ sig, fn });
  }

  return { signal: controller.signal, clear };
}

export async function withTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  parent?: AbortSignal,
): Promise<T> {
  const handle = createTimeoutSignal(timeoutMs, parent);
  try {
    return await fn(handle.signal);
  } finally {
    handle.clear();
  }
}

export function applySocketTimeout(
  socket: Socket,
  timeoutMs: number,
  options?: {
    readonly signal?: AbortSignal;
    readonly onTimeout?: () => void;
    readonly onAbort?: () => void;
  },
): () => void {
  let cleared = false;

  const timer = setTimeout(() => {
    if (cleared) return;
    cleared = true;
    options?.signal?.removeEventListener('abort', onAbort);
    options?.onTimeout?.();
    if (!socket.destroyed) {
      socket.destroy(new TimeoutError(timeoutMs));
    }
  }, Math.max(0, timeoutMs));
  timer.unref?.();

  const onAbort = (): void => {
    if (cleared) return;
    cleared = true;
    clearTimeout(timer);
    options?.onAbort?.();
    if (!socket.destroyed) {
      socket.destroy(new DOMException('Operation aborted', 'AbortError'));
    }
  };

  if (options?.signal?.aborted) {
    onAbort();
    return () => {};
  }

  options?.signal?.addEventListener('abort', onAbort, { once: true });

  const cleanup = (): void => {
    if (cleared) return;
    cleared = true;
    clearTimeout(timer);
    options?.signal?.removeEventListener('abort', onAbort);
  };

  socket.once('close', cleanup);
  return cleanup;
}
