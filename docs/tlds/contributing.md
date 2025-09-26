# Contributing to TLD Data Generation

Thank you for your interest in contributing to the TLD data generation system! This guide will help you understand how to add new sources, modify the generator, run tests, and submit contributions.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Understanding the System](#understanding-the-system)
- [Adding New Sources](#adding-new-sources)
- [Modifying the Generator](#modifying-the-generator)
- [Testing](#testing)
- [Code Style](#code-style)
- [Submitting Changes](#submitting-changes)
- [Licensing](#licensing)
- [Common Tasks](#common-tasks)

## Getting Started

### Prerequisites

- Node.js 18+ with npm/yarn/pnpm
- TypeScript familiarity
- Understanding of DNS, WHOIS, and RDAP protocols
- Git for version control

### Quick Start

1. **Clone and install dependencies**:
   ```bash
   git clone <repository>
   cd whoisx-client
   npm install
   ```

2. **Run the generator locally**:
   ```bash
   npm run generate:tlds -- --max-tlds 10 --dry-run --verbose
   ```

3. **Run tests**:
   ```bash
   npm test
   npm run test:tlds
   ```

## Development Setup

### Environment Configuration

Create a `.env.local` file for development:
```bash
# Cache directory (optional)
TLD_CACHE_DIR=".cache/tlds-dev"

# HTTP timeout for fetching (optional)
TLD_FETCH_TIMEOUT=60000

# User agent for development (optional)
TLD_USER_AGENT="whoisx-client-dev/1.0.0"
```

### Development Commands

```bash
# Generate with development settings
npm run generate:tlds -- --max-tlds 50 --verbose --include-debug-info

# Clear cache and regenerate
npm run generate:tlds -- --clear-cache

# Run with verification (slow)
npm run generate:tlds -- --verify --max-tlds 10

# Run tests
npm test                    # All tests
npm run test:tlds           # TLD-specific tests
npm run test:watch          # Watch mode
npm run test:coverage       # Coverage report
```

### IDE Setup

**VS Code extensions** (recommended):
- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- Test Explorer UI

**Settings** (`.vscode/settings.json`):
```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

## Understanding the System

### Architecture Overview

```
src/tlds/
├── schema.ts              # Type definitions
├── compat.ts              # Compatibility helpers
└── generator/
    ├── fetch.ts           # HTTP utilities with caching
    ├── sources/
    │   ├── iana.ts        # IANA data fetchers
    │   ├── community.ts   # Community source aggregator
    │   └── manual.ts      # Manual overrides (future)
    ├── normalize.ts       # Data standardization
    ├── merge.ts           # Conflict resolution
    ├── verify.ts          # Connectivity testing
    ├── stats.ts           # Statistics computation
    └── codegen.ts         # TypeScript generation

scripts/
└── generate-tlds.ts       # CLI orchestrator
```

### Key Concepts

1. **Sources**: External data providers (IANA, community lists)
2. **Services**: Individual endpoints (WHOIS server, RDAP URL)
3. **Normalization**: Converting raw data to standard schema
4. **Merging**: Combining multiple sources with conflict resolution
5. **Verification**: Optional connectivity testing
6. **Generation**: Creating type-safe TypeScript output

## Adding New Sources

### Step 1: Create Source Fetcher

Create a new file in `src/tlds/generator/sources/`:

```typescript
// src/tlds/generator/sources/my-source.ts
import { cachedFetch } from '../fetch.js';

export interface MySourceData {
  tlds: Array<{
    tld: string;
    whoisServer: string;
    rdapServer?: string;
  }>;
  lastUpdated: string;
}

export async function fetchMySource(useCache = true): Promise<MySourceData> {
  const response = await cachedFetch('https://example.com/tld-data.json', {
    useCache,
    headers: { 'Accept': 'application/json' },
    timeoutMs: 30000,
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch my source: ${response.status}`);
  }
  
  const data = await response.json();
  
  // Validate the data structure
  if (!Array.isArray(data.tlds)) {
    throw new Error('Invalid data format: expected tlds array');
  }
  
  return {
    tlds: data.tlds,
    lastUpdated: new Date().toISOString(),
  };
}
```

### Step 2: Add Normalization Logic

Add normalization for your source in `src/tlds/generator/normalize.ts`:

```typescript
import { fetchMySource, type MySourceData } from './sources/my-source.js';

export function normalizeMySource(data: MySourceData): Map<string, TldService[]> {
  const normalized = new Map<string, TldService[]>();
  
  for (const item of data.tlds) {
    const tld = item.tld.toLowerCase();
    const services: TldService[] = [];
    
    // Add WHOIS service
    if (item.whoisServer) {
      services.push({
        id: `${tld}-whois-mysource`,
        protocol: 'whois',
        host: item.whoisServer,
        port: 43,
        timeoutMs: 8000,
        retry: DEFAULT_RETRY_POLICY,
        status: 'unknown',
        source: {
          origin: 'community', // or appropriate origin
          priority: 70, // adjust based on source reliability
          retrievedAt: data.lastUpdated,
          reliabilityScore: 0.7,
          sourceUrl: 'https://example.com/tld-data.json',
          notes: 'From my-source dataset',
        },
      });
    }
    
    // Add RDAP service if available
    if (item.rdapServer) {
      services.push({
        id: `${tld}-rdap-mysource`,
        protocol: 'rdap',
        host: item.rdapServer,
        timeoutMs: 8000,
        retry: DEFAULT_RETRY_POLICY,
        status: 'unknown',
        rdap: {
          baseUrl: item.rdapServer,
          rdapConformance: [],
          helpUrls: [],
          notices: [],
        },
        source: {
          origin: 'community',
          priority: 75, // RDAP slightly higher priority
          retrievedAt: data.lastUpdated,
          reliabilityScore: 0.75,
          sourceUrl: 'https://example.com/tld-data.json',
        },
      });
    }
    
    if (services.length > 0) {
      normalized.set(tld, services);
    }
  }
  
  return normalized;
}
```

### Step 3: Integrate into Pipeline

Update `scripts/generate-tlds.ts` to include your source:

```typescript
// In the fetch phase
const [ianaTlds, ianaRdap, communityWhois, mySource] = await Promise.all([
  fetchIanaTldList(!options['no-cache']),
  fetchIanaRdapBootstrap(!options['no-cache']),
  fetchCommunityWhoisSources(!options['no-cache']),
  fetchMySource(!options['no-cache']), // Add your source
]);

// In the normalize phase
const mySourceNormalized = normalizeMySource(mySource);
for (const [tld, services] of mySourceNormalized) {
  const existing = normalizedTlds.get(tld);
  if (existing) {
    existing.services.push(...services);
  } else {
    normalizedTlds.set(tld, {
      tld,
      services,
      lastUpdated: new Date().toISOString(),
    });
  }
}
```

### Step 4: Add Tests

Create tests for your source in `tests/generator/sources/my-source.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { fetchMySource, normalizeMySource } from '../../../src/tlds/generator/sources/my-source.js';

describe('MySource', () => {
  describe('fetchMySource', () => {
    it('should fetch and parse data correctly', async () => {
      // Mock the fetch
      const mockData = {
        tlds: [
          { tld: 'example', whoisServer: 'whois.example.com' },
        ],
      };
      
      // Test implementation
      const result = await fetchMySource(false);
      expect(result).toHaveProperty('tlds');
      expect(result).toHaveProperty('lastUpdated');
    });
  });
  
  describe('normalizeMySource', () => {
    it('should normalize data to TldService format', () => {
      const input = {
        tlds: [
          { tld: 'example', whoisServer: 'whois.example.com' },
        ],
        lastUpdated: '2023-01-01T00:00:00Z',
      };
      
      const result = normalizeMySource(input);
      
      expect(result.has('example')).toBe(true);
      const services = result.get('example')!;
      expect(services).toHaveLength(1);
      expect(services[0].protocol).toBe('whois');
      expect(services[0].host).toBe('whois.example.com');
    });
  });
});
```

## Modifying the Generator

### Adding New Pipeline Stages

To add a new stage to the pipeline:

1. **Create the module**:
   ```typescript
   // src/tlds/generator/my-stage.ts
   import type { TldServer } from '../schema.js';
   
   export function processMyStage(tlds: Map<string, TldServer>): Map<string, TldServer> {
     const processed = new Map<string, TldServer>();
     
     for (const [tld, server] of tlds) {
       // Your processing logic here
       processed.set(tld, {
         ...server,
         // modifications...
       });
     }
     
     return processed;
   }
   ```

2. **Integrate into CLI**:
   ```typescript
   // In scripts/generate-tlds.ts
   import { processMyStage } from '../src/tlds/generator/my-stage.js';
   
   // Add to the pipeline
   const processedData = await runPhase('my-stage', options, stats, async () => {
     log(options, '🔧 Processing my stage...');
     return processMyStage(mergedData);
   });
   ```

### Modifying Existing Stages

**Example: Adding custom verification logic**

```typescript
// In src/tlds/generator/verify.ts

// Add new verification method
async function verifyCustomProtocol(
  service: TldService,
  options: Required<VerificationOptions>,
  verifiedAt: string
): Promise<VerificationResult> {
  // Custom verification logic
  return {
    status: 'verified',
    reliabilityAdjustment: 0.05,
    verifiedAt,
  };
}

// Update main verification function
async function verifyService(service: TldService, options: Required<VerificationOptions>) {
  switch (service.protocol) {
    case 'rdap':
      return await verifyRdapService(service, options, verifiedAt);
    case 'whois':
      return await verifyWhoisService(service, options, verifiedAt);
    case 'custom': // Add your protocol
      return await verifyCustomProtocol(service, options, verifiedAt);
    // ...
  }
}
```

## Testing

### Test Structure

```
tests/
├── unit/                  # Unit tests for individual functions
├── integration/           # Integration tests for full pipeline
├── fixtures/              # Test data and mocks
└── snapshots/             # Snapshot tests for generated output
```

### Writing Tests

**Unit tests** for individual functions:
```typescript
import { describe, it, expect } from 'vitest';
import { normalizeIanaTlds } from '../src/tlds/generator/normalize.js';

describe('normalizeIanaTlds', () => {
  it('should create TLD entries for all IANA TLDs', () => {
    const input = {
      tlds: ['com', 'net', 'org'],
      fetchedAt: '2023-01-01T00:00:00Z',
    };
    
    const result = normalizeIanaTlds(input);
    
    expect(result.size).toBe(3);
    expect(result.has('com')).toBe(true);
    expect(result.get('com')?.tld).toBe('com');
  });
});
```

**Integration tests** for pipeline stages:
```typescript
import { describe, it, expect } from 'vitest';
import { runFullPipeline } from './helpers/pipeline.js';

describe('Full Pipeline Integration', () => {
  it('should generate valid TLD data', async () => {
    const result = await runFullPipeline({
      maxTlds: 5,
      verify: false,
      dryRun: true,
    });
    
    expect(result.tlds.size).toBeGreaterThan(0);
    expect(result.stats.totalServices).toBeGreaterThan(0);
    
    // Validate structure
    for (const [tld, server] of result.tlds) {
      expect(server.tld).toBe(tld);
      expect(Array.isArray(server.services)).toBe(true);
    }
  });
});
```

**Snapshot tests** for generated output:
```typescript
import { describe, it, expect } from 'vitest';
import { generateTldDataFile } from '../src/tlds/generator/codegen.js';

describe('Code Generation Snapshots', () => {
  it('should generate consistent TypeScript output', async () => {
    const testData = createTestTldData(['com', 'net']);
    const stats = createTestStats();
    
    const output = await generateTldDataFile(testData, stats, {
      outputPath: '/dev/null',
      formatOutput: true,
      validateOutput: false,
    });
    
    expect(output).toMatchSnapshot();
  });
});
```

### Running Tests

```bash
# All tests
npm test

# Specific test suites
npm run test:unit
npm run test:integration
npm run test:generator

# Watch mode for development
npm run test:watch

# Coverage report
npm run test:coverage

# Update snapshots
npm run test:update-snapshots
```

### Test Utilities

Create reusable test helpers in `tests/helpers/`:

```typescript
// tests/helpers/fixtures.ts
import type { TldServer, GenerationStats } from '../../src/tlds/schema.js';

export function createTestTldServer(tld: string): TldServer {
  return {
    tld,
    services: [
      {
        id: `${tld}-whois-test`,
        protocol: 'whois',
        host: `whois.${tld}`,
        port: 43,
        timeoutMs: 8000,
        retry: { maxAttempts: 3, initialDelayMs: 1000, maxDelayMs: 8000, backoffStrategy: 'exponential', jitter: true },
        status: 'unknown',
        source: {
          origin: 'iana',
          priority: 100,
          retrievedAt: '2023-01-01T00:00:00Z',
          reliabilityScore: 1.0,
        },
      },
    ],
    lastUpdated: '2023-01-01T00:00:00Z',
  };
}
```

## Code Style

### TypeScript Guidelines

- **Strict mode**: All code must compile with strict TypeScript settings
- **Type safety**: Prefer explicit types over `any`
- **Interfaces**: Use interfaces for object shapes, types for unions
- **Exports**: Use named exports, avoid default exports
- **Documentation**: Include JSDoc for public APIs

### Code Formatting

We use **Prettier** with these settings:
```json
{
  "printWidth": 120,
  "tabWidth": 2,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "endOfLine": "lf"
}
```

### Naming Conventions

- **Files**: `kebab-case.ts`
- **Functions**: `camelCase()`
- **Types/Interfaces**: `PascalCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Variables**: `camelCase`

### Error Handling

```typescript
// Good: Specific error types
throw new Error(`Failed to fetch IANA data: ${response.status}`);

// Good: Error context
try {
  await fetchData();
} catch (error) {
  throw new Error(`Data fetch failed: ${error.message}`);
}

// Bad: Generic errors
throw new Error('Something went wrong');
```

### Performance Considerations

- **Async/await**: Prefer over Promise chains
- **Parallelization**: Use `Promise.all()` for independent operations
- **Memory**: Avoid keeping large objects in memory unnecessarily
- **Caching**: Implement appropriate caching strategies

## Submitting Changes

### Pull Request Process

1. **Fork and branch**:
   ```bash
   git checkout -b feature/my-enhancement
   ```

2. **Make changes**:
   - Follow code style guidelines
   - Add/update tests
   - Update documentation

3. **Test locally**:
   ```bash
   npm test
   npm run generate:tlds -- --max-tlds 10 --dry-run
   ```

4. **Commit with descriptive messages**:
   ```bash
   git commit -m "feat: add support for new TLD source XYZ
   
   - Add fetcher for XYZ API
   - Include normalization logic
   - Add comprehensive tests
   - Update documentation"
   ```

5. **Submit pull request**:
   - Include description of changes
   - Link to related issues
   - Add screenshots/examples if applicable

### PR Review Checklist

- [ ] Code follows style guidelines
- [ ] Tests pass and coverage is maintained
- [ ] Documentation is updated
- [ ] No breaking changes (or properly documented)
- [ ] Performance impact considered
- [ ] Error handling is appropriate
- [ ] Edge cases are handled

### Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(sources): add support for Whois-Server-List repository

fix(verify): handle timeout errors gracefully

docs(schema): update TldService interface documentation

test(merge): add conflict resolution test cases
```

## Licensing

### Source Data Licensing

When adding new data sources, ensure:

1. **License compatibility**: Source must allow redistribution
2. **Attribution**: Include proper attribution in source metadata
3. **Terms compliance**: Respect rate limits and terms of service
4. **Documentation**: Document licensing in source comments

Example:
```typescript
// License: CC BY 4.0 - https://creativecommons.org/licenses/by/4.0/
// Attribution: IANA Root Zone Database
// Terms: https://www.iana.org/help/licensing-terms
export async function fetchIanaData() {
  // Implementation with proper attribution
}
```

### Code Contributions

By contributing code, you agree that:
- Your contributions will be licensed under the project's license
- You have the right to make the contribution
- Your contribution is your original work or properly attributed

## Common Tasks

### Adding a Manual Override

Sometimes you need to manually override or supplement generated data:

1. **Create override file**:
   ```json
   // src/data/manual-overrides.json
   {
     "example": {
       "whoisServer": "custom.whois.example.com",
       "rdapServer": "https://custom.rdap.example.com/",
       "notes": "Special configuration due to XYZ"
     }
   }
   ```

2. **Add to pipeline**:
   ```typescript
   // In normalization phase
   const manualOverrides = await loadManualOverrides();
   const manualNormalized = normalizeManualOverrides(manualOverrides);
   // Merge with higher priority...
   ```

### Debugging Generation Issues

1. **Enable verbose logging**:
   ```bash
   npm run generate:tlds -- --verbose --debug --max-tlds 10
   ```

2. **Check cache contents**:
   ```bash
   ls -la .cache/tlds/
   cat .cache/tlds/manifest.json
   ```

3. **Validate specific TLD**:
   ```typescript
   const server = tldServers['problematic-tld'];
   console.log(JSON.stringify(server, null, 2));
   ```

4. **Test verification manually**:
   ```bash
   npm run generate:tlds -- --verify --max-tlds 1 --verbose
   ```

### Performance Optimization

1. **Profile generation**:
   ```bash
   time npm run generate:tlds -- --max-tlds 100
   node --prof scripts/generate-tlds.ts
   ```

2. **Monitor memory usage**:
   ```bash
   node --inspect scripts/generate-tlds.ts --max-tlds 100
   ```

3. **Cache optimization**:
   ```typescript
   // Pre-build lookup maps for frequently accessed data
   const protocolMap = new Map<string, TldService[]>();
   for (const [tld, server] of Object.entries(tldServers)) {
     for (const service of server.services) {
       if (!protocolMap.has(service.protocol)) {
         protocolMap.set(service.protocol, []);
       }
       protocolMap.get(service.protocol)!.push(service);
     }
   }
   ```

### Adding New Protocols

To add support for a new protocol (e.g., DoH for DNS-over-HTTPS):

1. **Update schema**:
   ```typescript
   // In src/tlds/schema.ts
   export type TldProtocol = 'whois' | 'rdap' | 'http' | 'doh';
   ```

2. **Add verification logic**:
   ```typescript
   // In src/tlds/generator/verify.ts
   async function verifyDohService(...) {
     // Implementation
   }
   ```

3. **Update normalization**:
   ```typescript
   // Handle new protocol in source normalizers
   ```

4. **Add tests and documentation**

---

Thank you for contributing to the TLD data generation system! Your help makes this project better for everyone. If you have questions, please open an issue or start a discussion.