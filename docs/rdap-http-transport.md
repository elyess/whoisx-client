# RDAP HTTP Transport Implementation

## Overview

This document describes the implementation of the RDAP (Registration Data Access Protocol) HTTP transport for the whoisx-client library. The transport provides a modern alternative to legacy WHOIS TCP queries using standardized JSON over HTTPS.

## Goals

- **HTTP-based queries**: Use fetch() with proper retry/backoff for RDAP endpoints
- **UTF-8 JSON handling**: Always return UTF-8 encoded responses with structured metadata
- **WHOIS compatibility**: Convert RDAP JSON responses to WHOIS-like text format for consistency
- **Error mapping**: Map HTTP failures to appropriate WhoisError codes
- **Abort support**: Full AbortSignal integration for cancellation
- **Test coverage**: Comprehensive mocking for success, 404, 429, timeout, and abort scenarios

## Non-Goals

- RDAP server discovery/bootstrap (handled separately)
- Raw JSON pass-through (always normalize to text)
- Custom JSON parsers (use standard Response.json())

## API Design

### Function Signature

```typescript
export interface RdapHttpOptions {
  url?: string;                    // Full RDAP URL override
  baseUrl?: string;               // Base URL for type composition
  timeoutMs?: number;             // Per-attempt timeout (default: 10000)
  retries?: number;               // Total retry attempts (default: 3)
  headers?: Record<string, string>; // Custom HTTP headers
  fetchImpl?: typeof fetch;       // Injectable fetch for testing
  signal?: AbortSignal;          // External cancellation signal
}

export async function rdapHttp(query: string, options?: RdapHttpOptions): Promise<LookupResult>;
```

### URL Resolution Logic

1. If `options.url` provided → use directly
2. Else if `options.baseUrl` provided → compose with inferred object type
3. Else → use default aggregator `https://rdap.org/{type}/{query}`

Object type inference:
- IPv4/IPv6 pattern → `ip`
- `AS\d+` pattern → `autnum`  
- Default → `domain`

## Error Handling Matrix

| HTTP Status | Action | WhoisError Code | Retry |
|-------------|--------|-----------------|-------|
| 200 | Parse JSON, format response | - | No |
| 404 | Domain/resource not found | `rdap_not_found` | No |
| 429 | Rate limited | Last error after retries | Yes (with Retry-After) |
| 5xx | Server error | Last error after retries | Yes |
| 4xx (other) | Client error | `transport_failure` | No |
| Timeout | Request timeout | `rdap_timeout` | No |
| Network | Connection failure | Retry or `transport_failure` | Yes |

## Retry Policy

- **Base Strategy**: Use `retryWithJitter` with exponential backoff
- **Retry-After Header**: Honor for 429 responses (parse seconds or HTTP-date)
- **Max Attempts**: 3 total attempts (2 retries) by default
- **Backoff**: 250ms base delay with full jitter
- **Non-Retryable**: Abort errors, 404, other 4xx, timeouts

## RDAP to WHOIS Text Normalization

### Domain Objects

Output format (stable ordering):
```
Domain Name: EXAMPLE.COM
Registry Domain ID: D123456789-LROR
Registrar: Example Registrar Inc.
Registrar IANA ID: 1234
Updated Date: 2023-12-15T10:30:00Z
Creation Date: 2000-01-01T12:00:00Z
Registry Expiry Date: 2024-01-01T12:00:00Z
Domain Status: clientDeleteProhibited https://icann.org/epp#clientDeleteProhibited
Domain Status: clientTransferProhibited https://icann.org/epp#clientTransferProhibited
Name Server: NS1.EXAMPLE.COM
Name Server: NS2.EXAMPLE.COM
DNSSEC: unsigned
RDAP Server: https://rdap.verisign.com/com/v1
```

### IP Network Objects

```
NetRange: 192.0.2.0 - 192.0.2.255
CIDR: 192.0.2.0/24
NetName: EXAMPLE-NET
NetHandle: NET-192-0-2-0-1
Organization: Example Organization (EXAMPLEORG)
Country: US
Updated Date: 2023-06-15T14:20:00Z
RDAP Server: https://rdap.arin.net/registry
```

### Autonomous System Objects

```
ASNumber: 64496
ASName: EXAMPLE-AS
Organization: Example AS Organization
Country: US
Updated Date: 2023-08-10T09:45:00Z
RDAP Server: https://rdap.arin.net/registry
```

## Metadata Extraction

Extract structured metadata from RDAP JSON:

```typescript
interface RdapMetadata {
  objectClassName: string;
  handle?: string;
  ldhName?: string;
  unicodeName?: string;
  status?: string[];
  rdapConformance?: string[];
  links?: Array<{ rel: string; href: string; type?: string }>;
  events?: Array<{ eventAction: string; eventDate: string }>;
  nameservers?: Array<{ ldhName?: string; unicodeName?: string; ipAddresses?: any }>;
  secureDNS?: any;
  entities?: Array<{ handle?: string; roles?: string[]; vcard?: any; publicIds?: any[] }>;
  network?: {
    startAddress?: string;
    endAddress?: string;
    ipVersion?: string;
    name?: string;
    type?: string;
    country?: string;
    startAutnum?: number;
    endAutnum?: number;
  };
}
```

## AbortSignal Handling

- **External Signal**: Passed via `options.signal`, cancels all attempts immediately
- **Timeout Signal**: Internal per-attempt timeout, distinguishable from external abort
- **Signal Composition**: Chain external + timeout signals properly
- **Cleanup**: Remove listeners and clear timers on completion/error

## Testing Strategy

### Mock Scenarios

1. **Success Path**: 200 with realistic domain RDAP JSON
2. **Not Found**: 404 with RDAP error response
3. **Bootstrap 404**: 404 from aggregator/unsupported TLD
4. **Rate Limiting**: 429 → 200 with Retry-After header
5. **Server Error**: 502 → 200 (retry recovery)
6. **Timeout**: Unresolved promise with short timeout
7. **Abort**: External AbortController cancellation
8. **JSON Parse Error**: 200 with invalid JSON body
9. **Content-Type Variations**: Different MIME types/charsets

### Test Structure

```typescript
describe('rdapHttp', () => {
  beforeEach(() => installFetchGuard());
  afterEach(() => resetFetchMock());
  
  it('handles success path', async () => {
    mockFetchMap({ 'https://rdap.org/domain/example.com': { /* RDAP JSON */ } });
    const result = await rdapHttp('example.com');
    expect(result.protocol).toBe('rdap');
    expect(result.encoding).toBe('utf-8');
    expect(result.raw).toContain('Domain Name: EXAMPLE.COM');
  });
  
  // ... additional test cases
});
```

## Usage Examples

### Basic Domain Query

```typescript
import { rdapHttp } from 'whoisx-client/transports';

const result = await rdapHttp('example.com');
console.log(result.protocol); // 'rdap'
console.log(result.encoding); // 'utf-8'
console.log(result.raw);      // WHOIS-like formatted text
```

### Custom RDAP Server

```typescript
import { rdapHttp } from 'whoisx-client/transports';

// Use specific registry RDAP server
const result = await rdapHttp('example.com', {
  baseUrl: 'https://rdap.verisign.com/com/v1'
});

// Or provide complete URL
const result2 = await rdapHttp('example.com', {
  url: 'https://rdap.verisign.com/com/v1/domain/example.com'
});
```

### IP Address and ASN Queries

```typescript
// IPv4 query
const ipResult = await rdapHttp('192.0.2.1');
console.log(ipResult.raw); // Contains NetRange, NetName, Organization, etc.

// IPv6 query
const ipv6Result = await rdapHttp('2001:db8::1');

// ASN query
const asnResult = await rdapHttp('AS64496');
console.log(asnResult.raw); // Contains ASNumber, ASName, Organization, etc.
```

### Advanced Options

```typescript
const controller = new AbortController();

const result = await rdapHttp('example.com', {
  timeoutMs: 15000,              // 15 second timeout per attempt
  retries: 2,                    // 2 retry attempts 
  headers: {
    'User-Agent': 'MyApp/1.0'
  },
  signal: controller.signal       // Cancellation support
});
```

### Error Handling

```typescript
import { rdapHttp } from 'whoisx-client/transports';
import { WhoisError, isWhoisError } from 'whoisx-client/errors';

try {
  const result = await rdapHttp('nonexistent.invalidtld');
} catch (error) {
  if (isWhoisError(error)) {
    switch (error.code) {
      case 'rdap_not_found':
        console.log('Domain/resource not found in RDAP');
        break;
      case 'rdap_timeout':
        console.log('RDAP request timed out');
        break;
      case 'transport_failure':
        console.log('RDAP transport failed:', error.message);
        break;
    }
  }
}
```

### Response Structure

The `rdapHttp` function returns a `LookupResult` with the following structure:

```typescript
interface LookupResult {
  query: string;           // Original query
  protocol: 'rdap';       // Always 'rdap' for this transport
  raw: string;             // WHOIS-like formatted text
  encoding: 'utf-8';       // Always 'utf-8' for JSON responses
  source: string;          // RDAP URL that was queried
  meta?: {
    objectClassName: string;       // 'domain', 'ip network', 'autnum'
    handle?: string;               // Registry handle/ID
    ldhName?: string;              // ASCII domain name
    unicodeName?: string;          // Unicode domain name
    status?: string[];             // Domain/resource status codes
    events?: Array<{               // Registration/update events
      eventAction: string;
      eventDate: string;
    }>;
    nameservers?: Array<{          // DNS nameservers
      ldhName?: string;
      unicodeName?: string;
      ipAddresses?: any;
    }>;
    entities?: Array<{             // Registrar/registrant entities
      handle?: string;
      roles?: string[];
      vcard?: any;
      publicIds?: any[];
    }>;
    network?: {                    // IP network information
      startAddress?: string;
      endAddress?: string;
      ipVersion?: string;
      country?: string;
      // ... more network fields
    };
    elapsedMs: number;             // Query duration
  };
}
```

## Error Codes

The RDAP HTTP transport introduces two new error codes:

- **`rdap_timeout`**: Request timed out before completion (per-attempt timeout)
- **`rdap_not_found`**: RDAP server returned 404 (domain/resource not found, including bootstrap/TLD not supported errors)

## Implementation Notes

- Always use `encoding: 'utf-8'` for RDAP responses
- Sort arrays (status, nameservers) for deterministic output
- Handle missing RDAP fields gracefully
- Preserve original query in error messages for debugging
- Use consistent error message formatting with existing transports
- Retry-After headers are honored for 429 responses (capped at 60 seconds)
- IPv6 addresses are automatically URL-encoded in requests
