# TLD Data Generator

The TLD data generator is a comprehensive pipeline that fetches, processes, and generates TLD server configuration data from multiple authoritative sources. This document provides technical details about the generator's architecture, source priorities, and usage.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Data Sources](#data-sources)
- [Pipeline Stages](#pipeline-stages)
- [Verification Strategy](#verification-strategy)
- [Conflict Resolution](#conflict-resolution)
- [Usage](#usage)
- [Configuration](#configuration)
- [Caching](#caching)
- [Troubleshooting](#troubleshooting)

## Overview

The generator transforms raw TLD data from various sources into a unified, typed TypeScript data structure that supports both WHOIS and RDAP protocols. It includes optional verification, metadata enrichment, and comprehensive statistics.

### Key Features

- **Multi-source aggregation** from IANA, RDAP registries, and community lists
- **Intelligent conflict resolution** with source priority weighting
- **Optional connectivity verification** for quality assurance
- **Comprehensive caching** with ETag and Last-Modified support
- **Type-safe code generation** with embedded metadata
- **Detailed statistics** and quality metrics

## Architecture

The generator follows a modular pipeline architecture with clear separation of concerns:

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Sources   │───▶│ Normalization │───▶│   Merging   │
│             │    │              │    │             │
│ • IANA TLDs │    │ • Validation │    │ • Deduplication │
│ • IANA RDAP │    │ • Enrichment │    │ • Prioritization │
│ • Community │    │ • Attribution│    │ • Conflict Res. │
└─────────────┘    └──────────────┘    └─────────────┘
                                              │
┌─────────────┐    ┌──────────────┐          │
│  Generation │◀───│ Verification │◀─────────┘
│             │    │   (Optional) │
│ • TypeScript│    │ • RDAP Tests │
│ • Validation│    │ • WHOIS Tests│
│ • Metadata  │    │ • Enrichment │
└─────────────┘    └──────────────┘
```

## Data Sources

### Primary Sources (High Priority)

#### 1. IANA TLD List
- **URL**: https://data.iana.org/TLD/tlds-alpha-by-domain.txt
- **Priority**: 100 (highest)
- **Reliability Score**: 1.0
- **Purpose**: Authoritative list of all valid TLDs
- **Format**: Plain text, one TLD per line
- **Refresh**: Weekly

#### 2. IANA RDAP Bootstrap Registry
- **URL**: https://data.iana.org/rdap/dns.json
- **Priority**: 95
- **Reliability Score**: 0.95
- **Purpose**: Official RDAP service mappings
- **Format**: JSON with service arrays and TLD patterns
- **Refresh**: Weekly

### Secondary Sources (Medium Priority)

#### 3. Community WHOIS Lists
- **whois-server-list** repository
- **weppos/whois** dataset
- **Priority**: 70
- **Reliability Score**: 0.7
- **Purpose**: Community-maintained WHOIS server mappings
- **Format**: Various (JSON, CSV, custom formats)
- **Refresh**: Daily

### Manual Overrides (Special Cases)

#### 4. Manual Configurations
- **Location**: `src/data/manual-tld-overrides.json` (if exists)
- **Priority**: 90
- **Reliability Score**: 0.9
- **Purpose**: Handle edge cases and special configurations
- **Format**: JSON matching TldService schema

## Pipeline Stages

### Stage 1: Fetch
**Duration**: ~5-15 seconds  
**Caching**: HTTP ETag/Last-Modified headers

Fetches raw data from all configured sources in parallel. Uses intelligent HTTP caching to minimize bandwidth and respect server resources.

```typescript
const [ianaTlds, ianaRdap, communityWhois] = await Promise.all([
  fetchIanaTldList(useCache),
  fetchIanaRdapBootstrap(useCache),
  fetchCommunityWhoisSources(useCache)
]);
```

**Cache Location**: `.cache/tlds/`  
**Cache Expiry**: Based on HTTP headers or 24 hours default

### Stage 2: Normalize
**Duration**: ~1-3 seconds

Converts raw source data into standardized `TldService` objects with proper attribution and metadata.

**IANA TLD Processing**:
- Creates base TLD entries for all official TLDs
- Ensures every TLD has at least an empty services array

**RDAP Processing**:
- Parses service arrays and URL patterns
- Handles wildcard patterns (e.g., `["*", "https://rdap.example.com/"]`)
- Extracts RDAP conformance and help URLs when available

**Community WHOIS Processing**:
- Normalizes various source formats
- Applies default port (43) and timeout (8000ms)
- Deduplicates entries within each source

### Stage 3: Merge
**Duration**: ~2-5 seconds

Combines services from all sources with intelligent conflict resolution.

**Deduplication Key**: `protocol:normalizedHost:port`  
**Host Normalization**:
- Lowercase and trim
- Remove protocol prefixes
- Extract hostname from URLs
- Remove `www.` prefix for comparison

**Service Prioritization**:
1. **Source Origin Priority** (with custom overrides)
2. **Verification Status** (verified > unknown > deprecated > unreachable)
3. **Reliability Score** (descending)
4. **Weight** (if specified, descending)
5. **Data Recency** (more recent first)

### Stage 4: Verify (Optional)
**Duration**: ~30 seconds to 10+ minutes (depends on TLD count)

Performs connectivity tests to validate service reachability and enrich metadata.

**RDAP Verification**:
- GET request to base URL with proper Accept headers
- Validates `rdapConformance` field
- Extracts notices, terms of service URLs
- Tests up to 3 help URLs per service
- Timeout: 5 seconds default

**WHOIS Verification**:
- TCP connection test to port 43
- Banner/greeting detection
- No actual WHOIS queries (respects ToS)
- Timeout: 5 seconds default

**Concurrency Control**: 10 parallel connections default

### Stage 5: Generate
**Duration**: ~1-5 seconds

Creates the final TypeScript data file with comprehensive metadata.

**Output Structure**:
```typescript
export const TLD_DATA = {
  meta: GenerationMetadata,
  tlds: Record<string, TldServer>
} as const;
```

**File Features**:
- Auto-generated warning header
- Type-safe exports with backward compatibility
- Embedded generation statistics
- Optional debug utilities
- Comprehensive validation

## Verification Strategy

Verification is **optional** and controlled by CLI flags to balance data quality with generation time.

### When to Verify

- **CI/Production builds**: Recommended with timeout limits
- **Development**: Optional, use `--max-tlds` for testing
- **Scheduled updates**: Full verification weekly

### Verification Options

```bash
# Enable all verification
--verify

# Selective verification
--verify-rdap --no-verify-whois

# Performance tuning
--concurrency 5 --timeout 3000 --batch-size 25
```

### Reliability Score Adjustments

- **Successful RDAP verification**: +0.1 (with metadata) or +0.05
- **Successful WHOIS verification**: +0.1 (with greeting) or +0.05
- **Failed verification**: -0.3
- **Scores clamped**: 0.0 to 1.0 range

## Conflict Resolution

When multiple sources provide services for the same TLD/protocol/host combination:

### Resolution Rules

1. **Source Priority**: IANA > RDAP > Manual > Community > Heuristic
2. **Verification Status**: Verified services preferred over unknown
3. **Reliability Score**: Higher scores win
4. **Recency**: More recent data preferred for tie-breaking

### Metadata Merging

For RDAP services, compatible metadata is merged:
- **Help URLs**: Combined and deduplicated
- **Notices**: Combined and deduplicated  
- **Conformance**: Combined and deduplicated
- **Terms of Service**: First non-null value wins
- **Rate Limits**: First non-null value wins

### Multiple Services per Protocol

The generator **allows multiple services per protocol** when they represent genuinely different endpoints (different hosts/ports). This provides redundancy and fallback options.

## Usage

### Basic Generation

```bash
# Generate with default settings
tsx scripts/generate-tlds.ts

# Equivalent npm script
npm run generate:tlds
```

### Development/Testing

```bash
# Limit TLDs for faster testing
tsx scripts/generate-tlds.ts --max-tlds 50 --dry-run

# Clear cache and regenerate
tsx scripts/generate-tlds.ts --clear-cache --verbose

# Include debug information
tsx scripts/generate-tlds.ts --include-debug-info
```

### Production Builds

```bash
# Full generation with verification
tsx scripts/generate-tlds.ts --verify --quiet

# Fast generation without verification
tsx scripts/generate-tlds.ts --no-cache --quiet
```

## Configuration

### Environment Variables

```bash
# Cache directory (default: .cache/tlds)
TLD_CACHE_DIR="/custom/cache/path"

# HTTP timeout for fetching (default: 30000)
TLD_FETCH_TIMEOUT=60000

# User agent for HTTP requests
TLD_USER_AGENT="whoisx-client/1.0.0"
```

### CLI Options Reference

| Option | Description | Default |
|--------|-------------|---------|
| `-o, --output` | Output file path | `src/data/tld-servers.ts` |
| `-v, --verify` | Enable verification | `false` |
| `--verify-rdap` | Verify RDAP services | `true` (when --verify) |
| `--verify-whois` | Verify WHOIS services | `true` (when --verify) |
| `--no-cache` | Disable HTTP caching | `false` |
| `--clear-cache` | Clear cache before run | `false` |
| `-q, --quiet` | Suppress output | `false` |
| `--verbose` | Detailed progress | `false` |
| `-n, --dry-run` | Skip file generation | `false` |
| `--max-tlds` | Limit TLD processing | `0` (unlimited) |
| `--batch-size` | Verification batch size | `50` |
| `--timeout` | Verification timeout (ms) | `5000` |
| `--concurrency` | Max parallel verifications | `10` |
| `--debug` | Debug information | `false` |
| `--include-debug-info` | Include debug in output | `false` |

## Caching

The generator implements intelligent HTTP caching to minimize bandwidth and respect server resources.

### Cache Strategy

- **ETag Support**: Conditional requests with `If-None-Match`
- **Last-Modified Support**: Conditional requests with `If-Modified-Since`
- **Local Storage**: Files cached in `.cache/tlds/` directory
- **Cache Manifest**: Metadata stored in `.cache/tlds/manifest.json`

### Cache Management

```bash
# View cache statistics
tsx scripts/generate-tlds.ts --verbose

# Clear cache
tsx scripts/generate-tlds.ts --clear-cache

# Bypass cache
tsx scripts/generate-tlds.ts --no-cache
```

### Cache Structure

```
.cache/tlds/
├── manifest.json           # Cache metadata
├── iana-tlds.txt          # IANA TLD list
├── iana-rdap.json         # IANA RDAP bootstrap
└── community-whois-*.json # Community sources
```

## Troubleshooting

### Common Issues

#### 1. Network Timeouts

**Symptoms**: Fetch failures, incomplete data
**Solutions**:
```bash
# Increase timeouts
TLD_FETCH_TIMEOUT=60000 tsx scripts/generate-tlds.ts

# Disable verification for faster runs
tsx scripts/generate-tlds.ts --no-verify
```

#### 2. Verification Failures

**Symptoms**: Many unreachable services
**Solutions**:
```bash
# Reduce concurrency to avoid rate limiting
tsx scripts/generate-tlds.ts --verify --concurrency 5

# Increase timeouts for slow services
tsx scripts/generate-tlds.ts --verify --timeout 10000

# Selective verification
tsx scripts/generate-tlds.ts --verify-rdap --no-verify-whois
```

#### 3. Cache Issues

**Symptoms**: Stale data, inconsistent results
**Solutions**:
```bash
# Clear and regenerate cache
tsx scripts/generate-tlds.ts --clear-cache

# Bypass cache completely
tsx scripts/generate-tlds.ts --no-cache
```

#### 4. Memory Usage

**Symptoms**: High memory consumption, slow performance
**Solutions**:
```bash
# Process in smaller batches
tsx scripts/generate-tlds.ts --batch-size 25 --max-tlds 500

# Disable debug information
tsx scripts/generate-tlds.ts --quiet
```

### Debug Information

Enable verbose output for detailed pipeline information:

```bash
tsx scripts/generate-tlds.ts --verbose --debug
```

This provides:
- Phase timing information
- Cache hit/miss statistics
- Detailed error messages with stack traces
- Service count breakdowns
- Warning details

### Log Files

The generator outputs structured logs that can be redirected:

```bash
# Save logs to file
tsx scripts/generate-tlds.ts --verbose 2>&1 | tee generation.log

# JSON-formatted logs for parsing
tsx scripts/generate-tlds.ts --quiet --include-debug-info
```

### Performance Monitoring

Monitor generation performance with timing information:

```bash
time tsx scripts/generate-tlds.ts --verify --verbose
```

Expected performance benchmarks:
- **Basic generation**: 10-30 seconds
- **With verification**: 2-15 minutes (depends on TLD count)
- **Memory usage**: 50-200MB peak
- **Cache storage**: 1-10MB

For production use, consider:
- Running verification separately with limits
- Using CI/CD caching for the `.cache` directory
- Monitoring generation time trends
- Setting up alerts for unusual generation patterns

---

For more information, see:
- [Schema Documentation](./schema.md)
- [Migration Guide](./migration.md)
- [Contributing Guidelines](./contributing.md)