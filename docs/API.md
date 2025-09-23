# API Reference

## Overview

The whoisx-client provides a unified API for domain and IP lookups with RDAP-first strategy and WHOIS fallback.

## Core Functions

### `lookupDomain(domain: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for a domain name.

**Parameters:**
- `domain`: The domain to query (e.g., "example.com", "тест.рф")
- `options`: Optional lookup configuration

**Returns:** Promise resolving to `LookupResult`

**Example:**
```typescript
import { lookupDomain } from 'whoisx-client';

const result = await lookupDomain('example.com');
console.log(result.raw); // UTF-8 response text
```

### `lookupIp(ip: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for an IP address.

**Parameters:**
- `ip`: The IP address to query (IPv4 or IPv6)
- `options`: Optional lookup configuration

**Returns:** Promise resolving to `LookupResult`

## Types

### `LookupOptions`

```typescript
interface LookupOptions {
  /** Timeout in milliseconds (default: 10000) */
  timeoutMs?: number;
  
  /** Transport preference (default: "auto") */
  transport?: TransportKind;
  
  /** Maximum referral follows (default: 3) */
  follow?: number;
  
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
}
```

### `LookupResult`

```typescript
interface LookupResult {
  /** Original query string */
  query: string;
  
  /** Protocol used: "rdap" or "whois" */
  protocol: "rdap" | "whois";
  
  /** TLD of the queried domain (if applicable) */
  tld?: string;
  
  /** Response text (always UTF-8 normalized) */
  raw: string;
  
  /** Encoding contract (always "utf-8") */
  encoding: "utf-8";
  
  /** Source server/registry endpoint */
  source: string;
  
  /** Additional metadata */
  meta?: Record<string, unknown>;
}
```

### `TransportKind`

```typescript
type TransportKind = "auto" | "tcp" | "https";
```

- `"auto"`: Try RDAP first, fallback to WHOIS
- `"tcp"`: Force WHOIS TCP transport
- `"https"`: Force RDAP HTTPS transport

## UTF-8 Response Contract

**Important**: This library guarantees all responses are returned as UTF-8 strings.

- Non-UTF-8 encodings are automatically detected using `chardet`
- Transcoding to UTF-8 is performed using `iconv-lite`
- International domain names (IDN) are handled via punycode conversion
- The `encoding` field in `LookupResult` is always `"utf-8"`

## Error Handling

The library throws structured errors for various failure scenarios:

```typescript
// Timeout
const controller = new AbortController();
setTimeout(() => controller.abort(), 5000);

try {
  const result = await lookupDomain('example.com', {
    signal: controller.signal
  });
} catch (error) {
  if (error.name === 'AbortError') {
    console.log('Lookup was cancelled');
  }
}
```

## RDAP-First Strategy

The library implements RDAP-first with WHOIS fallback:

1. **RDAP Discovery**: Check IANA RDAP bootstrap for domain TLD
2. **RDAP Query**: Attempt HTTPS request to RDAP server
3. **WHOIS Fallback**: If RDAP fails, fall back to traditional WHOIS
4. **Response Normalization**: Convert all responses to UTF-8 text

## Migration from Legacy API

If you're using the legacy `WhoisClient` class:

```typescript
// Legacy (deprecated)
import { WhoisClient } from 'whoisx-client/core/client';
const client = new WhoisClient();
const result = await client.query({ domain: 'example.com' });

// New unified API
import { lookupDomain } from 'whoisx-client';
const result = await lookupDomain('example.com');
```

See [MIGRATION.md](./MIGRATION.md) for complete migration guidance.