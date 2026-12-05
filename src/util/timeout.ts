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
