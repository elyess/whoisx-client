export type WhoisErrorCode =
  | 'invalid_query'
  | 'timeout'
  | 'connect_timeout'
  | 'response_timeout'
  | 'aborted'
  | 'referral_limit'
  | 'transport_failure'
  | 'rdap_unavailable'
  | 'rdap_timeout'
  | 'rdap_not_found'
  | 'rate_limited'
  | 'retry_exhausted'
  | 'max_size_exceeded';

export type TimeoutPhase = 'connect' | 'response';

export interface WhoisErrorDetails {
  readonly server?: string;
  readonly attempt?: number;
  readonly attempts?: number;
  readonly phase?: TimeoutPhase;
  readonly statusCode?: number;
  readonly retryAfterMs?: number;
  readonly cause?: unknown;
}

export class WhoisError extends Error {
  public readonly code: WhoisErrorCode;
  public readonly server?: string;
  public readonly attempt?: number;
  public readonly attempts?: number;
  public readonly phase?: TimeoutPhase;
  public readonly statusCode?: number;
  public readonly retryAfterMs?: number;

  public constructor(code: WhoisErrorCode, message: string, details?: WhoisErrorDetails) {
    super(message, details?.cause !== undefined ? { cause: details.cause } : undefined);
    this.name = 'WhoisError';
    this.code = code;

    if (details?.server !== undefined) this.server = details.server;
    if (details?.attempt !== undefined) this.attempt = details.attempt;
    if (details?.attempts !== undefined) this.attempts = details.attempts;
    if (details?.phase !== undefined) this.phase = details.phase;
    if (details?.statusCode !== undefined) this.statusCode = details.statusCode;
    if (details?.retryAfterMs !== undefined) this.retryAfterMs = details.retryAfterMs;

    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, WhoisError);
    }
  }

  public toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      ...(this.server !== undefined && { server: this.server }),
      ...(this.attempt !== undefined && { attempt: this.attempt }),
      ...(this.attempts !== undefined && { attempts: this.attempts }),
      ...(this.phase !== undefined && { phase: this.phase }),
      ...(this.statusCode !== undefined && { statusCode: this.statusCode }),
      ...(this.retryAfterMs !== undefined && { retryAfterMs: this.retryAfterMs }),
    };
  }
}

export function isWhoisError(error: unknown): error is WhoisError {
  return error instanceof WhoisError;
}

export function createTimeoutError(
  phase: TimeoutPhase,
  timeoutMs: number,
  server?: string,
  attempt?: number,
): WhoisError {
  const code: WhoisErrorCode = phase === 'connect' ? 'connect_timeout' : 'response_timeout';
  const label = phase === 'connect' ? 'Connection' : 'Response';
  return new WhoisError(code, `${label} timed out after ${timeoutMs}ms`, {
    phase,
    ...(server !== undefined && { server }),
    ...(attempt !== undefined && { attempt }),
  });
}

export function createMaxSizeError(
  maxBytes: number,
  server?: string,
  attempt?: number,
): WhoisError {
  return new WhoisError(
    'max_size_exceeded',
    `Response exceeded maximum allowed size of ${maxBytes} bytes`,
    {
      ...(server !== undefined && { server }),
      ...(attempt !== undefined && { attempt }),
    },
  );
}

export function createRetryExhaustedError(
  lastError: unknown,
  attempts: number,
  server?: string,
): WhoisError {
  const lastMessage = lastError instanceof Error ? lastError.message : String(lastError);
  return new WhoisError(
    'retry_exhausted',
    `Request failed after ${attempts} attempts: ${lastMessage}`,
    {
      attempts,
      cause: lastError,
      ...(server !== undefined && { server }),
    },
  );
}

const TIMEOUT_NODE_CODES = new Set([
  'ETIMEOUT',
  'ETIMEDOUT',
  'ESOCKETTIMEDOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
  'UND_ERR_CONNECT_TIMEOUT',
]);

export function mapToWhoisError(
  error: unknown,
  fallbackCode: WhoisErrorCode = 'transport_failure',
  details?: Omit<WhoisErrorDetails, 'cause'>,
): WhoisError {
  if (isWhoisError(error)) {
    return error;
  }

  const errObj = error instanceof Error ? error : undefined;
  const nodeCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : undefined;
  const message = errObj?.message ?? String(error);

  if (errObj?.name === 'AbortError' || nodeCode === 'ABORT_ERR') {
    return new WhoisError('aborted', message || 'Operation aborted', {
      ...details,
      cause: error,
    });
  }

  if (errObj?.name === 'TimeoutError' || (nodeCode !== undefined && TIMEOUT_NODE_CODES.has(nodeCode))) {
    return new WhoisError('timeout', message || 'Operation timed out', {
      ...details,
      cause: error,
    });
  }

  if (nodeCode === 'RDAP_UNAVAILABLE') {
    return new WhoisError('rdap_unavailable', message || 'RDAP service unavailable', {
      ...details,
      cause: error,
    });
  }

  return new WhoisError(fallbackCode, message || 'Transport failure', {
    ...details,
    cause: error,
  });
}
