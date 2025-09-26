# Migration Guide

This guide helps you migrate from the legacy `WhoisServerConfig` interface to the new unified TLD schema. The new system provides better type safety, RDAP support, and comprehensive metadata while maintaining backward compatibility.

## Table of Contents

- [Overview](#overview)
- [What Changed](#what-changed)
- [Migration Timeline](#migration-timeline)
- [Breaking Changes](#breaking-changes)
- [Migration Steps](#migration-steps)
- [Compatibility Helpers](#compatibility-helpers)
- [Examples](#examples)
- [Common Issues](#common-issues)
- [Performance Considerations](#performance-considerations)

## Overview

The unified TLD schema replaces the legacy WHOIS-only system with a comprehensive solution that supports:

- **Multiple protocols**: WHOIS, RDAP, and HTTP
- **Rich metadata**: Source attribution, verification status, reliability scores
- **Better type safety**: Comprehensive TypeScript definitions
- **Enhanced reliability**: Service prioritization and fallback options

### Before and After

**Legacy (WHOIS only)**:
```typescript
interface WhoisServerConfig {
  host: string;
  port: number;
}

// Usage
const config = tldServers['com']; // WhoisServerConfig | undefined
```

**New (Unified)**:
```typescript
interface TldServer {
  tld: string;
  services: TldService[];
  defaultServiceId?: string;
  lastUpdated: string;
}

// Usage
const server = TLD_DATA.tlds['com']; // TldServer
const service = server.services[0]; // TldService with protocol, host, metadata
```

## What Changed

### Data Structure

| Aspect | Legacy | New |
|--------|--------|-----|
| **Protocols** | WHOIS only | WHOIS, RDAP, HTTP |
| **Structure** | Flat config object | Hierarchical with services array |
| **Metadata** | None | Source, verification, reliability data |
| **Type Safety** | Basic | Comprehensive with unions and guards |
| **Fallbacks** | Single service per TLD | Multiple services with prioritization |

### File Structure

```diff
# Legacy
src/data/tld-servers.ts
- export default { com: { host: "whois.com", port: 43 }, ... }

# New  
src/data/tld-servers.ts
+ export const TLD_DATA = {
+   meta: GenerationMetadata,
+   tlds: { com: TldServer, ... }
+ } as const
```

### Import Changes

```diff
# Legacy imports
- import tldServers from '../data/tld-servers';
- import type { WhoisServerConfig } from '../types/whois';

# New imports
+ import { TLD_DATA, tldServers } from '../data/tld-servers';
+ import type { TldServer, TldService } from '../tlds/schema';

# Compatibility imports
+ import { getBestWhoisHost } from '../tlds/compat';
```

## Migration Timeline

### Phase 1: Preparation (Current)
- ✅ New schema and generator implemented
- ✅ Compatibility helpers available
- ✅ Legacy types marked as deprecated

### Phase 2: Migration (Next 3 months)
- 🔄 Update consuming code to use compatibility helpers
- 🔄 Gradually adopt new schema in new features
- 🔄 Test compatibility with existing integrations

### Phase 3: Full Adoption (3-6 months)
- ⏳ Complete migration to new schema
- ⏳ Remove dependency on compatibility helpers
- ⏳ Leverage RDAP features and enhanced metadata

### Phase 4: Cleanup (6+ months)
- ⏳ Remove legacy types and compatibility helpers
- ⏳ Full deprecation of old interfaces

## Breaking Changes

### 1. Default Export Removed

**Before**:
```typescript
import tldServers from '../data/tld-servers';
const config = tldServers['com']; // WhoisServerConfig
```

**After**:
```typescript
import { tldServers } from '../data/tld-servers';
const server = tldServers['com']; // TldServer
```

### 2. Structure Changed from Config to Server

**Before**:
```typescript
interface WhoisServerConfig {
  host: string;
  port: number;
}
```

**After**:
```typescript
interface TldServer {
  tld: string;
  services: TldService[];
  defaultServiceId?: string;
  lastUpdated: string;
}
```

### 3. Service Access Pattern

**Before**:
```typescript
const { host, port } = tldServers['com'];
```

**After**:
```typescript
const server = tldServers['com'];
const service = server.services.find(s => s.protocol === 'whois');
const { host, port } = service;
```

## Migration Steps

### Step 1: Install Compatibility Layer

No installation required - compatibility helpers are included in the new schema.

### Step 2: Update Imports

Replace legacy imports with new ones:

```diff
# Replace direct imports
- import tldServers from '../data/tld-servers';
+ import { tldServers } from '../data/tld-servers';

# Add compatibility helpers where needed
+ import { getBestWhoisHost, toLegacyWhoisConfig } from '../tlds/compat';
```

### Step 3: Update Type Definitions

```diff
# Update type imports
- import type { WhoisServerConfig } from '../types/whois';
+ import type { TldServer, TldService } from '../tlds/schema';

# For gradual migration, use compatibility types
+ import type { LegacyWhoisConfig } from '../tlds/compat';
```

### Step 4: Update Usage Patterns

Choose your migration approach:

#### Option A: Quick Migration (Compatibility Helpers)
```typescript
// Minimal changes using compatibility helpers
import { getBestWhoisHost } from '../tlds/compat';

function getWhoisServer(tld: string) {
  return getBestWhoisHost(tld); // Returns { host: string, port: number }
}
```

#### Option B: Gradual Migration (Mixed Approach)
```typescript
// Use new schema with fallback to compatibility
import { tldServers } from '../data/tld-servers';
import { getBestWhoisHost } from '../tlds/compat';

function getWhoisServer(tld: string) {
  const server = tldServers[tld];
  if (!server) return null;
  
  // Try to find WHOIS service directly
  const whoisService = server.services.find(s => s.protocol === 'whois');
  if (whoisService) {
    return { host: whoisService.host, port: whoisService.port || 43 };
  }
  
  // Fallback to compatibility helper
  return getBestWhoisHost(tld);
}
```

#### Option C: Full Migration (New Schema)
```typescript
// Complete adoption of new schema
import { tldServers } from '../data/tld-servers';
import type { TldService } from '../tlds/schema';

function getBestService(tld: string, protocol: 'whois' | 'rdap'): TldService | null {
  const server = tldServers[tld];
  if (!server) return null;
  
  // Use default service if specified
  if (server.defaultServiceId) {
    const defaultService = server.services.find(s => s.id === server.defaultServiceId);
    if (defaultService && defaultService.protocol === protocol) {
      return defaultService;
    }
  }
  
  // Find best service by protocol and reliability
  return server.services
    .filter(s => s.protocol === protocol)
    .sort((a, b) => b.source.reliabilityScore - a.source.reliabilityScore)[0] || null;
}
```

## Compatibility Helpers

The compatibility layer provides helpers to ease migration:

### `getBestWhoisHost(tld: string)`

Returns the best WHOIS host for a TLD in legacy format:

```typescript
import { getBestWhoisHost } from '../tlds/compat';

const whoisConfig = getBestWhoisHost('com');
// Returns: { host: 'whois.verisign-grs.com', port: 43 } | null
```

### `getRdapBaseUrl(tld: string)`

Returns the best RDAP base URL for a TLD:

```typescript
import { getRdapBaseUrl } from '../tlds/compat';

const rdapUrl = getRdapBaseUrl('com');
// Returns: 'https://rdap.verisign.com/com/v1/' | null
```

### `toLegacyWhoisConfig(tld: string)`

Converts TLD server data to legacy format:

```typescript
import { toLegacyWhoisConfig } from '../tlds/compat';

const legacyConfig = toLegacyWhoisConfig('com');
// Returns: { host: string, port: number } | null
```

### `getAllProtocols(tld: string)`

Gets all available protocols for a TLD:

```typescript
import { getAllProtocols } from '../tlds/compat';

const protocols = getAllProtocols('com');
// Returns: ['whois', 'rdap']
```

## Examples

### Example 1: Simple WHOIS Client

**Before**:
```typescript
import tldServers from '../data/tld-servers';
import { WhoisClient } from '../whois/client';

async function queryWhois(domain: string) {
  const tld = domain.split('.').pop()!;
  const config = tldServers[tld];
  
  if (!config) {
    throw new Error(`No WHOIS server for TLD: ${tld}`);
  }
  
  const client = new WhoisClient(config.host, config.port);
  return await client.query(domain);
}
```

**After (Compatibility)**:
```typescript
import { getBestWhoisHost } from '../tlds/compat';
import { WhoisClient } from '../whois/client';

async function queryWhois(domain: string) {
  const tld = domain.split('.').pop()!;
  const config = getBestWhoisHost(tld);
  
  if (!config) {
    throw new Error(`No WHOIS server for TLD: ${tld}`);
  }
  
  const client = new WhoisClient(config.host, config.port);
  return await client.query(domain);
}
```

**After (Full Migration)**:
```typescript
import { tldServers } from '../data/tld-servers';
import { WhoisClient } from '../whois/client';
import { RdapClient } from '../rdap/client';

async function queryDomain(domain: string) {
  const tld = domain.split('.').pop()!;
  const server = tldServers[tld];
  
  if (!server) {
    throw new Error(`No server configuration for TLD: ${tld}`);
  }
  
  // Try RDAP first (more modern)
  const rdapService = server.services.find(s => s.protocol === 'rdap');
  if (rdapService) {
    const client = new RdapClient(rdapService.host);
    return await client.query(domain);
  }
  
  // Fall back to WHOIS
  const whoisService = server.services.find(s => s.protocol === 'whois');
  if (whoisService) {
    const client = new WhoisClient(whoisService.host, whoisService.port || 43);
    return await client.query(domain);
  }
  
  throw new Error(`No suitable service for TLD: ${tld}`);
}
```

### Example 2: Service Discovery

**Before**:
```typescript
function getAvailableProtocols(tld: string): string[] {
  const config = tldServers[tld];
  return config ? ['whois'] : [];
}
```

**After**:
```typescript
import { tldServers } from '../data/tld-servers';

function getAvailableProtocols(tld: string): string[] {
  const server = tldServers[tld];
  if (!server) return [];
  
  return Array.from(new Set(server.services.map(s => s.protocol)));
}

function getServicesByProtocol(tld: string, protocol: string) {
  const server = tldServers[tld];
  if (!server) return [];
  
  return server.services
    .filter(s => s.protocol === protocol)
    .sort((a, b) => b.source.reliabilityScore - a.source.reliabilityScore);
}
```

### Example 3: Configuration with Metadata

**Before**:
```typescript
function getWhoisTimeout(tld: string): number {
  return 5000; // Hard-coded timeout
}
```

**After**:
```typescript
import { tldServers } from '../data/tld-servers';

function getServiceTimeout(tld: string, protocol = 'whois'): number {
  const server = tldServers[tld];
  if (!server) return 5000;
  
  const service = server.services.find(s => s.protocol === protocol);
  return service?.timeoutMs || 8000; // Use service-specific timeout
}

function getServiceReliability(tld: string, protocol = 'whois'): number {
  const server = tldServers[tld];
  if (!server) return 0;
  
  const service = server.services.find(s => s.protocol === protocol);
  return service?.source.reliabilityScore || 0;
}
```

## Common Issues

### Issue 1: TypeScript Errors

**Problem**: Legacy code breaks with type errors
**Solution**: Use compatibility helpers during transition

```typescript
// Instead of direct access that causes type errors
const config = tldServers['com'].host; // ❌ Type error

// Use compatibility helpers
import { getBestWhoisHost } from '../tlds/compat';
const config = getBestWhoisHost('com')?.host; // ✅ Works
```

### Issue 2: Missing TLD Data

**Problem**: Some TLDs have no services in the new format
**Solution**: Check for empty services array and handle gracefully

```typescript
function hasWhoisService(tld: string): boolean {
  const server = tldServers[tld];
  return server?.services.some(s => s.protocol === 'whois') || false;
}
```

### Issue 3: Default Export Dependencies

**Problem**: Code assumes default export exists
**Solution**: Update import statements

```diff
# Change imports
- import tldServers from '../data/tld-servers';
+ import { tldServers } from '../data/tld-servers';

# Or use the legacy default export (deprecated)
+ import tldData from '../data/tld-servers';
```

### Issue 4: Performance Regression

**Problem**: New structure causes lookup overhead
**Solution**: Cache frequently accessed data

```typescript
// Create lookup maps for performance
const whoisHostCache = new Map<string, { host: string; port: number }>();

function getCachedWhoisHost(tld: string) {
  if (!whoisHostCache.has(tld)) {
    const config = getBestWhoisHost(tld);
    if (config) {
      whoisHostCache.set(tld, config);
    }
  }
  return whoisHostCache.get(tld) || null;
}
```

## Performance Considerations

### Memory Usage

The new schema includes more metadata, which slightly increases memory usage:

- **Legacy**: ~50KB for TLD data
- **New**: ~200-500KB for TLD data (including metadata)

### Lookup Performance

Service lookups require array iteration, but this is generally fast:

```typescript
// Optimize frequent lookups with Maps
const whoisServiceMap = new Map<string, TldService>();

for (const [tld, server] of Object.entries(tldServers)) {
  const whoisService = server.services.find(s => s.protocol === 'whois');
  if (whoisService) {
    whoisServiceMap.set(tld, whoisService);
  }
}
```

### Caching Recommendations

For high-performance applications:

1. **Cache compatibility helpers** results
2. **Pre-build lookup maps** for frequently used protocols
3. **Use service IDs** for direct access when possible
4. **Implement TTL caching** based on `lastUpdated` timestamps

## Migration Checklist

- [ ] Update import statements to use named imports
- [ ] Replace direct property access with service lookups
- [ ] Add error handling for missing services
- [ ] Test with representative TLD sample
- [ ] Update type definitions in consuming code
- [ ] Consider protocol preferences (RDAP vs WHOIS)
- [ ] Implement service selection logic
- [ ] Add caching for performance-critical paths
- [ ] Update documentation and examples
- [ ] Plan timeline for removing compatibility helpers

---

For more information, see:
- [Schema Documentation](./schema.md)
- [Generator Documentation](./generator.md)
- [Contributing Guidelines](./contributing.md)