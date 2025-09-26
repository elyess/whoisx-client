# TLD Classifier and Merger Design

## Overview

This document specifies the design for extracting and enhancing the TLD merge logic from `scripts/build/build-database.ts` into a specialized classifier/merger system in `scripts/tlds/classifyMerge.ts`.

## Goals

1. **Explicit Priority Ordering**: Implement clear source priority: manual > IANA > RDAP > community
2. **Conflict Transparency**: Generate detailed conflict reports showing what was overridden and why
3. **Candidate Preservation**: Enrich merged records with arrays of all candidate servers sorted by priority 
4. **Stable Output**: Produce alphabetically sorted, deterministic JSON for readable diffs
5. **Enhanced Schema**: Use new comprehensive TLD schema with support for multiple protocols
6. **Backward Compatibility**: Maintain ability to generate legacy format for existing consumers

## Non-Goals

- Changing existing data source formats or locations
- Real-time verification of servers (this remains a separate concern)
- Breaking existing build pipeline integration points

## Source Priority Policy

### Priority Levels (higher = more trusted)
- **Manual (1.0)**: `data/manual-overrides.json`, `data/whoisx-manual-overrides.json`
- **IANA (0.95)**: `data/iana-scraped.json` 
- **RDAP (0.9)**: RDAP bootstrap data (when available)
- **Community (0.7)**: `data/whoiser-servers.json`, `data/github-tld-list.json`, `data/whmcs-servers.json`, `data/weppos-whois-servers.json`

### Reliability Scoring

Base reliability by source:
- Manual: 0.95
- IANA: 0.9
- RDAP: 0.85  
- Community: 0.7

Adjustments:
- +0.05 if `verified === true`
- +0.02 if `lastVerified` within 180 days
- -0.03 if `lastVerified` older than 365 days
- Clamped to [0, 1]

### Tie-breakers

When multiple candidates have same priority and reliability:
1. Source priority (desc)
2. Reliability score (desc) 
3. Source name (asc) - for deterministic output
4. Endpoint (asc) - for deterministic output

## Data Sources

### Current Legacy Format
```json
{
  "com": {
    "whois_server": "whois.verisign-grs.com",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "iana"
  }
}
```

### Expected Source Files
- **Manual Overrides**: `data/manual-overrides.json`, `data/whoisx-manual-overrides.json`
- **IANA Scraped**: `data/iana-scraped.json`
- **RDAP Bootstrap**: `data/rdap-bootstrap.json` (future)
- **Community Data**: `data/whoiser-servers.json`, `data/github-tld-list.json`, `data/whmcs-servers.json`, `data/weppos-whois-servers.json`

## New Schema Overview

Built on `src/tlds/schema.ts`:

```typescript
interface TldServer {
  tld: string;
  services: TldService[];
  defaultServiceId?: string;
  lastUpdated: string;
  notes?: string;
}

interface TldService {
  id: string;
  protocol: 'whois' | 'rdap' | 'http';
  host: string;
  port?: number;
  timeoutMs: number;
  retry: RetryPolicy;
  rdap?: RdapMetadata;
  source: SourceInfo;
  status: VerificationStatus;
  weight?: number;
}
```

### Enriched Candidate Format

```typescript
interface TldServiceCandidate {
  endpoint: string | { host: string, port?: number } | { url: string };
  source: 'manual' | 'iana' | 'rdap' | 'community';
  sourcePriority: number;
  reliability: number;
  verified?: boolean;
  lastVerified?: string;
  raw?: unknown; // Original source data
  meta?: {
    observedAt?: string;
    comments?: string;
    sourceFile?: string;
  };
}
```

## Conflict Detection and Reporting

### Conflict Criteria
1. **Endpoint Conflicts**: Multiple differing endpoints for same service type (after normalization)
2. **Flag Conflicts**: Discrepant behavioral flags (thin vs thick) across sources
3. **Priority Override**: Chosen endpoint differs from higher-priority source due to reliability tie-breakers

### Conflict Report Format
```json
{
  "reportId": "conflicts-20241224-123045",
  "generatedAt": "2024-12-24T12:30:45Z",
  "schemaVersion": 1,
  "summary": {
    "totalTlds": 1500,
    "conflictingTlds": 42,
    "overriddenSources": ["community", "iana"]
  },
  "conflicts": [
    {
      "tld": "example",
      "serviceType": "whois",
      "sourcesInvolved": ["manual", "iana", "community"],
      "chosenCandidate": {
        "endpoint": "whois.manual.example",
        "source": "manual",
        "sourcePriority": 1.0,
        "reliability": 0.95,
        "rationale": "Manual override takes precedence"
      },
      "overriddenData": [
        {
          "endpoint": "whois.iana.example", 
          "source": "iana",
          "sourcePriority": 0.95,
          "reliability": 0.9,
          "reason": "Lower source priority"
        }
      ]
    }
  ]
}
```

## Output Files and Stability Guarantees

### File Outputs
- `build/out/tlds.merged.json` - New comprehensive schema
- `build/out/tlds.legacy.json` - Backward compatible format (optional)
- `build/reports/tld-conflicts-YYYYMMDD-HHMMSS.json` - Conflict report

### Stability Guarantees
- **Deterministic**: All object keys sorted alphabetically at all levels
- **Stable Ordering**: TLDs sorted alphabetically, services in fixed order (WHOIS then RDAP)
- **Reproducible**: Same input produces identical output (given fixed timestamp injection)
- **Readable Diffs**: 2-space indentation, sorted keys enable clean git diffs

## CLI Usage

```bash
# Primary merge command
npm run tlds:merge

# Advanced options
npx tsx scripts/tlds/cli.ts merge \
  --output-dir build/out \
  --report-dir build/reports \
  --pretty \
  --no-legacy

# Validation only
npm run tlds:validate

# Compare with previous outputs
npx tsx scripts/tlds/cli.ts diff --baseline build/out/tlds.merged.json
```

## Integration Points

### Build Pipeline Integration
- `scripts/build/build-database.ts` will use `TldClassifierMerger` via feature flag
- Environment variable `USE_NEW_TLD_MERGE=1` enables new path
- Fallback to legacy implementation on fatal errors (with warnings)
- Outputs compatible with existing TypeScript generation step

### NPM Scripts
```json
{
  "scripts": {
    "tlds:merge": "tsx scripts/tlds/cli.ts merge",
    "tlds:validate": "tsx scripts/tlds/cli.ts validate", 
    "build:db": "npm run tlds:merge && tsx scripts/build/build-database.ts"
  }
}
```

## Rollout Plan

1. **Phase 1**: Implement core system with feature flag disabled
2. **Phase 2**: Enable in CI for dry-run validation, compare outputs
3. **Phase 3**: Enable by default after validation period
4. **Phase 4**: Remove legacy fallback after stability confirmed

## Repository Constraints

- **TypeScript**: All new code in TypeScript with strict type checking
- **No New Dependencies**: Use existing dependencies where possible
- **Node.js Compatibility**: Support Node.js 18+ (current project requirement)
- **Testing**: Jest for unit tests, snapshot testing for output validation
- **Documentation**: Inline JSDoc comments and comprehensive README updates

## Environment Assumptions

- Build runs in controlled environment (CI or developer machine)
- Access to all source data files at expected paths
- Write permissions to output directories
- Network access not required (all data pre-fetched by scrapers)

## Validation and Error Handling

### Schema Validation
- Use Zod/TypeBox for runtime schema validation
- Validate all input sources on load
- Validate merged output before writing

### Error Handling
- Graceful degradation: continue with warnings on non-fatal errors
- Detailed error messages with source file references
- Fail fast on schema violations or missing critical data

### Health Checks
- Minimum TLD count validation (prevent catastrophic data loss)
- Service coverage validation (ensure no protocol regressions)
- Conflict count thresholds (alert on unusual spike in conflicts)

## Success Metrics

- **Functionality**: All existing TLD coverage maintained
- **Performance**: Merge completes in <30 seconds for full dataset
- **Reliability**: Zero false conflicts in manual spot-checks
- **Maintainability**: Clear separation of concerns, comprehensive test coverage
- **Usability**: Clear CLI output, actionable error messages

---

*This design document will be updated as implementation progresses and requirements are refined.*