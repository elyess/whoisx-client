# whoisx-client

[![CI](https://github.com/elyess/whoisx-client/actions/workflows/ci.yml/badge.svg)](https://github.com/elyess/whoisx-client/actions/workflows/ci.yml)
[![Docs](https://github.com/elyess/whoisx-client/actions/workflows/docs.yml/badge.svg)](https://elyess.github.io/whoisx-client/)
[![npm version](https://img.shields.io/npm/v/whoisx-client.svg)](https://www.npmjs.com/package/whoisx-client)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

TypeScript WHOIS and RDAP client for Node.js. It handles server discovery, RDAP-first lookups with WHOIS TCP fallback, referral following, IDN conversion, and UTF-8 decoding.

Part of the WhoisX project alongside [whoisx-parser](https://github.com/elyess/whoisx-parser) and the [whoisx](https://github.com/elyess/whoisx) umbrella package.

[Documentation](https://elyess.github.io/whoisx-client/)

## What it does

- Looks up domains (ASCII, Unicode IDNs, or full URLs), IPv4, IPv6, CIDR blocks, and 32-bit ASNs.
- Tries RDAP over HTTPS first and falls back to WHOIS over TCP port 43 when RDAP returns 404, times out, or has no endpoint.
- Ships compiled TLD (1,479 entries: 1,402 WHOIS, 1,205 RDAP) and IANA RIR tables inside the bundle so there are no runtime file reads, with optional live IANA RDAP bootstrap fallback.
- Follows thin-registry WHOIS referrals with cycle detection, hop limits, and fallback to the registry record if the registrar server is down.
- Applies server-specific WHOIS flags automatically (`.de`, `.dk`, `.jp`, `.name`, Verisign, ARIN).
- Decodes every response buffer to normalized UTF-8 using BOM, HTTP `Content-Type`, `chardet`, TLD encoding hints, and `iconv-lite`.
- Supports separate connect/idle timeouts, `AbortSignal`, payload size caps, retries with jitter, and HTTP `429 Retry-After`.

## Requirements

- Node.js `>= 18.17.0`
- ESM only (`"type": "module"`)

## Install

```bash
npm install whoisx-client
```

Want both the client and parser together with a combined `whois()` helper? Install the umbrella package instead:

```bash
npm install whoisx
```

## Usage

```ts
import { lookup, lookupDomain, lookupIp, lookupAsn, lookupMany } from 'whoisx-client';

// Auto-detect domain, IP, CIDR, or ASN
const res = await lookup('example.com');
console.log(res.protocol); // 'rdap' | 'whois'
console.log(res.source);   // RDAP URL or WHOIS host that answered
console.log(res.raw);      // UTF-8 text
console.log(res.rdap);     // parsed RDAP JSON when protocol === 'rdap'

// Typed helpers (throw invalid_query if input doesn't match)
const idn = await lookupDomain('bücher.de');
const ip = await lookupIp('8.8.8.8');
const cidr = await lookupIp('2001:db8::/32');
const asn = await lookupAsn('AS13335');

// Concurrent batch lookups (returns settled items, never aborts the batch on one error)
const batch = await lookupMany(['example.com', '8.8.8.8', 'AS13335'], {
  concurrency: 3,
  timeoutMs: 8000,
});
```

## Using with `whoisx-parser`

This package only deals with fetching and decoding registration data. It returns raw UTF-8 text (`res.raw`) and, for RDAP responses, the parsed JSON (`res.rdap`).

If you want structured fields (registrar, dates, contacts, nameservers, status) across registries, pass the output to [whoisx-parser](https://github.com/elyess/whoisx-parser).

## Options

```ts
interface LookupOptions {
  timeoutMs?: number;                    // overall deadline in ms (default: 10000)
  transport?: 'auto' | 'rdap' | 'whois'; // default: 'auto'
  preferRdap?: boolean;                  // in 'auto' mode, try RDAP first (default: true)
  follow?: number;                       // max WHOIS referral hops; 0 disables (default: 3)
  retries?: number;                      // retries per transport (default: 2)
  maxResponseSize?: number;              // max payload bytes (default: 2 MiB)
  offline?: boolean;                     // skip live IANA RDAP bootstrap fetches (default: false)
  signal?: AbortSignal;
  whois?: WhoisLookupOptions;            // host, port, connectTimeoutMs, responseTimeoutMs, queryTemplate, queryTerminator, bindAddress
  rdap?: RdapLookupOptions;              // url, baseUrl, timeoutMs, headers, fetch
}
```

## Errors

Thrown errors are instances of `WhoisError` with a typed `code`:

```ts
import { lookup, isWhoisError } from 'whoisx-client';

try {
  await lookup('example.com', { transport: 'rdap', timeoutMs: 5000 });
} catch (err) {
  if (isWhoisError(err)) {
    console.error(err.code, err.message, err.server);
  }
}
```

Codes: `invalid_query`, `timeout`, `connect_timeout`, `response_timeout`, `aborted`, `referral_limit`, `transport_failure`, `rdap_unavailable`, `rdap_timeout`, `rdap_not_found`, `rate_limited`, `retry_exhausted`, `max_size_exceeded`.

## Docs

- [Getting Started](https://elyess.github.io/whoisx-client/guide/getting-started)
- [Options](https://elyess.github.io/whoisx-client/guide/options)
- [Error Handling](https://elyess.github.io/whoisx-client/guide/error-handling)
- [Examples](https://elyess.github.io/whoisx-client/guide/examples)
- [API Reference](https://elyess.github.io/whoisx-client/api/)
- [Internals & Protocols](https://elyess.github.io/whoisx-client/architecture/overview)
- [Data Sources & Licenses](https://elyess.github.io/whoisx-client/architecture/data-pipeline#data-sources-and-licenses)
- [Versions](https://elyess.github.io/whoisx-client/versions/)

## Data sources and licenses

The static TLD and RIR tables (`src/data/tlds.ts`, `src/data/rir.ts`) are built by [`scripts/update-tlds.ts`](./scripts/update-tlds.ts) from:

| Source | Provider | License / Terms |
| --- | --- | --- |
| [IANA Root Zone TLD List](https://data.iana.org/TLD/tlds-alpha-by-domain.txt) | IANA / ICANN | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| [IANA RDAP Bootstrap Registries](https://data.iana.org/rdap/) (`dns`, `ipv4`, `ipv6`, `asn`) | IANA / ICANN | Public Domain / RFC 9224 ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| [Weppos `whois` TLD list](https://github.com/weppos/whois) (`data/tld.json`) | Simone Carletti (`weppos`) | [MIT License](https://github.com/weppos/whois/blob/main/LICENSE.txt) |

Full attribution notices and runtime dependency licenses (`chardet`, `iconv-lite`, `ipaddr.js`, all MIT) are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Scripts

```bash
npm run tlds:update    # fetch latest IANA + Weppos data into src/data/
npm run typecheck      # tsc --noEmit
npm run lint           # eslint
npm run test           # vitest run
npm run test:coverage  # vitest with coverage thresholds
npm run build          # tsup ESM + .d.ts bundle
npm run docs:dev       # local VitePress server
npm run docs:build     # build GitHub Pages site
```

## License

[MIT](./LICENSE) © 2025-2026 Elyess Zouaghi
