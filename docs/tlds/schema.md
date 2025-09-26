# TLD Schema Documentation

## Overview

The unified TLD schema provides comprehensive data structures for managing WHOIS, RDAP, and HTTP-based TLD lookup services. This document details each interface and field with examples and usage patterns.

## Core Interfaces

### TldServer

The primary container for all services associated with a specific TLD.

```typescript
interface TldServer {
  tld: string;                    // TLD without leading dot: "com", "org"
  services: TldService[];         // All available services, priority-ordered
  defaultServiceId?: string;      // ID of preferred service
  lastUpdated: string;            // ISO 8601 timestamp
  notes?: string;                 // Optional metadata
}
```

**Example:**
```typescript
const comTld: TldServer = {
  tld: "com",
  services: [
    // RDAP service (highest priority)
    {
      id: "verisign-rdap",
      protocol: "rdap",
      host: "https://rdap.verisign.com/net/v1/",
      timeoutMs: 8000,
      // ... other fields
    },
    // WHOIS fallback
    {
      id: "verisign-whois", 
      protocol: "whois",
      host: "whois.verisign-grs.com",
      port: 43,
      timeoutMs: 8000,
      // ... other fields
    }
  ],
  defaultServiceId: "verisign-rdap",
  lastUpdated: "2024-01-15T10:30:00Z"
};
```

### TldService

Individual service endpoint definition supporting multiple protocols.

```typescript
interface TldService {
  id: string;                     // Unique within TLD: "verisign-rdap"
  protocol: TldProtocol;          // "whois" | "rdap" | "http"
  host: string;                   // Hostname or full URL
  port?: number;                  // Required for WHOIS, optional for RDAP/HTTP
  timeoutMs: number;              // Connection timeout (default: 8000)
  retry: RetryPolicy;             // Retry configuration
  rdap?: RdapMetadata;            // RDAP-specific metadata
  source: SourceInfo;             // Provenance information
  status: VerificationStatus;     // Service health status
  weight?: number;                // Load balancing preference
  disabledReason?: string;        // Why service is unavailable
}
```

**Host Field Guidelines:**
- **WHOIS**: Hostname only (`"whois.verisign-grs.com"`)
- **RDAP**: Full URL preferred (`"https://rdap.verisign.com/net/v1/"`) or hostname
- **HTTP**: Full URL required (`"https://api.domain-lookup.com/whois"`)

### RdapMetadata

RDAP-specific service capabilities and configuration.

```typescript
interface RdapMetadata {
  baseUrl: string;                // Full RDAP base URL
  rdapConformance: string[];      // Conformance levels ["rdap_level_0"]
  helpUrls: string[];             // Help/documentation URLs
  notices: string[];              // Service notices and policies
  termsOfServiceUrl?: string;     // Terms of service URL
  rateLimitPolicy?: string;       // Rate limiting description
  supportsSearch?: boolean;       // Search capability flag
  services?: string[];            // Additional service URLs
}
```

**Example:**
```typescript
const rdapMetadata: RdapMetadata = {
  baseUrl: "https://rdap.verisign.com/net/v1/",
  rdapConformance: ["rdap_level_0", "icann_rdap_technical_implementation_guide_0"],
  helpUrls: ["https://www.verisign.com/en_US/channel-resources/become-a-registrar/rdap/index.xhtml"],
  notices: ["Service subject to Terms of Use", "Rate limits apply"],
  termsOfServiceUrl: "https://www.verisign.com/en_US/legal/terms-of-use/index.xhtml",
  rateLimitPolicy: "30 requests per minute per IP",
  supportsSearch: false
};
```

### SourceInfo

Data provenance and reliability tracking.

```typescript
interface SourceInfo {
  origin: SourceOrigin;           // "iana" | "rdap" | "community" | "manual" | "heuristic"
  priority: number;               // Source priority (1.0 = highest)
  retrievedAt: string;            // When data was fetched (ISO 8601)
  verifiedAt?: string;            // When service was last verified
  verificationStatus: VerificationStatus; // Service health status
  reliabilityScore: number;       // 0.0 to 1.0 reliability score
  notes?: string;                 // Additional context
  sourceUrl?: string;             // Origin URL
}
```

**Source Priority Hierarchy:**
1. **IANA** (1.0) - Official IANA registry data
2. **RDAP** (0.95) - RDAP Bootstrap registry
3. **Manual** (0.9) - Manually curated overrides
4. **Community** (0.7) - Community-maintained lists
5. **Heuristic** (0.4) - Algorithmically derived

### RetryPolicy

Connection retry and backoff configuration.

```typescript
interface RetryPolicy {
  maxAttempts: number;            // Maximum retry attempts (default: 3)
  initialDelayMs: number;         // First retry delay (default: 1000ms)
  maxDelayMs: number;             // Maximum delay cap (default: 30000ms)
  backoffStrategy: BackoffStrategy; // Delay progression strategy
  jitter: boolean;                // Add randomization (default: true)
}

type BackoffStrategy = 'exponential' | 'linear' | 'none';
```

**Backoff Strategies:**
- **Exponential**: Delay doubles each attempt (1s, 2s, 4s, ...)
- **Linear**: Delay increases linearly (1s, 2s, 3s, ...)  
- **None**: Fixed delay for all attempts (1s, 1s, 1s, ...)

**Default Configuration:**
```typescript
const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffStrategy: 'exponential',
  jitter: true
};
```

### GenerationMetadata

Build-time statistics and freshness tracking.

```typescript
interface GenerationMetadata {
  schemaVersion: number;          // Schema version used
  generatedAt: string;            // Generation timestamp (ISO 8601)
  totalTlds: number;              // Number of TLDs in dataset
  totalServices: number;          // Total services across all TLDs
  perProtocolCoverage: {          // Service counts by protocol
    whois: number;
    rdap: number; 
    http: number;
  };
  perOriginCounts: {              // Service counts by source
    iana: number;
    rdap: number;
    community: number;
    manual: number;
    heuristic: number;
  };
  verifiedCounts: {               // Service counts by verification status
    verified: number;
    unknown: number;
    unreachable: number;
    deprecated: number;
  };
  lastSourceRefresh: Record<string, string>; // Source refresh timestamps
  warnings: string[];             // Generation warnings/issues
}
```

## Type Unions

### TldProtocol
```typescript
type TldProtocol = 'whois' | 'rdap' | 'http';
```

### VerificationStatus  
```typescript
type VerificationStatus = 'unknown' | 'verified' | 'unreachable' | 'deprecated';
```

### SourceOrigin
```typescript
type SourceOrigin = 'iana' | 'rdap' | 'community' | 'manual' | 'heuristic';
```

## Constants

### Default Values
```typescript
export const SCHEMA_VERSION = 1;
export const DEFAULT_TIMEOUT_MS = 8000;
export const DEFAULT_WHOIS_PORT = 43;
export const DEFAULT_RETRY_POLICY: RetryPolicy = { /* ... */ };
```

### Source Priorities
```typescript
export const SOURCE_PRIORITIES: Record<SourceOrigin, number> = {
  iana: 1.0,
  rdap: 0.95, 
  manual: 0.9,
  community: 0.7,
  heuristic: 0.4
};
```

## Usage Examples

### Finding Services by Protocol

```typescript
import { getTldServer } from './data/tld-servers.js';

// Get RDAP service for .com
const comServer = getTldServer('com');
const rdapService = comServer?.services.find(s => s.protocol === 'rdap');

if (rdapService?.rdap) {
  console.log(`RDAP URL: ${rdapService.rdap.baseUrl}`);
  console.log(`Conformance: ${rdapService.rdap.rdapConformance.join(', ')}`);
}

// Get best WHOIS service for .org
const orgServer = getTldServer('org');
const whoisService = orgServer?.services
  .filter(s => s.protocol === 'whois' && s.status !== 'unreachable')
  .sort((a, b) => (b.source.reliabilityScore - a.source.reliabilityScore))[0];

if (whoisService) {
  console.log(`WHOIS: ${whoisService.host}:${whoisService.port || 43}`);
}
```

### Service Health and Reliability

```typescript
// Check service reliability
const service = getTldServer('io')?.services[0];
if (service) {
  console.log(`Source: ${service.source.origin} (${service.source.priority})`);
  console.log(`Reliability: ${service.source.reliabilityScore}`);
  console.log(`Status: ${service.status}`);
  console.log(`Last verified: ${service.source.verifiedAt || 'Never'}`);
}

// Find verified services only
const verifiedServices = getTldServer('dev')?.services
  .filter(s => s.status === 'verified');
```

### Generation Metadata Access

```typescript
import { metadata } from './data/tld-servers.js';

console.log(`Schema version: ${metadata.schemaVersion}`);
console.log(`Generated: ${metadata.generatedAt}`);
console.log(`Total TLDs: ${metadata.totalTlds}`);
console.log(`RDAP coverage: ${metadata.perProtocolCoverage.rdap} services`);

// Check data freshness
const ianaRefresh = new Date(metadata.lastSourceRefresh.iana);
const hoursOld = (Date.now() - ianaRefresh.getTime()) / (1000 * 60 * 60);
console.log(`IANA data is ${hoursOld.toFixed(1)} hours old`);
```

## Migration from Legacy Schema

See [migration.md](./migration.md) for detailed guidance on updating from the previous `WhoisServerConfig` interface to the new unified schema.