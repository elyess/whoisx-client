# TLD Data Refactor: Migration to Typed Index

## Goals

Transform the TLD data structure from `src/data/tld-servers.ts` to a new typed module `src/tlds/index.ts` that provides:

1. **Typed TLD completions**: TLD keys as literal types with IDE autocomplete
2. **Const assertions**: Preserve literal types throughout the data structure
3. **Better developer experience**: Strong types, JSDoc, clear API
4. **Backward compatibility**: Same function names and behavior
5. **Generated code**: Auto-generated from canonical source data

## API Design

### Exported Constants and Types

```ts
// TLD service map structure
type TldServiceMap = {
  whois?: readonly string[];
  rdap?: readonly string[];
  // Extendable for future protocols
};

// Main data structure with const assertions
export const TLD_INDEX = {
  com: { whois: ['whois.verisign-grs.com'], rdap: ['https://rdap.verisign.com/com/v1/'] },
  org: { whois: ['whois.pir.org'], rdap: ['https://rdap.org/'] },
  // ... all TLDs
} as const satisfies Record<string, Readonly<TldServiceMap>>;

// Derived types for strong typing
export type TLD = keyof typeof TLD_INDEX;
export type TldRecord = typeof TLD_INDEX[TLD];

// Statistics and metadata
export const TLD_STATS = {
  total: 1475,
  withRdap: 800,
  withWhois: 1475,
  updatedAt: '2025-09-24T13:34:30.137Z',
  source: 'IANA + curated registries',
} as const;
```

### Exported Helper Functions

```ts
/**
 * Returns true if string is a supported TLD (case-insensitive).
 * @param tld - TLD to check (with or without leading dot)
 * @returns Type predicate narrowing to TLD literal
 * @example isSupportedTld('com') // true, type is 'com'
 */
export function isSupportedTld(tld: string): tld is TLD;

/**
 * Returns all supported TLDs as a readonly literal array.
 * @returns Array of TLD literals for autocomplete
 */
export function getSupportedTLDs(): readonly TLD[];

/**
 * Gets the service record for a TLD (case-insensitive).
 * @param tld - TLD to lookup
 * @returns TLD service record or undefined
 * @example getTLDServer('com') // { whois: [...], rdap: [...] }
 */
export function getTLDServer(tld: string): TldRecord | undefined;

/**
 * Picks the best service endpoint for a TLD by preference.
 * @param tld - TLD to lookup
 * @param preference - Protocol preference (default: 'rdap')
 * @returns Service endpoint or undefined
 * @example getBestTldService('com', 'whois') // { protocol: 'whois', urlOrHost: 'whois.verisign-grs.com' }
 */
export function getBestTldService(
  tld: string,
  preference?: 'rdap' | 'whois'
): { protocol: 'rdap' | 'whois'; urlOrHost: string } | undefined;
```

## Migration Steps

### Phase 1: Planning and Audit
1. ✅ Create planning doc
2. 🔄 Audit current TLD data sources and consumers
3. 🔄 Design the new typed API

### Phase 2: Implementation
4. Implement codegen template for `src/tlds/index.ts`
5. Backfill JSDoc for public exports
6. Wire the generator into the build pipeline

### Phase 3: Deployment
7. Generate `src/tlds/index.ts` and commit
8. Update imports in `src/core/client.ts` and project-wide
9. Add transitional compatibility layer
10. Delete obsolete JSON dump
11. Cleanup old `src/data/tld-servers.ts`

### Phase 4: Validation
12. Add tests for the new module and type guarantees
13. Documentation updates
14. CI and packaging updates
15. Verification and sign-off

## Current State Audit

### Data Sources and Generator
- **Primary Generator**: `scripts/generate-tlds.ts` - Sophisticated pipeline with multiple phases
- **Current Output**: `src/data/tld-servers.ts` - 1475 TLDs with legacy WhoisServerConfig format
- **Obsolete**: `src/data/tld-servers.json` - JSON dump (line 1 reference in docs)
- **Pipeline Modules**: Complete generator infrastructure exists in `src/tlds/generator/`
  - `codegen.ts` - TypeScript code generation
  - `fetch.ts`, `normalize.ts`, `merge.ts`, `verify.ts` - Data processing
  - `sources/iana.ts`, `sources/community.ts` - Data fetchers
- **Build Script**: `npm run generate:tlds` exists and works

### Import Sites
- `src/core/client.ts:4` - `import { getBestTldService } from '../data/tld-servers.js'`
- `src/tlds/compat.ts:15` - `import { TLD_DATA, getBestTldService } from '../data/tld-servers.js'`
- **Problem**: These imports reference functions that don't exist in current generator output

### Exported API (Current)
**From existing `src/data/tld-servers.ts`:**
- `TLD_SERVERS: Record<string, WhoisServerConfig>` - Main data structure (1475 TLDs)
- `getTLDServer(tld: string): WhoisServerConfig | undefined`
- `getSupportedTLDs(): readonly string[]`
- `DATABASE_STATS` - Basic metadata

**From existing generator (`src/tlds/generator/codegen.ts`):**
- Generates `TLD_DATA = { meta: GenerationMetadata, tlds: Record<string, TldServer> }`
- Uses newer `TldServer` schema with services array
- Does NOT generate the functions needed by current imports

### Missing Functions (Import Errors)
- `getBestTldService` - Referenced in client.ts:4 and compat.ts:15 but not generated
- `TLD_DATA` - Referenced in compat.ts:15 but current generator uses different export name

### Data Shape Evolution

**Legacy Format (current `tld-servers.ts`):**
```ts
{
  whois_server: string;
  port: number;
  rate_limit: number;
  timeout: number;
  referrals_supported: boolean;
  encoding: string;
  last_verified: string;
  source: string;
  notes: string;
}
```

**New Schema (from generator):**
```ts
{
  tld: string;
  services: TldService[];  // Multiple services per TLD
  defaultServiceId?: string;
  lastUpdated: string;
  notes?: string;
}
```

## Breaking Changes

### Import Path Changes
- `../data/tld-servers` → `../tlds/index`

### Data Structure Changes  
- `TLD_SERVERS` → `TLD_INDEX`
- Single whois server per TLD → Array of services per protocol
- WhoisServerConfig format → TldServiceMap format

### Type Changes
- String keys → Literal TLD types
- Mutable objects → Readonly with const assertions

## Rollback Plan

If issues arise:
1. Revert import changes back to `../data/tld-servers`
2. Keep old `src/data/tld-servers.ts` until rollback complete  
3. Fix issues in new implementation
4. Re-attempt migration

## Acceptance Criteria

- ✅ `src/tlds/index.ts` is generated and exports all required constants/functions
- ✅ TypeScript provides literal completion for TLD keys
- ✅ All imports updated to new module path
- ✅ Old JSON file removed, old TS file deprecated/removed
- ✅ JSDoc documentation complete and accurate
- ✅ All tests pass, no regressions in client behavior
- ✅ Build pipeline generates file before compilation
- ✅ CI runs successfully with new structure

## Migration Examples

### Before (Legacy)
```ts
import { TLD_SERVERS, getTLDServer } from '../data/tld-servers.js';

const config = TLD_SERVERS['com']; // any type
const server = getTLDServer('com'); // WhoisServerConfig | undefined
```

### After (New)
```ts
import { TLD_INDEX, getTLDServer, type TLD } from '../tlds/index.js';

const config = TLD_INDEX.com; // Literal type with autocomplete
const server = getTLDServer('com'); // TldRecord | undefined
const tld: TLD = 'com'; // Literal type, IDE suggests known TLDs
```

## API Documentation

### Type Definitions

```typescript
// TLD service configuration interface
interface TldServiceMap {
  /** WHOIS servers for this TLD (ordered by preference) */
  whois?: readonly string[];
  /** RDAP endpoints for this TLD (ordered by preference) */
  rdap?: readonly string[];
}

// Literal union of all supported TLD keys
export type TLD = keyof typeof TLD_INDEX;

// Individual TLD service record
export type TldRecord = typeof TLD_INDEX[TLD];

// Statistics and metadata structure
interface TldStats {
  readonly total: number;
  readonly withRdap: number;
  readonly withWhois: number;
  readonly updatedAt: string;
  readonly source: string;
}
```

### Constants

#### `TLD_INDEX`

The main typed TLD index with const assertions for literal types.

```typescript
const TLD_INDEX = {
  com: { whois: ['whois.verisign-grs.com'], rdap: ['https://rdap.verisign.com/com/v1/'] },
  org: { whois: ['whois.pir.org'], rdap: ['https://rdap.pir.org/'] },
  net: { whois: ['whois.verisign-grs.com'], rdap: ['https://rdap.verisign.com/net/v1/'] },
  // ... 1000+ more TLDs
} as const;

// Usage with full autocomplete
const comServices = TLD_INDEX.com; // Type: { readonly whois?: readonly string[]; readonly rdap?: readonly string[]; }
const whoisServer = TLD_INDEX.com.whois?.[0]; // Type: string | undefined
```

#### `TLD_STATS`

Statistics and metadata about the TLD dataset.

```typescript
const TLD_STATS = {
  total: 1071,
  withRdap: 0, // Current data has only WHOIS
  withWhois: 1071,
  updatedAt: '2025-09-24T13:53:45.875Z',
  source: 'IANA + curated registries',
} as const;

// Usage
console.log(`Supports ${TLD_STATS.total} TLDs`);
console.log(`Last updated: ${TLD_STATS.updatedAt}`);
```

### Functions

#### `isSupportedTld(tld: string): tld is TLD`

Type predicate that checks if a TLD is supported and narrows the type.

```typescript
// Basic usage
if (isSupportedTld('com')) {
  // tld is now typed as 'com' literal
  const services = TLD_INDEX[tld]; // TypeScript knows this is safe
}

// Case insensitive
isSupportedTld('COM'); // true
isSupportedTld('Com'); // true

// Unknown TLDs
isSupportedTld('fake-tld'); // false

// Generic function example
function processIfSupported(tld: string) {
  if (isSupportedTld(tld)) {
    // tld is now narrowed to TLD type
    return TLD_INDEX[tld]; // No TypeScript error
  }
  return undefined;
}
```

#### `getSupportedTLDs(): readonly TLD[]`

Returns all supported TLDs as a literal array for iteration and validation.

```typescript
// Get all TLDs
const allTlds = getSupportedTLDs();
console.log(`Total TLDs: ${allTlds.length}`);

// Iterate with full type safety
for (const tld of allTlds) {
  // tld has literal TLD type with autocomplete
  const services = TLD_INDEX[tld]; // TypeScript knows this is safe
}

// Validation usage
function validateTldList(userTlds: string[]): TLD[] {
  const supportedTlds = getSupportedTLDs();
  return userTlds.filter((tld): tld is TLD => 
    supportedTlds.includes(tld as TLD)
  );
}
```

#### `getTLDServer(tld: string): TldRecord | undefined`

Returns the service record for a TLD or undefined if not supported.

```typescript
// Basic usage
const comRecord = getTLDServer('com');
if (comRecord) {
  console.log('WHOIS servers:', comRecord.whois);
  console.log('RDAP endpoints:', comRecord.rdap);
}

// Case insensitive
const record1 = getTLDServer('COM');
const record2 = getTLDServer('com');
// record1 === record2

// Unknown TLD
const unknown = getTLDServer('fake-tld'); // undefined

// With type narrowing
function getWhoisServer(tld: string): string | undefined {
  const record = getTLDServer(tld);
  return record?.whois?.[0];
}
```

#### `getBestTldService(tld: string, preference?: 'rdap' | 'whois'): ServiceResult | undefined`

Selects the best service for a TLD based on preference and availability.

```typescript
type ServiceResult = {
  protocol: 'rdap' | 'whois';
  urlOrHost: string;
};

// Default preference (RDAP first)
const service = getBestTldService('com');
if (service) {
  console.log(`Protocol: ${service.protocol}`);
  console.log(`Endpoint: ${service.urlOrHost}`);
}

// Explicit WHOIS preference
const whoisService = getBestTldService('com', 'whois');
if (whoisService) {
  // Guaranteed to be WHOIS if available, RDAP as fallback
  console.log(`WHOIS server: ${whoisService.urlOrHost}`);
}

// RDAP preference (explicit)
const rdapService = getBestTldService('com', 'rdap');
if (rdapService) {
  if (rdapService.protocol === 'rdap') {
    console.log(`RDAP URL: ${rdapService.urlOrHost}`);
  } else {
    console.log(`Fell back to WHOIS: ${rdapService.urlOrHost}`);
  }
}

// Integration example
async function queryDomain(domain: string) {
  const tld = domain.split('.').pop()!;
  const service = getBestTldService(tld);
  
  if (!service) {
    throw new Error(`TLD '${tld}' not supported`);
  }
  
  if (service.protocol === 'rdap') {
    // Make HTTPS request to service.urlOrHost
    return await fetchRdapData(service.urlOrHost, domain);
  } else {
    // Make TCP connection to service.urlOrHost:43
    return await queryWhoisServer(service.urlOrHost, domain);
  }
}
```

### Migration Guide

#### Import Changes

```typescript
// Before: Legacy imports
import { TLD_SERVERS, getTLDServer, getBestTldService } from '../data/tld-servers.js';
import { DATABASE_STATS } from '../data/tld-servers.js';

// After: New typed imports
import { 
  TLD_INDEX, 
  getTLDServer, 
  getBestTldService,
  TLD_STATS,
  type TLD,
  type TldRecord 
} from '../tlds/index.js';
```

#### Data Structure Changes

```typescript
// Before: Legacy structure
const config = TLD_SERVERS['com']; // WhoisServerConfig
// {
//   whois_server: string;
//   port: number;
//   rate_limit: number;
//   timeout: number;
//   referrals_supported: boolean;
//   encoding: string;
//   last_verified: string;
//   source: string;
//   notes: string;
// }

// After: New structure
const config = TLD_INDEX.com; // TldRecord
// {
//   readonly whois?: readonly string[];
//   readonly rdap?: readonly string[];
// }
```

#### Function Behavior Changes

```typescript
// getTLDServer: Same interface, different return type
// Before
const server = getTLDServer('com'); // WhoisServerConfig | undefined
if (server) {
  console.log(server.whois_server); // Single server string
}

// After
const record = getTLDServer('com'); // TldRecord | undefined
if (record) {
  console.log(record.whois?.[0]); // First server from array
}

// getBestTldService: Same interface and behavior
const service = getBestTldService('com', 'whois');
if (service) {
  console.log(service.protocol); // 'whois' | 'rdap'
  console.log(service.urlOrHost); // string
}
// No changes needed for this function
```

#### Type-Safe TLD Handling

```typescript
// Before: String-based, no type safety
function processTld(tld: string) {
  if (tld in TLD_SERVERS) {
    return TLD_SERVERS[tld]; // No autocomplete, any type
  }
}

// After: Literal types with autocomplete
function processTld(tld: string) {
  if (isSupportedTld(tld)) {
    return TLD_INDEX[tld]; // Full autocomplete, literal type
  }
}

// New: Type-safe TLD parameters
function querySpecificTld(tld: TLD) {
  // tld is guaranteed to be a valid TLD literal
  const services = TLD_INDEX[tld]; // No runtime check needed
  return services;
}

// Usage with autocomplete
querySpecificTld('com'); // ✓ Autocomplete suggests all TLDs
querySpecificTld('fake'); // ✗ TypeScript error
```

### Common Patterns

#### TLD Validation

```typescript
// Validate user input
function validateAndProcessTld(userInput: string): TLD | null {
  if (isSupportedTld(userInput)) {
    return userInput; // Typed as TLD literal
  }
  return null;
}

// Batch validation
function filterSupportedTlds(tlds: string[]): TLD[] {
  return tlds.filter(isSupportedTld);
}
```

#### Service Discovery

```typescript
// Find all TLDs with RDAP support
function getTldsWithRdap(): TLD[] {
  return getSupportedTLDs().filter(tld => {
    const record = TLD_INDEX[tld];
    return record.rdap && record.rdap.length > 0;
  });
}

// Find all TLDs with multiple WHOIS servers
function getTldsWithMultipleWhois(): TLD[] {
  return getSupportedTLDs().filter(tld => {
    const record = TLD_INDEX[tld];
    return record.whois && record.whois.length > 1;
  });
}
```

#### Integration with Client Code

```typescript
// Domain lookup with automatic TLD detection
function extractTld(domain: string): TLD | null {
  const parts = domain.toLowerCase().split('.');
  
  // Try longest possible TLD first (e.g., "co.uk")
  for (let i = 1; i < parts.length; i++) {
    const possibleTld = parts.slice(i).join('.');
    if (isSupportedTld(possibleTld)) {
      return possibleTld;
    }
  }
  
  return null;
}

// Client integration
async function whoisLookup(domain: string) {
  const tld = extractTld(domain);
  if (!tld) {
    throw new Error(`Unsupported domain: ${domain}`);
  }
  
  const service = getBestTldService(tld, 'rdap');
  if (!service) {
    throw new Error(`No services available for TLD: ${tld}`);
  }
  
  // Use service.protocol and service.urlOrHost for lookup
  return await performLookup(domain, service);
}
```
