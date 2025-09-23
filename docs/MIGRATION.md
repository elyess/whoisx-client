# Migration Guide

## Overview

This guide helps you migrate from the legacy `WhoisClient` class to the new unified API.

## Quick Migration

### Before (Legacy)
```typescript
import { WhoisClient } from '@elyess/whoisx-client';

const client = new WhoisClient({
  timeout: 15000,
  followReferrals: true,
  maxReferrals: 5
});

const result = await client.query({
  domain: 'example.com',
  timeout: 10000
});

console.log(result.raw_text);
console.log(result.server_used);
```

### After (Unified API)
```typescript
import { lookupDomain } from '@elyess/whoisx-client';

const result = await lookupDomain('example.com', {
  timeoutMs: 10000,
  follow: 5
});

console.log(result.raw);      // UTF-8 normalized
console.log(result.source);   // Server/registry used
console.log(result.protocol); // "rdap" or "whois"
```

## Breaking Changes

### 1. Import Path
- **Before**: `import { WhoisClient } from '@elyess/whoisx-client'`
- **After**: `import { lookupDomain, lookupIp } from '@elyess/whoisx-client'`

### 2. API Surface
- **Before**: Class-based `WhoisClient` with `.query()` method
- **After**: Functional API with `lookupDomain()` and `lookupIp()`

### 3. Response Shape
```typescript
// Legacy WhoisResponse
{
  raw_text: string;
  server_used: string;
  query_time: number;
  referral_chain: string[];
  encoding: string;
  truncated: boolean;
}

// New LookupResult
{
  query: string;
  protocol: "rdap" | "whois";
  tld?: string;
  raw: string;           // Always UTF-8
  encoding: "utf-8";     // Contract guarantee
  source: string;
  meta?: Record<string, unknown>;
}
```

### 4. Options Format
```typescript
// Legacy WhoisQuery
{
  domain: string;
  server?: string;
  timeout?: number;
  follow_referrals?: boolean;
  max_referrals?: number;
}

// New LookupOptions
{
  timeoutMs?: number;
  transport?: "auto" | "tcp" | "https";
  follow?: number;
  signal?: AbortSignal;
}
```

## Feature Mapping

| Legacy Feature | New API | Notes |
|---|---|---|
| `client.query()` | `lookupDomain()` / `lookupIp()` | Split by query type |
| `timeout` | `timeoutMs` | Renamed for clarity |
| `follow_referrals` | `follow` | Boolean → number (max follows) |
| `max_referrals` | `follow` | Combined into single option |
| `server` override | Not supported | Will be added in future version |
| `raw_text` | `raw` | Always UTF-8 normalized |
| `server_used` | `source` | Renamed for clarity |
| `encoding` detection | Always `"utf-8"` | Automatic transcoding |
| `referral_chain` | `meta.referralChain` | Moved to metadata |

## Advanced Migration

### Error Handling
```typescript
// Legacy
try {
  const result = await client.query({ domain: 'example.com' });
} catch (error) {
  // Generic Error objects
  console.error('Query failed:', error.message);
}

// New
try {
  const result = await lookupDomain('example.com');
} catch (error) {
  // Structured error handling
  if (error.name === 'AbortError') {
    console.log('Request was cancelled');
  } else if (error.code === 'TIMEOUT') {
    console.log('Request timed out');
  }
}
```

### AbortSignal Support
```typescript
// New: Cancellation support
const controller = new AbortController();

// Cancel after 5 seconds
setTimeout(() => controller.abort(), 5000);

const result = await lookupDomain('example.com', {
  signal: controller.signal
});
```

### RDAP-First Benefits
The new API automatically attempts RDAP before WHOIS:

```typescript
const result = await lookupDomain('example.com');

if (result.protocol === 'rdap') {
  console.log('Got structured JSON data');
  // result.raw contains JSON converted to string
} else {
  console.log('Fell back to WHOIS text');
  // result.raw contains traditional WHOIS response
}
```

## Deprecation Timeline

- **v0.1.x**: Legacy `WhoisClient` available alongside new API
- **v0.2.x**: Legacy `WhoisClient` deprecated with runtime warnings
- **v1.0.x**: Legacy `WhoisClient` removed completely

## Compatibility Layer

For gradual migration, you can use a compatibility wrapper:

```typescript
// compat.ts - Your compatibility wrapper
import { lookupDomain, LookupResult } from '@elyess/whoisx-client';

export class WhoisClient {
  constructor(private options: any = {}) {}
  
  async query({ domain, timeout, ...opts }: any): Promise<any> {
    const result = await lookupDomain(domain, {
      timeoutMs: timeout || this.options.timeout,
      follow: opts.max_referrals || this.options.maxReferrals,
    });
    
    // Map to legacy format
    return {
      raw_text: result.raw,
      server_used: result.source,
      query_time: 0, // Not available in new API
      referral_chain: result.meta?.referralChain || [],
      encoding: result.encoding,
      truncated: false
    };
  }
}
```

## Need Help?

- Check the [API documentation](./API.md)
- Review [example usage patterns](../test/)
- Open an issue if you encounter migration problems

The new API is designed to be simpler and more consistent while providing better performance through RDAP-first lookups.