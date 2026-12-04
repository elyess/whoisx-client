# Encoding, Retry, Timeout & Error Utilities

## Encoding

### `decodeToUtf8(buffer, options?)`

```ts
function decodeToUtf8(buffer: Buffer, options?: DecodeOptions): DecodeResult
```

Decodes any raw `Buffer` into a UTF-8 string (`encoding: 'utf-8'`) and returns encoding metadata (`meta`). Never throws, even on arbitrary binary bytes.

- `profile`: `'whois'` (default; converts CRLF to LF, strips BOM/NUL/control bytes, applies NFC, trims trailing spaces per line, collapses 4+ blank lines) or `'rdap'` (strips BOM and NUL only so JSON stays untouched).
- `httpContentType`: HTTP `Content-Type` header for charset extraction and header-vs-chardet arbitration.
- `tldHint`: TLD string (e.g. `'jp'`, `'ru'`, `'de'`) used to try common regional encodings first when the buffer isn't valid UTF-8.

### `parseCharsetFromContentType(contentType)` / `normalizeCharsetName(raw)`

```ts
function parseCharsetFromContentType(contentType: string | undefined): string | undefined
function normalizeCharsetName(raw: string | undefined): string | undefined
```

Extracts and normalizes charset aliases (`'SJIS'` -> `'shift_jis'`, `'win1251'` -> `'windows-1251'`, `'latin1'` -> `'iso-8859-1'`).

## Retry

### `retry(operation, options?)`

```ts
function retry<T>(
  operation: (attempt: number) => Promise<T>,
  options?: RetryOptions,
): Promise<RetryExecutionResult<T>>
```

Retries an async function with exponential backoff, jitter (`'none' | 'full' | 'equal' | 'decorrelated'`), `AbortSignal`-aware sleep, `totalTimeoutMs`, and `WhoisError.retryAfterMs` support.

### `computeBackoffDelay(attempt, options)` / `isRetryableError(error)`

```ts
function computeBackoffDelay(attempt: number, options: ...): number
function isRetryableError(error: unknown): boolean
```

Standalone backoff calculation and error retryability check (`WhoisError` codes, HTTP status codes, Node errno codes, `AbortError`, `TimeoutError`).

## Timeouts & `AbortSignal`

```ts
class TimeoutError extends Error { readonly timeoutMs: number }

function createTimeoutSignal(timeoutMs: number, parent?: AbortSignal): TimeoutSignalHandle
function withTimeout<T>(fn: (signal: AbortSignal) => Promise<T>, timeoutMs: number, parent?: AbortSignal): Promise<T>
function raceAbortSignals(signals: readonly (AbortSignal | undefined)[]): { signal: AbortSignal; clear: () => void }
function applySocketTimeout(socket: Socket, timeoutMs: number, options?: ...): () => void
```

Always call `.clear()` in a `finally` block so timers and abort listeners don't leak.

## Errors

```ts
class WhoisError extends Error {
  readonly code: WhoisErrorCode;
  readonly server?: string;
  readonly attempt?: number;
  readonly attempts?: number;
  readonly phase?: 'connect' | 'response';
  readonly statusCode?: number;
  readonly retryAfterMs?: number;
  toJSON(): Record<string, unknown>;
}

function isWhoisError(error: unknown): error is WhoisError
function mapToWhoisError(error: unknown, fallbackCode?: WhoisErrorCode, details?: ...): WhoisError
function createTimeoutError(phase: TimeoutPhase, timeoutMs: number, server?: string, attempt?: number): WhoisError
function createMaxSizeError(maxBytes: number, server?: string, attempt?: number): WhoisError
function createRetryExhaustedError(lastError: unknown, attempts: number, server?: string): WhoisError
```
