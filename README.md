# @elyess/whoisx-client

A modern TypeScript WHOIS/RDAP client for Node.js with RDAP-first lookups and WHOIS fallback.

## Features

- **RDAP-first strategy**: Attempts RDAP (structured JSON) before falling back to traditional WHOIS
- **UTF-8 response contract**: All responses are normalized to UTF-8 strings
- **Dual ESM/CJS support**: Works with both modern ESM and legacy CommonJS
- **International domains**: Full IDN (punycode) support for internationalized domain names
- **TypeScript-first**: Comprehensive type definitions with strict typing
- **Character encoding detection**: Automatic transcoding from various encodings (Latin-1, Windows-1252, etc.)

## Installation

```bash
npm install @elyess/whoisx-client
# or
yarn add @elyess/whoisx-client
# or
pnpm add @elyess/whoisx-client
```

## Quick Start

### ESM (Modern Node.js)

```typescript
import { lookupDomain, lookupIp } from '@elyess/whoisx-client';

const result = await lookupDomain('example.com');
console.log(result.raw); // UTF-8 normalized response text
console.log(result.protocol); // "rdap" or "whois"
console.log(result.source); // Server/registry used
```

### CommonJS (Legacy Node.js)

```javascript
const { lookupDomain, lookupIp } = require('@elyess/whoisx-client');

(async () => {
  const result = await lookupDomain('example.org');
  console.log(result.raw); // UTF-8 text
})();
```

### International Domains

```typescript
// Works seamlessly with internationalized domains
const result = await lookupDomain('тест.рф');
const result2 = await lookupDomain('xn--e1afmkfd.xn--p1ai'); // punycode equivalent
```

## API Reference

### Functions

#### `lookupDomain(domain: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for a domain name.

#### `lookupIp(ip: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for an IP address (IPv4 or IPv6).

### Types

#### `LookupOptions`

```typescript
interface LookupOptions {
  /** Timeout in milliseconds (default: 10000) */
  timeoutMs?: number;
  
  /** Transport preference (default: "auto") */
  transport?: "auto" | "tcp" | "https";
  
  /** Maximum referral follows (default: 3) */
  follow?: number;
  
  /** AbortSignal for cancellation */
  signal?: AbortSignal;
}
```

#### `LookupResult`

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

## UTF-8 Response Contract

**Important**: This library guarantees all responses are returned as UTF-8 strings.

- Non-UTF-8 encodings are automatically detected using statistical analysis
- Transcoding to UTF-8 is performed seamlessly
- International domain names are handled via punycode conversion
- The `encoding` field in `LookupResult` is always `"utf-8"`

## RDAP-First Strategy

The library implements a modern RDAP-first approach:

1. **RDAP Discovery**: Check for RDAP server availability for the domain's TLD
2. **RDAP Query**: Attempt HTTPS request to RDAP server (returns structured JSON)
3. **WHOIS Fallback**: If RDAP fails or is unavailable, fall back to traditional WHOIS
4. **Response Normalization**: Convert all responses to UTF-8 text for consistency

```typescript
const result = await lookupDomain('example.com');

if (result.protocol === 'rdap') {
  console.log('Got structured RDAP data');
  // result.raw contains JSON converted to string
} else {
  console.log('Fell back to traditional WHOIS');
  // result.raw contains traditional WHOIS response
}
```

## Error Handling

```typescript
try {
  const result = await lookupDomain('example.com', {
    timeoutMs: 5000
  });
  console.log(result.raw);
} catch (error) {
  console.error('Lookup failed:', error.message);
}

// With AbortSignal for cancellation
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

## Requirements

- **Node.js**: >= 18.17.0
- **TypeScript**: >= 5.0.0 (for TypeScript projects)

## Migration from Legacy API

If you're migrating from the legacy `WhoisClient` class, see our comprehensive [Migration Guide](./docs/MIGRATION.md).

```typescript
// Legacy (deprecated)
import { WhoisClient } from '@elyess/whoisx-client';
const client = new WhoisClient();
const result = await client.query({ domain: 'example.com' });

// New unified API (recommended)
import { lookupDomain } from '@elyess/whoisx-client';
const result = await lookupDomain('example.com');
```

## Documentation

- [API Reference](./docs/API.md) - Complete API documentation
- [Migration Guide](./docs/MIGRATION.md) - Upgrading from legacy API
- [Architecture](./docs/ARCHITECTURE.md) - Library design and structure
- [Character Encoding](./docs/ENCODING.md) - Encoding detection and UTF-8 conversion
- [Development Roadmap](./docs/ROADMAP.md) - Future features and milestones

## Contributing

Contributions are welcome! Please read our contributing guidelines and code of conduct.

## License

Apache License 2.0 - see [LICENSE](./LICENSE) for details.
