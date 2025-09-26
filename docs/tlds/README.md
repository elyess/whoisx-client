# TLD Data Sources and Generator Pipeline

This document describes the TLD (Top-Level Domain) data infrastructure that powers the whoisx-client library's server resolution capabilities.

## Overview

The whoisx-client library maintains a comprehensive database of TLD-to-server mappings to automatically route WHOIS and RDAP queries to the correct authoritative servers. This database is generated from multiple sources and refreshed periodically.

## Data Sources

### IANA Root Zone Database
- **Source**: Official IANA registry of all top-level domains
- **Contents**: Authoritative list of TLDs with their designated WHOIS servers
- **Refresh**: Updated when IANA publishes changes to the root zone
- **Commands**: `npm run fetch:tlds:iana`

### RDAP Bootstrap Registry
- **Source**: RFC 7482 compliant RDAP service registry
- **Contents**: RDAP endpoint mappings for structured domain data
- **Refresh**: Synchronized with official RDAP bootstrap files
- **Commands**: `npm run fetch:tlds:rdap`

### Community-Curated Overrides
- **Source**: Project-maintained corrections and enhancements
- **Contents**: Fixes for incorrect upstream data, additional endpoints, and special handling rules
- **Refresh**: Updated manually as issues are discovered and resolved
- **Commands**: `npm run fetch:tlds:community`

## Generator Pipeline

The TLD data generation follows a multi-stage pipeline:

```
Raw Data Sources → Fetch → Normalize → Merge → Validate → Generate
```

### 1. Fetch Stage
**Commands**: `npm run fetch:tlds:*`

- Downloads fresh data from each source
- Caches results to avoid unnecessary network requests
- Handles offline mode for development

### 2. Normalize Stage
**Part of**: `npm run build:tlds`

- Converts each data source to a common internal format
- Handles encoding issues and data inconsistencies
- Extracts relevant metadata (timeouts, ports, protocols)

### 3. Merge Stage
**Part of**: `npm run build:tlds`

- Combines data from all sources with priority-based resolution
- Applies community overrides and corrections
- Resolves conflicts between sources

### 4. Validate Stage
**Part of**: `npm run build:tlds`

- Performs comprehensive validation of merged data
- Checks endpoint reachability (when verification is enabled)
- Flags suspicious or potentially incorrect entries

### 5. Generate Stage
**Commands**: `npm run generate:tlds`

- Produces typed TypeScript artifacts consumed by the library
- Creates optimized lookups for runtime performance
- Generates metadata for debugging and monitoring

## Key Commands

| Command | Description |
|---------|-------------|
| `npm run tlds:refresh` | Fetch fresh data from all sources |
| `npm run build:tlds` | Process raw data through normalize/merge/validate |
| `npm run generate:tlds` | Create final TypeScript artifacts |
| `npm run tlds:all` | Complete pipeline: refresh → build → generate |

## Generated Outputs

### Runtime Artifacts
- `data/tld-servers.ts` - Main lookup table used by the library
- `data/tld-servers-compat.ts` - Legacy compatibility mappings

*These files are automatically generated and excluded from API documentation.*

### Schema Types
- `src/tlds/schema.ts` - TypeScript interfaces and types
- Documented in the [API Reference](../api/) under the "tlds/schema" module

## Integration with Library

The generated TLD data integrates with the library's query resolution:

1. **Query Analysis**: Incoming queries are parsed to extract the TLD
2. **Server Resolution**: TLD mappings determine the appropriate WHOIS/RDAP servers
3. **Protocol Selection**: Preferred protocol (RDAP vs WHOIS) based on availability
4. **Fallback Handling**: Automatic fallback if primary servers fail

## Data Quality & Verification

- **Source Attribution**: Every entry tracks its origin and reliability score
- **Verification Status**: Endpoints can be marked as verified, unreachable, or deprecated
- **Conflict Resolution**: Community overrides take precedence over upstream data
- **Change Tracking**: Generation metadata includes timestamps and source versions

## Developer Notes

- The schema types in `src/tlds/schema.ts` are part of the stable public API
- Generated data files should never be edited manually
- Use offline mode (`--offline` flag) during development to avoid hitting rate limits
- Verification can be time-consuming; use `--no-verify` for faster iterations

For detailed API documentation of the schema types, see the [TypeScript API Reference](../api/).