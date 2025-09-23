# TLD Data Pipeline

## Overview

The TLD (Top-Level Domain) data pipeline generates comprehensive server mappings for WHOIS and RDAP lookups by combining data from multiple authoritative sources.

## Current Status

🚧 **Pipeline is under development**

The existing `package.json` references several TLD pipeline scripts that are not yet implemented:
- `tlds:fetch:iana` - Fetch IANA TLD registry data
- `tlds:fetch:rdap` - Fetch RDAP bootstrap data  
- `tlds:fetch:community` - Fetch community-maintained server lists
- `tlds:merge` - Classify and merge all sources
- `tlds:codegen` - Generate TypeScript TLD index

## Pipeline Architecture

```
scripts/tlds/
├── fetchIanaTlds.ts      # IANA TLD registry scraper
├── fetchRdapBootstrap.ts # IANA RDAP bootstrap client
├── fetchCommunity.ts     # Community sources aggregator
├── classifyMerge.ts      # Data classification and merging
├── codegen.ts           # TypeScript codegen
└── validate.ts          # Generated data validation

scripts/.cache/
├── iana-tlds.json       # Raw IANA TLD data
├── rdap-bootstrap.json  # RDAP bootstrap registry  
├── community-sources.json # Community server lists
└── merged-tlds.json     # Classified and merged data

src/tlds/
├── schema.ts            # TLD server type definitions
├── index.ts             # Generated TLD_INDEX constant
└── discovery.ts         # TLD server lookup utilities
```

## Data Sources

### 1. IANA TLD Registry
- **Source**: https://www.iana.org/domains/root/db
- **Content**: Official TLD list with WHOIS servers
- **Update Frequency**: Weekly

### 2. RDAP Bootstrap Registry  
- **Source**: https://data.iana.org/rdap/
- **Content**: RDAP server endpoints per TLD
- **Update Frequency**: As needed

### 3. Community Sources
- **Sources**: 
  - whois-server-list project
  - Public WHOIS databases
  - Community-maintained registries
- **Content**: Additional WHOIS servers, HTTP endpoints, rate limits
- **Update Frequency**: Monthly

## Generated Schema

The pipeline generates a unified schema:

```typescript
// src/tlds/schema.ts
export interface TldServer {
  /** Server hostname or URL */
  endpoint: string;
  
  /** Server type */
  type: "whois" | "rdap" | "http";
  
  /** Connection port (for WHOIS) */
  port?: number;
  
  /** Recommended timeout in milliseconds */
  timeoutMs: number;
  
  /** Rate limiting: minimum delay between queries */
  rateLimitMs: number;
  
  /** Whether server supports referrals */
  supportsReferrals: boolean;
  
  /** Data source */
  source: "iana" | "rdap" | "community";
}

export interface TldEntry {
  /** TLD name (without leading dot) */
  tld: string;
  
  /** Servers ordered by priority */
  servers: TldServer[];
}
```

## Server Priority Rules

When multiple servers are available for a TLD, they are ordered by:

1. **RDAP servers first** (structured JSON responses)
2. **Official IANA WHOIS servers** 
3. **Community WHOIS servers**
4. **HTTP endpoints** (marked as unavailable, metadata only)

## Pipeline Commands

Once implemented, these commands will be available:

```bash
# Fetch all sources and regenerate TLD index
npm run tlds:all

# Individual pipeline steps
npm run tlds:fetch:iana
npm run tlds:fetch:rdap  
npm run tlds:fetch:community
npm run tlds:merge
npm run tlds:codegen
npm run tlds:validate
```

## Generated Output

The pipeline generates `src/tlds/index.ts`:

```typescript
// Generated file - do not edit manually
export const TLD_INDEX: Record<string, TldEntry> = {
  "com": {
    tld: "com",
    servers: [
      {
        endpoint: "rdap.verisign.com",
        type: "rdap", 
        timeoutMs: 10000,
        rateLimitMs: 1000,
        supportsReferrals: false,
        source: "rdap"
      },
      {
        endpoint: "whois.verisign-grs.com",
        type: "whois",
        port: 43,
        timeoutMs: 10000, 
        rateLimitMs: 1000,
        supportsReferrals: true,
        source: "iana"
      }
    ]
  },
  // ... other TLDs
};

export function getTldEntry(tld: string): TldEntry | null {
  return TLD_INDEX[tld.toLowerCase()] || null;
}
```

## Validation Rules

The validation script checks:
- ✅ No duplicate TLD entries
- ✅ All servers have valid endpoints
- ✅ WHOIS servers specify port numbers
- ✅ Timeout and rate limit values are reasonable
- ✅ At least one server per TLD
- ✅ Generated TypeScript compiles successfully

## Implementation TODO

- [ ] Implement IANA TLD fetcher
- [ ] Implement RDAP bootstrap fetcher
- [ ] Implement community source aggregator
- [ ] Implement data classification logic
- [ ] Implement TypeScript codegen
- [ ] Implement validation suite
- [ ] Add CI integration for nightly updates
- [ ] Add manual update triggers

## Caching Strategy

- Pipeline outputs are cached in `scripts/.cache/`
- Generated `src/tlds/index.ts` is committed to git
- Cache is invalidated weekly or on manual trigger
- Validation runs on every build to catch corruption