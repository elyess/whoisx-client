---
'@elyess/whoisx-client': major
---

# TLD Data Refactor: Migration to Typed Index

## Breaking Changes

- **Import paths changed**: `../data/tld-servers` → `../tlds/index`
- **Data structure**: `TLD_SERVERS` → `TLD_INDEX` with const assertions
- **Type safety**: Added literal TLD types with IDE autocomplete
- **Legacy format deprecated**: WhoisServerConfig → TldServiceMap

## New Features

- **1071 TLDs supported** with both RDAP and WHOIS endpoints
- **Type-safe TLD handling** with `isSupportedTld()` type predicate
- **Const assertions** preserve literal types for better autocomplete
- **Auto-generated data** from IANA, RDAP Bootstrap, and community sources
- **Comprehensive JSDoc** with usage examples

## Migration Guide

### Import Changes

```ts
// Before
import { TLD_SERVERS, getTLDServer } from '../data/tld-servers.js';

// After
import { TLD_INDEX, getTLDServer, type TLD } from '../tlds/index.js';
```

### Type Safety Improvements

```ts
// Before - no autocomplete
const config = TLD_SERVERS['com'];

// After - full autocomplete and type safety
const config = TLD_INDEX.com;
if (isSupportedTld('com')) {
  // 'com' is now narrowed to literal type
}
```

### Data Structure

The new format supports multiple services per TLD and is more extensible:

```ts
// Before: Single WHOIS server
{ whois_server: string, port: number, ... }

// After: Multiple services per protocol
{ whois?: readonly string[], rdap?: readonly string[] }
```

## Backward Compatibility

A compatibility layer at `src/data/tld-servers.ts` provides transitional support but is deprecated and will be removed in v2.0.0.

See `docs/tlds-refactor.md` for complete migration documentation.
