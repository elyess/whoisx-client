// src/errors.ts

export type WhoisErrorCode =
  | 'timeout'
  | 'aborted'
  | 'referral_limit'
  | 'transport_failure'
  | 'rdap_unavailable'
  | 'rdap_timeout'        // RDAP HTTP request timeout
  | 'rdap_not_found'     // RDAP 404 - domain/resource not found
  | 'connect_timeout'
  | 'response_timeout'
  | 'retry_exhausted'
  | 'max_size_exceeded';

export interface WhoisErrorMeta {
  server?: string;
  attempt?: number;
  cause?: unknown;
  phase?: 'connect' | 'response';
  attempts?: number;
  lastError?: Error;
}

export class WhoisError extends Error {
  readonly code: WhoisErrorCode;
  readonly server?: string;
  readonly attempt?: number;
  readonly cause?: unknown;
  readonly phase?: 'connect' | 'response';
  readonly attempts?: number;
  readonly lastError?: Error;

  constructor(code: WhoisErrorCode, message: string, meta: WhoisErrorMeta = {}) {
    super(message);
    this.name = 'WhoisError';
    this.code = code;
    if (meta.server !== undefined) this.server = meta.server;
    if (meta.attempt !== undefined) this.attempt = meta.attempt;
    if (meta.cause !== undefined) this.cause = meta.cause;
    if (meta.phase !== undefined) this.phase = meta.phase;
    if (meta.attempts !== undefined) this.attempts = meta.attempts;
    if (meta.lastError !== undefined) this.lastError = meta.lastError;
    
    // Enable proper stack traces in V8
    if (typeof (Error as any).captureStackTrace === 'function') {
      (Error as any).captureStackTrace(this, WhoisError);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      server: this.server,
      attempt: this.attempt,
      phase: this.phase,
      attempts: this.attempts,
    };
  }
}

export function isWhoisError(err: unknown): err is WhoisError {
  return (
    !!err &&
    typeof err === 'object' &&
    (err as any).name === 'WhoisError' &&
    typeof (err as any).code === 'string'
  );
}

// Internal helpers for mapping native errors to WhoisError
const TIMEOUT_NODE_CODES = new Set([
  'ETIMEOUT',
  'ETIMEDOUT', 
  'ESOCKETTIMEDOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
]);

export function mapToWhoisError(
  error: unknown,
  fallback: { 
    code: WhoisErrorCode; 
    message: string; 
    server?: string; 
    attempt?: number;
  } = {
    code: 'transport_failure',
    message: 'WHOIS transport failure',
  }
): WhoisError {
  // Extract basic fields when present
  const anyErr = error as any;
  const name = anyErr?.name as string | undefined;
  const msg = (anyErr?.message as string | undefined) ?? fallback.message;
  const nodeCode = anyErr?.code as string | undefined;

  // Helper to create metadata object without undefined values
  const createMeta = (server?: string, attempt?: number): WhoisErrorMeta => {
    const meta: WhoisErrorMeta = { cause: error };
    if (server !== undefined) meta.server = server;
    if (attempt !== undefined) meta.attempt = attempt;
    return meta;
  };

  // Abort signal errors
  if (name === 'AbortError' || nodeCode === 'ABORT_ERR') {
    return new WhoisError('aborted', msg || 'Operation aborted', 
      createMeta(fallback.server, fallback.attempt)
    );
  }

  // Timeouts (Node, undici, sockets)
  if (TIMEOUT_NODE_CODES.has(String(nodeCode)) || name === 'TimeoutError') {
    return new WhoisError('timeout', msg || 'Operation timed out', 
      createMeta(fallback.server, fallback.attempt)
    );
  }

  // Unsupported/absent transports or selection failures
  const lowerMsg = (msg || '').toLowerCase();
  if (
    lowerMsg.includes('unsupported transport') ||
    lowerMsg.includes('transport not available') ||
    lowerMsg.includes('no transport') ||
    lowerMsg.includes('not implemented')
  ) {
    return new WhoisError('transport_failure', msg, 
      createMeta(fallback.server, fallback.attempt)
    );
  }

  // RDAP unavailability signals (e.g., HTTP status or explicit message)
  if (
    lowerMsg.includes('rdap unavailable') ||
    lowerMsg.includes('rdap not available') ||
    lowerMsg.includes('rdap service') ||
    lowerMsg.startsWith('rdap ') ||
    nodeCode === 'RDAP_UNAVAILABLE'
  ) {
    return new WhoisError('rdap_unavailable', msg, 
      createMeta(fallback.server, fallback.attempt)
    );
  }

  // Referral limit will be thrown explicitly where it occurs; fall back otherwise
  return new WhoisError(fallback.code, msg, 
    createMeta(fallback.server, fallback.attempt)
  );
}

/**
 * Creates transport-specific timeout errors with phase information
 */
export function createTimeoutError(
  phase: 'connect' | 'response',
  timeoutMs: number,
  server?: string,
  attempt?: number
): WhoisError {
  const code = phase === 'connect' ? 'connect_timeout' : 'response_timeout';
  const message = `${phase} timeout after ${timeoutMs}ms`;
  const meta: WhoisErrorMeta = { phase };
  if (server !== undefined) meta.server = server;
  if (attempt !== undefined) meta.attempt = attempt;

  return new WhoisError(code, message, meta);
}

/**
 * Creates retry exhausted error wrapping the last error
 */
export function createRetryExhaustedError(
  lastError: Error,
  attempts: number,
  server?: string
): WhoisError {
  const message = `Retry exhausted after ${attempts} attempts`;
  const meta: WhoisErrorMeta = {
    lastError,
    attempts,
    cause: lastError,
  };
  if (server !== undefined) meta.server = server;

  return new WhoisError('retry_exhausted', message, meta);
}

/**
 * Creates max size exceeded error
 */
export function createMaxSizeError(
  maxBytes: number,
  server?: string,
  attempt?: number
): WhoisError {
  const message = `Response size exceeded ${maxBytes} bytes limit`;
  const meta: WhoisErrorMeta = {};
  if (server !== undefined) meta.server = server;
  if (attempt !== undefined) meta.attempt = attempt;

  return new WhoisError('max_size_exceeded', message, meta);
}
