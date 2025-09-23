# Architecture Overview

## Modular Layout

The whoisx-client is organized into a clean, modular structure:

```
src/
├── index.ts              # Public API entry point
├── types/
│   └── public.ts         # Public type definitions
├── utils/                # Shared utilities
│   ├── encoding.ts       # UTF-8 normalization (chardet + iconv-lite)
│   ├── punycode.ts       # IDN domain handling
│   ├── timeout.ts        # AbortSignal timeout utilities
│   └── retry.ts          # Exponential backoff & jitter
├── transports/           # Low-level transport layers
│   ├── whoisTcp.ts       # Raw WHOIS TCP connections
│   ├── rdapHttp.ts       # RDAP HTTPS client
│   └── index.ts          # Transport factory
├── whois/                # WHOIS-specific logic
│   ├── queryFormat.ts    # Query string formatting per TLD
│   ├── parsing.ts        # Response parsing & referral extraction
│   └── index.ts          # WHOIS client interface
├── rdap/                 # RDAP-specific logic
│   ├── client.ts         # RDAP client implementation
│   ├── bootstrap.ts      # RDAP bootstrap discovery
│   └── index.ts          # RDAP client interface
├── tlds/                 # TLD data and discovery
│   ├── schema.ts         # TLD server definitions
│   ├── index.ts          # Generated TLD index (from pipeline)
│   └── discovery.ts      # TLD server lookup logic
├── legacy/               # Compatibility layer
│   └── whois-compat.ts   # Wrapper for existing src/core/client.ts
└── core/                 # Existing legacy implementation
    └── client.ts         # Current WhoisClient (to be deprecated)
```

## Build Outputs

The library produces dual ESM/CJS outputs using tsup:

- `dist/index.mjs` - ESM build for modern Node.js and bundlers
- `dist/index.cjs` - CommonJS build for legacy compatibility
- `dist/index.d.ts` - TypeScript declarations

## Design Principles

1. **RDAP-first**: Attempt RDAP JSON responses before falling back to WHOIS
2. **UTF-8 Contract**: All responses normalized to UTF-8 strings
3. **Unified Error Model**: Consistent error types across transports
4. **Timeout & Retry**: AbortSignal support with exponential backoff
5. **Modular Transports**: Clean separation between RDAP HTTPS and WHOIS TCP

## Migration Strategy

Phase 1: **Baseline & Compatibility**
- Establish build pipeline and TypeScript configs
- Create modular skeleton with legacy compatibility layer
- Ensure existing users continue to work

Phase 2: **RDAP Implementation**
- Implement RDAP client with bootstrap discovery
- Wire RDAP-first logic into unified API

Phase 3: **TLD Pipeline**
- Generate TLD server data from IANA + community sources
- Integrate TLD discovery into transport selection

Phase 4: **Legacy Deprecation**
- Remove src/core/client.ts
- Finalize unified API surface