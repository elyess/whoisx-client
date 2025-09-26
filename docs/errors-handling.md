# Error Handling in whoisx-client

## Goals

1. **Unify error handling** with typed errors and standardized error codes across all transport layers (WHOIS, RDAP, HTTP, TCP)
2. **Carry metadata** to help consumers understand context (server, attempt number, underlying cause)
3. **Expose public API** for error branching that allows consumers to handle different error conditions appropriately

## Error Codes

The following error codes will be supported initially:

- **`timeout`** - Operation timed out (connection timeout, read timeout, etc.)
- **`aborted`** - Operation was aborted by user or AbortSignal
- **`referral_limit`** - Too many referrals followed during WHOIS lookup
- **`transport_failure`** - Transport layer failure (connection refused, DNS resolution failed, etc.)
- **`rdap_unavailable`** - RDAP service is unavailable or not implemented

## Metadata Structure

Each `WhoisError` will carry optional metadata:

- **`server?: string`** - The hostname/identifier of the server being queried when the error occurred
- **`attempt?: number`** - The current attempt number (starting at 1) if retries are involved
- **`cause?: unknown`** - The original underlying error that caused this WhoisError (for debugging)

## Public API

Consumers can import error handling utilities:

```ts
import { lookupDomain, WhoisError, isWhoisError } from 'whoisx-client';

try {
  const result = await lookupDomain('example.com');
} catch (error) {
  if (isWhoisError(error)) {
    switch (error.code) {
      case 'timeout':
        // Handle timeout - maybe retry or show user-friendly message
        console.log(`Timeout querying ${error.server} (attempt ${error.attempt})`);
        break;
      case 'transport_failure':
        // Handle transport issues - suggest different approach
        break;
      case 'rdap_unavailable':
        // Fall back to WHOIS-only lookup
        break;
      // ... other cases
    }
  } else {
    // Handle unexpected errors
    console.error('Unexpected error:', error);
  }
}
```

## Implementation Plan

### Core Components

1. **`src/errors.ts`** - Define `WhoisError` class, error codes, metadata interface, and type guards
2. **Error mapping** - Centralized `mapToWhoisError` function to convert native errors (timeouts, network errors) to typed `WhoisError` instances
3. **Replace bare throws** - Update existing `throw new Error()` calls to use `WhoisError` with appropriate codes and metadata

### Error Mapping Strategy

The `mapToWhoisError` function will detect common error patterns:

- **Node.js timeout codes**: `ETIMEDOUT`, `ESOCKETTIMEDOUT`, etc. → `timeout`
- **AbortError**: `name === 'AbortError'` → `aborted`
- **Transport messages**: "not implemented", "unsupported transport" → `transport_failure`
- **RDAP signals**: "RDAP unavailable", HTTP 503 from RDAP → `rdap_unavailable`

### Test Strategy

Unit tests will cover:

1. **Error construction** - Verify `WhoisError` carries codes and metadata correctly
2. **Type guards** - Ensure `isWhoisError` works properly
3. **Error mapping** - Test `mapToWhoisError` for different input error types:
   - Timeout scenarios (Node codes, TimeoutError)
   - Abort scenarios (AbortError)
   - Transport failures (connection refused, unsupported transport)
4. **Integration** - Verify actual throw sites produce correct error codes in realistic scenarios

### Migration Strategy

This is designed as a non-breaking change:
- Existing error messages are preserved where possible
- New metadata is additive
- Type guards allow consumers to opt into structured error handling

## API Reference

### WhoisError Class

The `WhoisError` class extends the standard `Error` with additional properties:

```ts
class WhoisError extends Error {
  readonly name: 'WhoisError';
  readonly code: WhoisErrorCode;
  readonly server?: string;    // Server that was being queried
  readonly attempt?: number;   // Attempt number (starting at 1)
  readonly cause?: unknown;    // Original underlying error
  
  constructor(code: WhoisErrorCode, message: string, meta?: WhoisErrorMeta);
  toJSON(): object;            // Serializes to JSON-safe object
}
```

### Error Codes

- **`timeout`** - Operation timed out (connection timeout, read timeout, etc.)
- **`aborted`** - Operation was aborted by user or AbortSignal  
- **`referral_limit`** - Too many referrals followed during WHOIS lookup
- **`transport_failure`** - Transport layer failure (connection refused, DNS resolution failed, etc.)
- **`rdap_unavailable`** - RDAP service is unavailable or not implemented

### Type Guard

```ts
function isWhoisError(err: unknown): err is WhoisError
```

Safely checks if an error is a `WhoisError` instance.

### Usage Examples

#### Basic Error Handling

```ts
import { lookupDomain, isWhoisError } from 'whoisx-client';

try {
  const result = await lookupDomain('example.com');
  console.log(result.raw);
} catch (error) {
  if (isWhoisError(error)) {
    console.log(`WHOIS error [${error.code}]: ${error.message}`);
    if (error.server) {
      console.log(`Server: ${error.server}`);
    }
  } else {
    console.error('Unexpected error:', error);
  }
}
```

#### Branching on Error Codes

```ts
import { lookupDomain, isWhoisError } from 'whoisx-client';

try {
  const result = await lookupDomain('example.com');
} catch (error) {
  if (isWhoisError(error)) {
    switch (error.code) {
      case 'timeout':
      case 'aborted':
        // Retry with exponential backoff
        console.log('Retrying due to timeout...');
        break;
      case 'referral_limit':
        // Inform user about recursion limit
        console.log('Too many referrals, try direct server query');
        break;
      case 'transport_failure':
        // Suggest using a different environment/transport
        console.log('Network error, check connectivity');
        break;
      case 'rdap_unavailable':
        // Fall back to traditional WHOIS
        console.log('RDAP unavailable, falling back to WHOIS');
        break;
    }
  }
}
```

#### With AbortSignal

```ts
import { lookupDomain, isWhoisError } from 'whoisx-client';

const controller = new AbortController();
setTimeout(() => controller.abort(), 5000); // Cancel after 5s

try {
  const result = await lookupDomain('slow-server.com', {
    signal: controller.signal
  });
} catch (error) {
  if (isWhoisError(error) && error.code === 'aborted') {
    console.log('Lookup was cancelled by user');
  }
}
```

## Future Extensions

- **Retry policies** - Error codes can inform automatic retry strategies
- **Metrics** - Error codes enable better observability and monitoring
- **Regional handling** - Server metadata enables region-specific error handling
- **Rate limiting** - Transport failures can trigger adaptive rate limiting
