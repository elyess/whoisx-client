# Timeouts and Retry Utilities

## Problem Statement

The existing timer and abort wiring in `src/index.ts.old` around line 86 contains duplicated logic for:
- Socket timeout handling with proper cleanup
- AbortSignal integration for cancellation
- Timer and event listener management

We need shared utilities to eliminate duplication and provide:
1. **Socket and fetch timeout utilities** with consistent behavior
2. **Retry helper with jitter** and abort support
3. **Unified error handling** for timeout and abort scenarios

## Target APIs

### src/util/timeouts.ts

Provides timeout and abort signal utilities:

- `TimeoutError` - Lightweight error class for timeouts
- `createTimeoutSignal` - Creates derived AbortSignal with timeout + parent chaining
- `withTimeout` - Convenience wrapper for timeout-wrapped async functions
- `raceAbortSignals` - Combine multiple signals into one
- `applySocketTimeout` - Node-specific socket timeout utility

### src/util/retryWithJitter.ts

Provides configurable retry logic:

- `retryWithJitter` - Async task retry with exponential backoff, jitter, and abort support
- Configurable retry policies (constant/exponential backoff, full/no jitter)
- Per-attempt timeout support
- Abort signal propagation across retries

## Compatibility Notes

### Node.js vs Browser
- Core utilities use standard AbortController/AbortSignal APIs (Node 18+, modern browsers)
- Node-specific features (socket timeout) are isolated to avoid browser import issues
- DOMException used for AbortError consistency where available, fallback to Error otherwise

### Error Handling
- `TimeoutError` with predictable shape and error codes
- `AbortError` using DOMException when available
- Preserve error causality and metadata for debugging

## Migration Guide

### For Transport Authors

Replace manual timeout/abort logic:

```ts
// Before: Manual timeout management
const timeout = setTimeout(() => socket.destroy(new Error('ETIMEDOUT')), ms);
const onAbort = () => socket.destroy(new Error('AbortError'));
if (signal) signal.addEventListener('abort', onAbort);
// ... cleanup logic

// After: Using utilities
import { applySocketTimeout } from '../util/timeouts.js';
const { clear } = applySocketTimeout(socket, ms, { signal });
// Automatic cleanup on socket close/abort
```

### For Retry Logic

```ts
// Before: Custom retry with setTimeout
let attempts = 0;
while (attempts < maxAttempts) {
  try {
    return await doWork();
  } catch (err) {
    attempts++;
    if (attempts >= maxAttempts) throw err;
    await sleep(backoffMs);
  }
}

// After: Using retryWithJitter
import { retryWithJitter } from '../util/retryWithJitter.js';
return retryWithJitter(
  async (attempt, signal) => doWork({ signal }),
  { retries: 3, minDelay: 100, maxDelay: 2000, timeoutPerAttempt: 1000 }
);
```

## Current Behavior Analysis (tcpQuery at line 86)

Existing implementation details from `src/index.ts.old:86-136`:

### Socket Timeout Implementation
- Creates timeout with `setTimeout(() => socket.destroy(new Error('ETIMEDOUT')), timeout)`
- Default timeout: 6000ms (6 seconds)
- Timeout destroys socket with 'ETIMEDOUT' error message
- Timer is cleared in cleanup function on success/error/close

### AbortSignal Implementation
- Checks `opts.signal.aborted` early and rejects immediately with 'AbortError'
- Adds 'abort' listener with `{ once: true }` option
- On abort: destroys socket with new Error('AbortError')
- Removes listener in cleanup function

### Cleanup Pattern
- `cleanup()` function called on error, close, and decode fallbacks
- Clears timeout timer with `clearTimeout(timer)`
- Removes abort event listener if signal exists
- Ensures no timer/listener leaks

### Error Handling
- Timeout: `new Error('ETIMEDOUT')` 
- Abort: `new Error('AbortError')`
- Max size: `new Error('EMAXSIZE')`
- Socket errors: propagated as-is

## Usage Examples

### Basic Timeout Usage

```ts
import { createTimeoutSignal, withTimeout, applySocketTimeout } from './util/timeouts.js';

// Fetch with parent AbortSignal and 5s timeout
const parentSignal = new AbortController().signal;
const { signal, clear } = createTimeoutSignal(5000, { parent: parentSignal });
try {
  const res = await fetch(url, { signal });
  // Process response...
} finally {
  clear(); // Always clean up!
}

// Convenience wrapper for timeout operations
const result = await withTimeout(
  async (signal) => {
    const response = await fetch(url, { signal });
    return response.json();
  },
  5000, // 5 second timeout
  { signal: parentSignal } // Optional parent signal
);

// Apply timeout to Node.js socket
import net from 'node:net';
const socket = net.createConnection({ host: 'example.com', port: 43 });
const { clear: clearTimeout } = applySocketTimeout(socket, 6000, { 
  signal: parentSignal,
  onTimeout: () => console.log('Socket timed out!')
});
// Timeout automatically cleans up when socket closes
```

### Retry with Jitter Examples

```ts
import { retryWithJitter } from './util/retryWithJitter.js';

// Basic retry with exponential backoff and jitter
const result = await retryWithJitter(
  async (attempt, signal) => {
    console.log(`Attempt ${attempt}`);
    return await doApiCall({ signal });
  },
  {
    retries: 3,
    minDelay: 100,
    maxDelay: 2000,
    backoff: 'exponential',
    jitter: 'full'
  }
);

// Retry with per-attempt timeout and parent signal
const complexResult = await retryWithJitter(
  async (attempt, signal) => doWork({ signal }),
  { 
    retries: 4, 
    minDelay: 100, 
    maxDelay: 2000, 
    timeoutPerAttempt: 1000, // Each attempt times out after 1s
    signal: parentSignal,     // Can be cancelled externally
    onRetry: (error, { attempt, nextDelay }) => {
      console.log(`Attempt ${attempt} failed: ${error.message}`);
      console.log(`Retrying in ${nextDelay}ms...`);
    }
  }
);

// Custom retry logic
const customRetry = await retryWithJitter(
  async (attempt) => await riskyOperation(),
  {
    retries: 5,
    shouldRetry: (error, attempt) => {
      // Only retry on specific error types
      return error.code === 'NETWORK_ERROR' && attempt < 3;
    }
  }
);
```

### Transport Integration

```ts
// Before: Manual timeout management in transport
const timeout = setTimeout(() => socket.destroy(new Error('ETIMEDOUT')), 6000);
const onAbort = () => socket.destroy(new Error('AbortError'));
if (signal) signal.addEventListener('abort', onAbort);
// ... cleanup logic

// After: Using utilities
import { applySocketTimeout } from '../util/timeouts.js';
const { clear } = applySocketTimeout(socket, 6000, { signal });
// Automatic cleanup on socket close/abort
```

## Transport Development Guidelines

**All new transports MUST use these utilities for consistency and correctness:**

1. **Use `applySocketTimeout`** for Node.js socket operations
2. **Use `createTimeoutSignal`** for fetch operations  
3. **Use `withTimeout`** for convenient timeout wrapping
4. **Use `retryWithJitter`** for transport-layer retry logic
5. **Always call `.clear()`** in cleanup/finally blocks

## Implementation Status

- [x] Extract timer/abort logic from `src/core/client.ts:performRawQuery`
- [x] Implement `src/util/timeouts.ts`
- [x] Implement `src/util/retryWithJitter.ts`
- [x] Add comprehensive unit tests
- [x] Refactor `src/core/client.ts` to use `applySocketTimeout`
- [x] Update transport stubs with TODO comments for future implementation
- [ ] Validate no behavioral regressions with integration tests
