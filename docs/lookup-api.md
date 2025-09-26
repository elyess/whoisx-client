# WhoisX Lookup API

## Overview

The WhoisX client provides a modern, unified API for domain and IP address lookups using an **RDAP-first strategy with WHOIS fallback**. This API orchestrates multiple lookup protocols and provides comprehensive metadata about transport operations, server chains, and encoding detection.

### Key Features

- **Protocol Orchestration**: Intelligent selection between RDAP and WHOIS
- **UTF-8 Guarantees**: All text output is normalized to UTF-8 with encoding detection
- **Rich Metadata**: Complete transport history, server chains, and timing information
- **Referral Following**: Automatic following of WHOIS referrals with loop prevention
- **Error Handling**: Structured error reporting with retry and timeout support
- **Legacy Compatibility**: Drop-in `whois()` function returning raw UTF-8 strings

## RDAP-First Strategy

The API implements a tiered approach to lookups:

1. **RDAP Attempt**: For supported TLDs and IP ranges, attempt RDAP lookup first
2. **WHOIS Fallback**: If RDAP fails or is unavailable, fall back to WHOIS
3. **Referral Following**: Follow WHOIS referrals automatically with configurable limits

### Fallback Conditions

RDAP → WHOIS fallback occurs when:

- RDAP server returns 404 (not found)
- RDAP server returns 501 (not implemented)
- RDAP request times out
- RDAP service is unavailable
- No RDAP bootstrap data available for the query

## Public API Functions

### `lookup(query, options?)`

Universal lookup that auto-detects query type and applies appropriate strategy.

```ts
import { lookup } from '@elyess/whoisx-client';

const result = await lookup('example.com');
console.log(result.source); // 'rdap' | 'whois'
console.log(result.meta.serverChain); // ['rdap:auto', 'whois.example.com:43']
```

### `lookupDomain(domain, options?)`

Domain-specific lookup with enhanced domain processing.

```ts
import { lookupDomain } from '@elyess/whoisx-client';

const result = await lookupDomain('example.com', {
  transport: 'auto', // 'auto' | 'rdap' | 'whois'
  timeoutMs: 10000,
  whois: {
    followReferrals: true,
    maxReferrals: 5
  }
});
```

### `lookupIp(ip, options?)`

IP address lookup supporting both IPv4 and IPv6.

```ts
import { lookupIp } from '@elyess/whoisx-client';

const result = await lookupIp('8.8.8.8', {
  whois: {
    host: 'whois.arin.net' // Override default server
  }
});
```

### `whois(query, options?)`

Legacy-compatible function returning raw UTF-8 strings.

```ts
import { whois } from '@elyess/whoisx-client';

const rawText = await whois('example.com');
console.log(typeof rawText); // 'string'
```

## Type Definitions

### LookupResult

High-level structured result for the modern API:

```ts
interface LookupResult {
  query: string;                    // Normalized query
  type: 'domain' | 'ip' | 'asn' | 'unknown';
  source: 'rdap' | 'whois';        // Final protocol used
  rdap?: any;                      // RDAP JSON data (when available)
  whoisText?: string;              // UTF-8 WHOIS text (when source='whois')
  meta: RawResult;                 // Complete metadata
}
```

### RawResult

Comprehensive metadata merged across all transport hops:

```ts
interface RawResult {
  query: string;                   // Original query
  type: 'domain' | 'ip' | 'asn' | 'unknown';
  serverChain: string[];           // Ordered list of visited servers
  transportHistory: TransportHop[]; // Detailed per-hop information
  detectedEncoding?: string;       // Detected/assumed encoding
}
```

### TransportHop

Detailed information about a single transport operation:

```ts
interface TransportHop {
  transport: 'rdap' | 'whois';
  server: string;
  port?: number;
  startedAt: string;               // ISO timestamp
  durationMs?: number;
  bytesSent?: number;
  bytesReceived?: number;
  status?: 'ok' | 'timeout' | 'error' | 'not_found' | 'unsupported';
  note?: string;
}
```

### LookupOptions

Configuration options for lookup behavior:

```ts
interface LookupOptions {
  signal?: AbortSignal;            // Cancellation support
  timeoutMs?: number;              // Overall timeout
  transport?: 'auto' | 'rdap' | 'whois'; // Protocol preference
  
  whois?: {
    host?: string;                 // Override WHOIS server
    port?: number;                 // Default: 43
    followReferrals?: boolean;     // Default: true
    maxReferrals?: number;         // Default: 5
    bindAddress?: string;          // Local bind address
  };
  
  rdap?: {
    baseUrl?: string;              // Override RDAP endpoint
    headers?: Record<string, string>; // Custom HTTP headers
  };
}
```

## Transport Orchestration

The API orchestrates multiple transport layers:

### WHOIS TCP Transport

- Uses existing `whoisTcp` implementation from `../transports/whoisTcp.js`
- Provides connection pooling, retries, and timeout handling
- Supports referral parsing and following

### RDAP HTTP Transport

- **TODO**: Not yet implemented
- Will use HTTP/HTTPS for RDAP queries
- Bootstrap server discovery via IANA datasets
- JSON response parsing and normalization

### Encoding Detection

- Uses enhanced encoding detection from `../util/encoding.js`
- Supports multiple character encodings common in WHOIS responses
- Always normalizes output to UTF-8
- Provides detected encoding in metadata

## Error Handling

### Error Types

The API uses structured errors from `../errors.js`:

- `WhoisError`: Base error class with error codes
- `TimeoutError`: Connection or response timeouts
- `AbortError`: Cancelled operations
- `RetryExhaustedError`: All retry attempts failed

### Error Propagation

```ts
try {
  const result = await lookup('example.com');
} catch (error) {
  if (isWhoisError(error)) {
    console.log(error.code); // 'timeout' | 'transport_failure' | etc.
    console.log(error.server); // Server that failed
    console.log(error.attempt); // Attempt number
  }
}
```

### AbortSignal Support

All functions support cancellation via AbortSignal:

```ts
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000);

try {
  const result = await lookup('example.com', {
    signal: controller.signal
  });
} catch (error) {
  if (error.name === 'AbortError') {
    console.log('Operation was cancelled');
  }
}
```

## UTF-8 Text Guarantees

### WHOIS Text Processing

1. **Encoding Detection**: Automatic detection using statistical analysis and BOM detection
2. **Fallback Chain**: UTF-8 → Latin-1 → Windows-1251 → Shift_JIS
3. **Normalization**: CRLF → LF, null byte removal, excessive newline compression
4. **Validation**: Replacement character ratio validation

### Raw UTF-8 Output

- `whois()` function always returns UTF-8 strings
- `LookupResult.whoisText` is always UTF-8 when present
- Original encoding information preserved in `meta.detectedEncoding`

## Referral Following

### Automatic Referrals

The WHOIS implementation automatically follows referrals:

1. **Pattern Matching**: Detects common referral patterns:
   - `ReferralServer: whois://server.example.com`
   - `Registrar WHOIS Server: server.example.com`
   - `whois: server.example.com`

2. **Loop Prevention**: Tracks visited servers to prevent infinite loops
3. **Limits**: Configurable maximum referrals (default: 5)
4. **Metadata**: All hops recorded in `transportHistory`

### Referral Configuration

```ts
const result = await lookupDomain('example.com', {
  whois: {
    followReferrals: true,  // Enable referral following
    maxReferrals: 3,        // Limit to 3 referrals
  }
});

// Check referral chain
console.log(result.meta.serverChain);
// ['whois.verisign-grs.com:43', 'whois.example-registrar.com:43']
```

## Compatibility WHOIS Wrapper

### Legacy Support

The `whois()` function provides backward compatibility:

```ts
// Old API pattern
const rawText = await whois('example.com');

// New API equivalent
const result = await lookupDomain('example.com');
const rawText = result.whoisText;
```

### Behavior Guarantees

- Always returns UTF-8 strings
- Never returns objects or structured data
- Follows same referral logic as structured API
- Supports all lookup options except transport preference
- Throws same error types as structured API

## API Reference Summary

### Functions

- **`lookup(query, options?)`**: Universal auto-detecting lookup
- **`lookupDomain(domain, options?)`**: Domain-specific lookup
- **`lookupIp(ip, options?)`**: IP address lookup
- **`whois(query, options?)`**: Legacy-compatible raw string output

### Key Types

- **`LookupResult`**: Structured result with metadata
- **`RawResult`**: Transport metadata (server chain, history, encoding)
- **`TransportHop`**: Individual operation details
- **`LookupOptions`**: Configuration options

### Re-exports from Main Index

```ts
// Available from main package entry point
import { 
  // New high-level API
  lookup, 
  lookupDomainV2,  // To avoid conflicts with existing lookupDomain
  lookupIpV2,      // To avoid conflicts with existing lookupIp
  whois,
  
  // Types
  type LookupOptionsV2,
  type LookupResultV2,
  type RawResult,
  type TransportHop,
  
  // Existing API (unchanged)
  lookupDomain,    // Original implementation
  lookupIp,        // Original implementation
  // ... other exports
} from '@elyess/whoisx-client';
```

## Known Limitations and TODO

### RDAP Implementation

**Current Status**: RDAP lookup is not yet implemented.

**TODO Items**:

1. **RDAP HTTP Client Transport**
   - Implement HTTP client with timeout and header support
   - Add retry logic for network failures
   - Support custom base URLs and bootstrap discovery

2. **Bootstrap Server Discovery**
   - Use IANA bootstrap datasets for TLD → RDAP server mapping
   - Implement RIR bootstrap for IP address ranges
   - Cache bootstrap data with configurable TTL

3. **JSON Response Processing**
   - Parse RDAP JSON responses according to RFC 9082/9083
   - Map RDAP objects to normalized structure
   - Handle RDAP error responses (4xx/5xx)

4. **Transport History Integration**
   - Record HTTP request/response details in `TransportHop`
   - Include HTTP status codes and headers in metadata
   - Track redirect chains and final endpoints

### Future Enhancements

1. **Batch Operations**: Support for multiple simultaneous lookups
2. **Caching Layer**: Optional response caching with TTL
3. **Rate Limiting**: Built-in rate limiting for server protection
4. **Metrics**: Detailed timing and performance metrics
5. **Configuration**: Global configuration for defaults and overrides

## Migration Notes

### From Legacy APIs

If upgrading from older WHOIS clients:

```ts
// Old pattern
import whois from 'old-whois-client';
const result = await whois.lookup('example.com');

// New pattern - structured API
import { lookupDomain } from '@elyess/whoisx-client';
const result = await lookupDomain('example.com');
console.log(result.whoisText);

// New pattern - compatibility wrapper
import { whois } from '@elyess/whoisx-client';
const result = await whois('example.com');
```

### Breaking Changes

1. **Return Structure**: Modern API returns `LookupResult` objects
2. **Error Types**: Uses structured `WhoisError` instead of generic errors
3. **Encoding**: Always UTF-8 output (was encoding-dependent)
4. **Timeouts**: Configurable timeouts (was fixed)
5. **Referrals**: Automatic referral following (was manual)

## Examples

### Basic Domain Lookup

```ts
import { lookupDomain } from '@elyess/whoisx-client';

const result = await lookupDomain('github.com');

console.log('Source:', result.source);
console.log('Servers visited:', result.meta.serverChain);
console.log('Total operations:', result.meta.transportHistory.length);

if (result.source === 'whois') {
  console.log('WHOIS text length:', result.whoisText?.length);
}
```

### IP Address Lookup with Custom Options

```ts
import { lookupIp } from '@elyess/whoisx-client';

const result = await lookupIp('8.8.8.8', {
  timeoutMs: 15000,
  whois: {
    followReferrals: true,
    maxReferrals: 3
  }
});

// Analyze the lookup path
for (const hop of result.meta.transportHistory) {
  console.log(`${hop.transport} → ${hop.server} (${hop.status}) - ${hop.durationMs}ms`);
}
```

### Error Handling with Retries

```ts
import { lookup, isWhoisError } from '@elyess/whoisx-client';

async function robustLookup(query: string, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await lookup(query, {
        timeoutMs: 10000
      });
    } catch (error) {
      if (isWhoisError(error) && error.code === 'timeout' && attempt < maxAttempts) {
        console.log(`Attempt ${attempt} timed out, retrying...`);
        continue;
      }
      throw error;
    }
  }
}
```

### Legacy Compatibility Usage

```ts
import { whois } from '@elyess/whoisx-client';

// Drop-in replacement for old WHOIS clients
const rawText = await whois('cloudflare.com');
const lines = rawText.split('\n');
const registrar = lines.find(line => 
  line.toLowerCase().includes('registrar:')
);
```

## Quick Start Examples

### Basic Usage

```ts
// Import the new high-level API
import { lookup, lookupDomain, lookupIp, whois } from '@elyess/whoisx-client';

// Universal lookup (auto-detects type)
const result = await lookup('example.com');
console.log(result.source, result.meta.serverChain);

// Domain-specific lookup with options
const domainResult = await lookupDomain('github.com', {
  transport: 'auto', // RDAP-first, WHOIS fallback
  timeoutMs: 10000,
  whois: {
    followReferrals: true,
    maxReferrals: 3
  }
});

// IP address lookup
const ipResult = await lookupIp('8.8.8.8', {
  transport: 'whois', // Skip RDAP, use WHOIS only
  timeoutMs: 8000
});

// Legacy-compatible raw UTF-8 string
const rawText = await whois('cloudflare.com');
console.log(typeof rawText); // 'string'
```

### Working with Results

```ts
import { lookup, isWhoisError } from '@elyess/whoisx-client';

try {
  const result = await lookup('example.com');
  
  console.log('Query:', result.query);
  console.log('Type:', result.type); // 'domain', 'ip', 'asn', 'unknown'
  console.log('Source:', result.source); // 'rdap' or 'whois'
  
  if (result.source === 'whois' && result.whoisText) {
    console.log('WHOIS data length:', result.whoisText.length);
  }
  
  if (result.source === 'rdap' && result.rdap) {
    console.log('RDAP data:', result.rdap);
  }
  
  // Inspect the lookup process
  console.log('Servers contacted:', result.meta.serverChain);
  console.log('Transport operations:', result.meta.transportHistory.length);
  console.log('Detected encoding:', result.meta.detectedEncoding);
  
} catch (error) {
  if (isWhoisError(error)) {
    console.error(`WHOIS error [${error.code}]:`, error.message);
    console.error('Server:', error.server);
    console.error('Attempt:', error.attempt);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

### Advanced Usage with AbortSignal

```ts
import { lookupDomain } from '@elyess/whoisx-client';

// Set up cancellation
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000); // Cancel after 5 seconds

try {
  const result = await lookupDomain('slow-server.example.com', {
    signal: controller.signal,
    timeoutMs: 10000,
    whois: {
      followReferrals: true,
      maxReferrals: 2
    }
  });
  
  console.log('Lookup completed:', result.query);
  
} catch (error) {
  if (error.name === 'AbortError') {
    console.log('Lookup was cancelled');
  } else {
    console.error('Lookup failed:', error);
  }
}
```

## Migration Guide

### From Legacy WHOIS Clients

If you're migrating from an existing WHOIS library:

```ts
// OLD: Using legacy WHOIS library
import whois from 'old-whois-library';
const oldResult = await whois.lookup('example.com');
console.log(oldResult.raw_text);

// NEW: Using whoisx-client structured API
import { lookupDomain } from '@elyess/whoisx-client';
const newResult = await lookupDomain('example.com');
console.log(newResult.whoisText);

// NEW: Using whoisx-client compatibility wrapper (minimal changes)
import { whois } from '@elyess/whoisx-client';
const compatResult = await whois('example.com'); // Returns raw string
console.log(compatResult);
```

### Breaking Changes Summary

1. **Return Structure**: New API returns `LookupResult` objects with metadata
2. **Error Types**: Uses structured `WhoisError` instead of generic errors
3. **Encoding**: Always UTF-8 output (previously encoding-dependent)
4. **Timeouts**: Configurable timeouts (previously fixed)
5. **Referrals**: Automatic referral following (previously manual or unsupported)
6. **RDAP Support**: RDAP-first strategy with WHOIS fallback (previously WHOIS-only)
