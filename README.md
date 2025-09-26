# @elyess/whoisx-client

A modern TypeScript WHOIS/RDAP client for Node.js with centralized query processing, RDAP-first lookups, and WHOIS fallback.

## Features

- **🚀 Centralized Query Processing**: Unified normalization, classification, and server resolution for all query types
- **🎯 Smart Query Detection**: Automatically detects domains, IPv4/IPv6 addresses, CIDRs, and ASNs
- **🌐 RDAP-first strategy**: Attempts RDAP (structured JSON) before falling back to traditional WHOIS
- **✅ UTF-8 response contract**: All responses are normalized to UTF-8 strings
- **📦 Dual ESM/CJS support**: Works with both modern ESM and legacy CommonJS
- **🌍 International domains**: Full IDN (punycode) support for internationalized domain names
- **🔧 TypeScript-first**: Comprehensive type definitions with strict typing
- **🎛️ Enhanced character encoding detection**: Robust detection with explicit WHOIS fallbacks
  (ISO-8859-1, Windows-1251, Shift_JIS) and comprehensive validation
- **⚡ High Performance**: Optimized query processing with static data and optional bootstrap caching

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

// Domain lookup - automatically normalizes and resolves servers
const domainResult = await lookupDomain('example.com');
console.log(domainResult.raw); // UTF-8 normalized response text
console.log(domainResult.protocol); // "rdap" or "whois"
console.log(domainResult.source); // Server/registry used

// IP lookup - supports IPv4, IPv6, and CIDR blocks
const ipResult = await lookupIp('8.8.8.8');
const ipv6Result = await lookupIp('2001:db8::1');
const cidrResult = await lookupIp('192.168.0.0/16');
```

### CommonJS (Legacy Node.js)

```javascript
const { lookupDomain, lookupIp } = require('@elyess/whoisx-client');

(async () => {
  const result = await lookupDomain('example.org');
  console.log(result.raw); // UTF-8 text
  
  // Works with any query type
  const asnResult = await lookupIp('AS13335'); // ASN lookup
})();
```

### Centralized Query Processing

```typescript
// Use lower-level APIs for advanced control
import { 
  normalizeQuery, 
  resolveServers, 
  whoisQuery,
  inferKind 
} from '@elyess/whoisx-client';

// Automatic query classification and normalization
const normalized = normalizeQuery('EXAMPLE.COM.');
console.log(normalized);
// {
//   input: 'EXAMPLE.COM.',
//   kind: 'domain',
//   value: 'example.com',
//   labels: ['example', 'com']
// }

// Smart server resolution
const servers = resolveServers(normalized);
console.log(servers.whoisHost); // 'whois.verisign-grs.com'

// Direct WHOIS query with auto-resolution
const result = await whoisQuery('example.com');
```

### International Domains

```typescript
// Works seamlessly with internationalized domains
const result = await lookupDomain('тест.рф');
const result2 = await lookupDomain('xn--e1afmkfd.xn--p1ai'); // punycode equivalent

// The centralized system automatically handles IDN normalization
const normalized = normalizeQuery('日本語.jp');
console.log(normalized.value); // Converted to punycode automatically
```

## API Reference

Generate complete API documentation locally:

```bash
npm run docs
```

Then open `docs/api/index.html` in your browser for full TypeScript API documentation.

### Main Functions

#### `lookupDomain(domain: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for a domain name with RDAP-first strategy and WHOIS fallback.

#### `lookupIp(ip: string, options?: LookupOptions): Promise<LookupResult>`

Perform a lookup for an IP address (IPv4 or IPv6) with automatic server resolution.

### Types

#### `LookupOptions`

```typescript
interface LookupOptions {
  /** Timeout in milliseconds (default: 10000) */
  timeoutMs?: number;

  /** Transport preference (default: "auto") */
  transport?: 'auto' | 'tcp' | 'https';

  /** Maximum referral follows (default: 3) */
  follow?: number;

  /** AbortSignal for cancellation */
  signal?: AbortSignal;

  /** Prefer RDAP over WHOIS when available (default: true) */
  preferRdap?: boolean;
  
  /** Number of retries on network failures (default: 2) */
  retries?: number;
  
  /** Maximum response size in bytes */
  maxResponseSize?: number;
  
  /** Maximum concurrent requests for batch operations (default: 3) */
  maxConcurrency?: number;
  
  /** Work offline using only static data (default: false) */
  offline?: boolean;
}
```

#### `LookupResult`

```typescript
interface LookupResult {
  /** Original query string */
  query: string;

  /** Protocol used: "rdap" or "whois" */
  protocol: 'rdap' | 'whois';

  /** TLD of the queried domain (if applicable) */
  tld?: string;

  /** Response text (always UTF-8 normalized) */
  raw: string;

  /** Encoding contract (always "utf-8") */
  encoding: 'utf-8';

  /** Source server/registry endpoint */
  source: string;

  /** Additional metadata */
  meta?: Record<string, unknown>;
}
```

## UTF-8 Response Contract & Encoding Detection

**Important**: This library guarantees all responses are returned as UTF-8 strings with enhanced encoding metadata.

### Advanced Encoding Detection

The library uses a sophisticated multi-stage encoding detection process:

1. **BOM Detection**: Identifies UTF-8, UTF-16LE, and UTF-16BE byte order marks
2. **Statistical Analysis**: Uses chardet for confidence-based encoding detection
3. **WHOIS-Specific Fallbacks**: Tries common WHOIS encodings in order:
   - ISO-8859-1 (Latin-1) - Western European registrars
   - Windows-1251 (Cyrillic) - Eastern European registrars
   - Shift_JIS (Japanese) - Japanese registrars (.jp domains)
4. **Validation**: Rejects encodings with high replacement character ratios
5. **UTF-8 Guarantee**: Always returns valid UTF-8, even for malformed input

### Encoding Metadata

The enhanced encoding utilities provide detailed metadata:

```typescript
const result = await lookupDomain('тест.рф'); // Russian domain
console.log(result.encoding); // "win1251" (detected source encoding)
console.log(result.raw); // UTF-8 text with proper Cyrillic characters

// Or access the utilities directly for advanced use cases
import { decodeToUtf8, detectEncoding } from '@elyess/whoisx-client/util/encoding';

const buffer = Buffer.from(response, 'binary');
const detectedEncoding = detectEncoding(buffer); // "win1251"
const { text, encoding } = decodeToUtf8(buffer);
console.log(text); // UTF-8 normalized text
console.log(encoding); // "win1251" (source encoding used)
```

### Features:

- **Metadata reporting**: Know which encoding was detected and used
- **Fallback resilience**: Handles detection failures gracefully
- **International support**: Specialized support for Cyrillic and Japanese WHOIS servers
- **Text normalization**: CRLF → LF conversion, null byte removal
- **Replacement character filtering**: Rejects poor-quality decodings

## Centralized Query Processing

The library features a sophisticated centralized query processing system that automatically handles normalization, classification, and server resolution for all supported query types.

### Supported Query Types

| Type | Examples | Auto-Detection |
|------|----------|----------------|
| **Domains** | `example.com`, `SUBDOMAIN.EXAMPLE.ORG.`, `https://www.test.com/` | ✅ |
| **IPv4** | `8.8.8.8`, `192.168.1.1` | ✅ |
| **IPv6** | `2001:db8::1`, `[fe80::1%eth0]` | ✅ |
| **CIDR** | `192.168.0.0/16`, `2001:db8::/32` | ✅ |
| **ASN** | `AS13335`, `13335` | ✅ |

### Query Processing Flow

```typescript
import { normalizeQuery, resolveServers, toWhoisQuery, toRdapPath } from '@elyess/whoisx-client';

// 1. Input Classification
const kind = inferKind('EXAMPLE.COM.'); // 'domain'

// 2. Normalization (cleanup, IDN conversion, IP canonicalization)
const normalized = normalizeQuery('EXAMPLE.COM.');
// {
//   input: 'EXAMPLE.COM.',
//   kind: 'domain', 
//   value: 'example.com',
//   labels: ['example', 'com']
// }

// 3. Server Resolution (static data + optional bootstrap)
const servers = resolveServers(normalized);
// {
//   whoisHost: 'whois.verisign-grs.com',
//   rdapBaseUrls: ['https://rdap.verisign.com/com/v1/'],
//   source: 'static'
// }

// 4. Query Generation
const whoisQuery = toWhoisQuery(normalized); // 'example.com'
const rdapPath = toRdapPath(normalized);     // 'domain/example.com'
```

### Advanced Features

- **IDN Normalization**: Automatic punycode conversion for international domains
- **IP Canonicalization**: IPv6 address normalization using ipaddr.js
- **Static Data**: Comprehensive TLD-to-server mappings for fast resolution
- **Bootstrap Caching**: Optional IANA bootstrap registry fetching with TTL
- **Fallback Strategy**: Graceful degradation when servers are unavailable

## RDAP-First Strategy

The library implements a modern RDAP-first approach:

1. **RDAP Discovery**: Check for RDAP server availability for the domain's TLD
2. **RDAP Query**: Attempt HTTPS request to RDAP server (returns structured JSON)
3. **WHOIS Fallback**: If RDAP fails or is unavailable, fall back to traditional WHOIS
4. **Response Normalization**: Convert all responses to UTF-8 text for consistency

### TLD Data Source

The library uses a comprehensive, auto-generated TLD index located at `src/tlds/index.ts` that provides:

- **1000+ TLD Coverage**: Supports 1071 TLDs with both RDAP and WHOIS endpoints
- **Type Safety**: Full TypeScript support with literal TLD types for autocomplete
- **Multiple Sources**: Data sourced from IANA registry, RDAP Bootstrap, and curated community lists
- **Auto-Generated**: Refreshed regularly to ensure up-to-date server information

## TLD Schema & Data Pipeline

The library includes a sophisticated TLD data generation and management system:

- **Schema Types**: Documented in the [API Reference](docs/api/) (search for "tlds/schema" module)
- **Data Pipeline Guide**: Detailed workflow documentation at [docs/tlds/README.md](docs/tlds/README.md)
- **Generator Commands**:
  - `npm run fetch:tlds:*` — Fetch raw upstream TLD data (IANA, RDAP, Community)
  - `npm run build:tlds` — Normalize/merge/validate fetched data into internal format
  - `npm run generate:tlds` — Emit typed artifacts (data/tld-*.ts) used by the library
  - `npm run tlds:all` — Complete pipeline: refresh → build → generate

### Data Sources

- **IANA Root Zone Database** — Official registry of all top-level domains
- **RDAP Bootstrap Registry** — RFC 7482 compliant RDAP endpoint mappings  
- **Community Overrides** — Project-maintained corrections and enhancements

For detailed development and contribution guidelines, see [docs/tlds/README.md](docs/tlds/README.md).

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

The library provides structured error handling with typed error codes:

```typescript
import { lookupDomain, isWhoisError } from '@elyess/whoisx-client';

try {
  const result = await lookupDomain('example.com', {
    timeoutMs: 5000
  });
  console.log(result.raw);
} catch (error) {
  if (isWhoisError(error)) {
    // Structured error with code, server, and attempt info
    console.log(`WHOIS error [${error.code}]: ${error.message}`);
    
    switch (error.code) {
      case 'timeout':
        console.log('Request timed out, try again later');
        break;
      case 'transport_failure':
        console.log('Network error, check connectivity');
        break;
      case 'rdap_unavailable':
        console.log('RDAP service down, falling back to WHOIS');
        break;
      // ... other error codes
    }
  } else {
    console.error('Unexpected error:', error.message);
  }
}
```

**Error Codes:**
- `timeout` - Operation timed out
- `connect_timeout` - TCP connection timed out
- `response_timeout` - WHOIS server response idle timeout
- `retry_exhausted` - All retry attempts failed
- `aborted` - Request was cancelled
- `transport_failure` - Network/connection errors  
- `rdap_unavailable` - RDAP service unavailable
- `referral_limit` - Too many WHOIS referrals

For complete error handling documentation, see [docs/errors-handling.md](docs/errors-handling.md).

## WHOIS TCP Transport

The library features a robust WHOIS TCP transport layer with advanced timeout handling, retry logic, and automatic referral parsing. This transport provides the foundation for traditional WHOIS queries when RDAP is not available.

### Key Features

- **Dual Timeouts**: Separate connection (2.5s) and response idle (10s) timeouts
- **Intelligent Retries**: Exponential backoff with jitter for transient network errors  
- **Referral Parsing**: Automatic detection and normalization of WHOIS server referrals
- **Memory Protection**: Optional response size limits to prevent runaway queries
- **Rich Metadata**: Response timing, attempt counts, and remote connection info

### Usage

The transport layer is used internally but can be accessed directly for advanced use cases:

```typescript
import { whoisTcp } from '@elyess/whoisx-client/transports/whoisTcp';

// Direct transport usage
const result = await whoisTcp('whois.verisign-grs.com', 'example.com', {
  connectTimeoutMs: 3000,
  responseTimeoutMs: 15000,
  retries: 3,
  maxBytes: 65536
});

console.log(result.buffer); // Raw response buffer
console.log(result.elapsedMs); // Total query time
console.log(result.referralHost); // Parsed referral server
console.log(result.truncated); // Whether response was size-limited
```

### Referral Detection

The transport automatically parses common WHOIS referral patterns:

- **Registrar WHOIS Server**: `whois.registrar.com`
- **Registry WHOIS Server**: `whois.registry.com` 
- **ReferralServer**: `whois://whois.rir.net`
- **Refer**: Standard RIR referral fields
- **Referral URL**: HTTP-based WHOIS services

For complete transport documentation and configuration options, see [docs/transport-whoisTcp.md](docs/transport-whoisTcp.md).

## Build System & Dual Output

### Build Configuration

This package uses [tsup](https://tsup.egoist.dev/) for fast, modern TypeScript bundling with dual
ESM/CJS outputs:

- **Entry Point**: `src/index.ts` (contains `lookupIp` function at line 23)
- **Build Config**: `tsconfig.build.json` (includes utility modules without manual overrides)
- **Output Formats**: ESM (`.mjs`) and CJS (`.cjs`) with TypeScript declarations
- **Source Maps**: Generated for both formats to aid debugging
- **Tree Shaking**: Enabled for ESM to support selective imports

### Generated Artifacts

The build process generates the following distribution files:

```
dist/
├── index.mjs       # ESM bundle for modern Node.js (import)
├── index.mjs.map   # Source map for ESM bundle
├── index.cjs       # CommonJS bundle for legacy Node.js (require)
├── index.cjs.map   # Source map for CJS bundle
├── index.d.ts      # TypeScript declarations for ESM
└── index.d.cts     # TypeScript declarations for CJS
```

### Package.json Export Map

The generated outputs align with the package.json export map:

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    }
  }
}
```

### Building the Package

#### Development Build

```bash
npm run build
```

#### Watch Mode (Development)

```bash
npm run dev
# Equivalent to: tsup --watch
```

#### Clean Build (Recommended for Publishing)

```bash
npm run clean && npm run build
```

### Publishing Workflow

**⚠️ Important**: Always regenerate distribution files before publishing:

```bash
# Complete pre-publish workflow
npm run clean        # Remove old build artifacts
npm run typecheck    # Verify TypeScript compilation
npm run build        # Generate fresh ESM/CJS/DTS outputs
npm test             # Ensure all tests pass
npm run prepublishOnly  # Automated pre-publish checks
```

The `prepublishOnly` script automatically runs the full workflow (`clean → build → test`) to ensure
package integrity.

### Build Tool Configuration

The build is configured in `tsup.config.ts`:

```typescript
export default defineConfig({
  entry: ['src/index.ts'], // Entry point
  format: ['esm', 'cjs'], // Dual format output
  target: 'node18', // Target Node.js 18+
  dts: true, // Generate .d.ts files
  sourcemap: true, // Include source maps
  tsconfig: 'tsconfig.build.json', // Use build-specific config
  outExtension({ format }) {
    return { js: format === 'esm' ? '.mjs' : '.cjs' };
  }
});
```

**Key Benefits**:

- ✅ **Automatic Module Detection**: Node.js correctly identifies ESM vs CJS
- ✅ **TypeScript Support**: Full type definitions for both formats
- ✅ **Tree Shaking**: Import only what you need in ESM environments
- ✅ **Legacy Compatibility**: CJS support for older Node.js projects
- ✅ **Source Maps**: Debug support in both development and production

## Requirements

- **Node.js**: >= 18.17.0
- **TypeScript**: >= 5.0.0 (for TypeScript projects)
- **Build Tools**: tsup ^8.3.0 (for development)

## Migration from Legacy API

If you're migrating from the legacy `WhoisClient` class, see our comprehensive
[Migration Guide](./docs/MIGRATION.md).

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
- [WHOIS TCP Transport](./docs/transport-whoisTcp.md) - Transport layer design and implementation
- [Character Encoding](./docs/ENCODING.md) - Encoding detection and UTF-8 conversion
- [Encoding Refactor](./docs/encoding-refactor.md) - Enhanced encoding detection implementation details
- [Development Roadmap](./docs/ROADMAP.md) - Future features and milestones

## Contributing

Contributions are welcome! Please read our contributing guidelines and code of conduct.

## License

Apache License 2.0 - see [LICENSE](./LICENSE) for details.
