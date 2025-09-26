# @elyess/whoisx-client

A modern TypeScript WHOIS/RDAP client for Node.js with centralized query processing, RDAP-first lookups, and WHOIS fallback.

[![npm version](https://badge.fury.io/js/@elyess/whoisx-client.svg)](https://www.npmjs.com/package/@elyess/whoisx-client)
[![Node.js CI](https://github.com/elyess/whoisx-client/workflows/Node.js%20CI/badge.svg)](https://github.com/elyess/whoisx-client/actions)
[![TypeScript](https://badgen.net/badge/icon/typescript?icon=typescript&label)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)

## Features

- **🚀 Centralized Query Processing**: Unified normalization, classification, and server resolution for all query types
- **🎯 Smart Query Detection**: Automatically detects domains, IPv4/IPv6 addresses, CIDRs, and ASNs
- **🌐 RDAP-first strategy**: Attempts RDAP (structured JSON) before falling back to traditional WHOIS
- **✅ UTF-8 response contract**: All responses are normalized to UTF-8 strings with raw output guarantee
- **📦 Dual ESM/CJS support**: Works with both modern ESM and legacy CommonJS
- **🌍 International domains**: Full IDN (punycode) support for internationalized domain names
- **🔧 TypeScript-first**: Comprehensive type definitions with strict typing
- **🎛️ Enhanced character encoding detection**: Robust detection with explicit WHOIS fallbacks
- **⚡ High Performance**: Optimized query processing with static data and optional bootstrap caching

## Compatibility & Requirements

- **Node.js**: >= 18.17.0
- **Runtime**: Node.js only (uses TCP sockets for WHOIS port 43)
- **Module format**: Dual ESM/CJS with TypeScript declarations
- **TypeScript**: >= 5.0.0 (for TypeScript projects)
- **Platform notes**: Corporate firewalls may block outbound TCP port 43

## Installation

```bash
# npm
npm install @elyess/whoisx-client

# yarn
yarn add @elyess/whoisx-client

# pnpm
pnpm add @elyess/whoisx-client
```

### Module Format Support

The package supports both ESM and CommonJS with proper TypeScript declarations:

**ESM (recommended):**
```typescript
import { lookupDomain, lookupIp } from '@elyess/whoisx-client';
```

**CommonJS:**
```javascript
const { lookupDomain, lookupIp } = require('@elyess/whoisx-client');
```

## Quick Start

### Basic Domain Lookup

```typescript
import { lookupDomain } from '@elyess/whoisx-client';

// Simple domain lookup - automatically detects and normalizes
const result = await lookupDomain('example.com');
console.log(result.raw); // UTF-8 normalized response text
console.log(result.protocol); // "rdap" or "whois"
console.log(result.source); // Server/registry used
```

### IP Address Lookups

```typescript
import { lookupIp } from '@elyess/whoisx-client';

// IPv4 lookup
const ipv4Result = await lookupIp('8.8.8.8');

// IPv6 lookup
const ipv6Result = await lookupIp('2001:db8::1');

// CIDR block lookup
const cidrResult = await lookupIp('192.168.0.0/16');

// ASN lookup
const asnResult = await lookupIp('AS13335');
```

### Raw UTF-8 Output Guarantee

**Important**: This library guarantees all responses are returned as UTF-8 strings, regardless of the original server encoding:

```typescript
const result = await lookupDomain('тест.рф'); // Russian domain
console.log(result.raw); // Always UTF-8, properly decoded Cyrillic text
console.log(result.encoding); // Always "utf-8"
```

## Configuration Options

### LookupOptions Interface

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

### Configuration Examples

```typescript
import { lookupDomain, type LookupOptions } from '@elyess/whoisx-client';

// Custom timeout and retries
const options: LookupOptions = {
  timeoutMs: 5000,
  retries: 3,
  preferRdap: true
};

const result = await lookupDomain('example.com', options);

// Disable RDAP, use WHOIS only
const whoisOnlyResult = await lookupDomain('example.com', {
  preferRdap: false,
  timeoutMs: 15000
});

// Offline mode (uses static server data only)
const offlineResult = await lookupDomain('example.com', {
  offline: true
});
```

## Advanced Usage

### Error Handling with Typed Errors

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
      default:
        console.log('Other WHOIS error:', error.message);
    }
  } else {
    console.error('Unexpected error:', error.message);
  }
}
```

### Centralized Query Processing

```typescript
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

### International Domain Names (IDN)

```typescript
// Works seamlessly with internationalized domains
const result = await lookupDomain('тест.рф');
const result2 = await lookupDomain('xn--e1afmkfd.xn--p1ai'); // punycode equivalent

// The centralized system automatically handles IDN normalization
const normalized = normalizeQuery('日本語.jp');
console.log(normalized.value); // Converted to punycode automatically
```

### Batch Lookups with Concurrency Control

```typescript
import { lookupDomains } from '@elyess/whoisx-client';

const domains = ['example.com', 'google.com', 'github.com'];
const results = await lookupDomains(domains, {
  maxConcurrency: 2, // Limit concurrent requests
  timeoutMs: 10000
});

results.forEach(result => {
  console.log(`${result.query}: ${result.protocol} via ${result.source}`);
});
```

## TypeScript Usage

The library provides comprehensive TypeScript support with strict typing:

```typescript
import { 
  lookupDomain, 
  lookupIp,
  type LookupOptions, 
  type LookupResult,
  type QueryKind,
  type NormalizedQuery 
} from '@elyess/whoisx-client';

// Fully typed options
const options: LookupOptions = {
  timeoutMs: 5000,
  retries: 3,
  preferRdap: true
};

// Typed results
const result: LookupResult = await lookupDomain('example.com', options);

// Access typed properties
console.log(result.protocol); // 'rdap' | 'whois'
console.log(result.encoding); // Always 'utf-8'
console.log(result.raw); // string (UTF-8 guaranteed)
```

## Testing

The project uses Vitest for testing with offline-first approach to ensure reliability.

### Running Tests

```bash
# Unit tests (offline, mocked)
npm test

# Run tests once (no watch mode)
npm run test:run

# Tests with coverage
npm run test:ci

# Watch mode for development
npm run test:watch
```

### Test Categories

- **Unit tests**: Offline-first with mocked network calls
- **TLD tests**: Specialized tests for TLD data generation and validation
- **Integration tests**: Optional network tests (see below)

### Network Testing

All tests run offline by default using mocks:

```bash
# TCP socket mocking example in tests
import { setNetScript } from '../mocks/net';

setNetScript({
  'whois.example.com:43': {
    response: 'Domain Name: EXAMPLE.COM\n...',
  },
});

# RDAP fetch mocking
import { mockFetchMap } from '../mocks/rdap';

mockFetchMap({
  'https://rdap.example.com/domain/example.com': {
    body: { objectClassName: 'domain', ldhName: 'example.com' },
    headers: { 'content-type': 'application/rdap+json' },
  },
});
```

### Test Framework Details

- **Framework**: Vitest
- **Coverage**: `@vitest/coverage-v8`
- **Mocking**: Custom network mocks for TCP sockets and fetch
- **Fixtures**: Located in `test/fixtures/**` for stable test data

## Code Generation Workflow

The library includes sophisticated TLD data generation and management:

### TLD Data Pipeline

```bash
# Complete TLD data refresh (fetches from upstream sources)
npm run tlds:all

# Individual steps:
npm run tlds:refresh  # Fetch from IANA, RDAP Bootstrap, Community
npm run build:tlds    # Process and normalize data
npm run generate:tlds # Generate TypeScript artifacts
```

### Generated Artifacts

The build process creates:

```
src/tlds/index.ts           # Canonical typed TLD index (1000+ TLDs)
dist/index.mjs             # ESM bundle
dist/index.cjs             # CommonJS bundle  
dist/index.d.ts            # TypeScript declarations (ESM)
dist/index.d.cts           # TypeScript declarations (CJS)
```

### Data Sources

- **IANA Root Zone Database**: Official registry of top-level domains
- **RDAP Bootstrap Registry**: RFC 7482 compliant RDAP endpoint mappings  
- **Community Overrides**: Project-maintained corrections and enhancements

### When to Regenerate

- Before major releases
- When upstream TLD data changes
- When adding support for new TLDs
- Generated files are committed to VCS for stability

## Release Procedures

The project uses manual versioning with automated build processes.

### Pre-Release Checklist

```bash
# 1. Clean and regenerate all artifacts
npm run clean
npm run build:tlds
npm run build

# 2. Ensure tests pass
npm run test:ci
npm run typecheck

# 3. Verify distribution files
ls -la dist/
# Should contain: index.mjs, index.cjs, index.d.ts, index.d.cts + source maps
```

### Publishing Workflow

```bash
# 1. Version bump (manual)
# Update package.json version following SemVer

# 2. Build and test
npm run clean && npm run build
npm run test:ci

# 3. Publish to npm
npm publish --access public

# 4. Tag and push
git tag v$(node -p "require('./package.json').version")
git push origin main --tags
```

### Automated Checks

The `prepublishOnly` script automatically runs:
```bash
npm run clean && npm run build:tlds && npm run build && npm run test
```

### Post-Publish Verification

- Verify package appears on npm: https://www.npmjs.com/package/@elyess/whoisx-client
- Check that TypeScript declarations are included
- Test installation in a fresh project

## API Documentation

Generate complete API documentation locally:

```bash
npm run docs
```

Then open `docs/api/index.html` in your browser for full TypeScript API documentation.

## Contributing

We welcome contributions! Please read our [contributing guidelines](./docs/CONTRIBUTING.md) for details on:

- Development setup and workflow
- Testing requirements and patterns  
- Code style and formatting rules
- Pull request process

## Code of Conduct

This project adheres to a Code of Conduct to ensure a welcoming environment for all contributors. Please read the full text in [CODE_OF_CONDUCT.md](./.github/CODE_OF_CONDUCT.md) (to be added).

## Security Policy

For security concerns and vulnerability reports, please see our [Security Policy](./SECURITY.md) (to be added).

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](./LICENSE) for the full license text.

---

## Migration from Legacy API

If you're migrating from the legacy `WhoisClient` class, see our [Migration Guide](./docs/MIGRATION.md):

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
- [Development Roadmap](./docs/ROADMAP.md) - Future features and milestones

