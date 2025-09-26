# TLD Schema System Overview

## Purpose

The unified TLD schema system provides comprehensive server mappings for both WHOIS and RDAP lookups by combining data from multiple authoritative sources. This system replaces the previous WHOIS-only approach with a more flexible architecture that supports:

- **Protocol Diversity**: WHOIS (port 43), RDAP (HTTP), and HTTP lookup endpoints
- **Source Prioritization**: IANA > RDAP Bootstrap > Community sources > Manual overrides
- **Metadata Tracking**: Source attribution, verification status, and reliability scoring
- **Future Extensibility**: Ready for new protocols and data sources

## Architecture

The system consists of three main components:

### 1. Schema Definition (`src/tlds/schema.ts`)
- **TldServer**: Per-TLD configuration with multiple service endpoints
- **TldService**: Individual service endpoint (WHOIS, RDAP, or HTTP)
- **RdapMetadata**: RDAP-specific configuration and capabilities
- **SourceInfo**: Data provenance and reliability tracking
- **GenerationMetadata**: Build-time statistics and source freshness

### 2. Data Generation Pipeline
```
Fetch Sources → Normalize → Merge & Prioritize → Verify (optional) → Generate Code
```

- **Sources**: IANA TLD list, RDAP Bootstrap, Community lists, Manual overrides
- **Output**: Type-safe TypeScript data file with comprehensive metadata

### 3. Runtime Access Layer
- **Primary API**: Direct access to `TldServer` objects by TLD
- **Compatibility Layer**: Adapters for legacy `WhoisServerConfig` usage
- **Helper Functions**: Best service selection and protocol-specific lookups

## Key Benefits

### Unified Protocol Support
Instead of separate systems for WHOIS and RDAP, the schema supports both:

```typescript
// Get best WHOIS server for a TLD
const whoisService = getTldServer('com')?.services.find(s => s.protocol === 'whois');

// Get RDAP endpoint with metadata
const rdapService = getTldServer('dev')?.services.find(s => s.protocol === 'rdap');
const rdapMetadata = rdapService?.rdap; // conformance, help URLs, etc.
```

### Source Transparency
Every service includes complete provenance information:

```typescript
const service = getTldServer('io')?.services[0];
console.log(`Source: ${service.source.origin} (${service.source.reliabilityScore})`);
console.log(`Retrieved: ${service.source.retrievedAt}`);
console.log(`Verified: ${service.source.verifiedAt || 'Not verified'}`);
```

### Automatic Conflict Resolution
Multiple sources are merged with clear priority rules:
1. IANA official data (priority 1.0)
2. RDAP Bootstrap registry (priority 0.95)  
3. Community-maintained lists (priority 0.7)
4. Manual overrides (priority 0.9)

### Build-time Verification
Optional verification pass validates service reachability:
- RDAP: HTTP GET with `application/rdap+json` Accept header
- WHOIS: TCP connection test (no queries sent)
- Updates reliability scores based on results

## Migration from Legacy System

The previous `WhoisServerConfig` interface is now a subset of `TldService`:

```typescript
// Legacy (deprecated)
const config: WhoisServerConfig = TLD_SERVERS['com'];

// New unified approach  
const server = getTldServer('com');
const whoisService = server?.services.find(s => s.protocol === 'whois');

// Or use compatibility helper during transition
const legacyConfig = toLegacyWhoisConfig('com');
```

## Schema Evolution

The schema is versioned for backward compatibility:
- **Current Version**: Schema v1
- **Breaking Changes**: Will increment major version
- **Additive Changes**: Minor version increments
- **Generation Metadata**: Includes schema version used

## Next Steps

1. **Review Schema**: See [schema.md](./schema.md) for detailed field documentation
2. **Generator Details**: See [generator.md](./generator.md) for pipeline mechanics  
3. **Migration Guide**: See [migration.md](./migration.md) for updating existing code
4. **Contributing**: See [contributing.md](./contributing.md) for adding sources or modifications

The system is designed to be both comprehensive for new development and minimally disruptive for existing WHOIS-based integrations.