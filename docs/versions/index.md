# Versions & Changelog

`@elyessz/whoisx-client` uses [Semantic Versioning](https://semver.org/).

## Support matrix

| Version | Node.js | Format | TypeScript | Status |
| --- | --- | --- | --- | --- |
| `0.1.x` | `>= 18.17.0` | Pure ESM | `>= 5.0` | Active |

## v0.1.0

Initial release.

- High-level API: `lookup()`, `lookupDomain()`, `lookupIp()`, `lookupAsn()`, `lookupMany()`, and `lookupDomains()`.
- RDAP-first lookups over HTTP with streaming size limits, `429 Retry-After` handling (capped at 60s), and automatic fallback to WHOIS TCP.
- WHOIS TCP transport with separate connect/idle timeouts, 7-pattern referral extraction, referral following with cycle/depth guards, and server query rules for `.de`, `.dk`, `.jp`, `.name`, Verisign, and ARIN.
- Compiled TLD and RIR tables (`scripts/update-tlds.ts`) covering 1,479 TLDs and IANA IPv4/IPv6/ASN RIR ranges, bundled directly with no runtime file reads.
- Unified UTF-8 decoding (`decodeToUtf8`) and WHATWG UTS #46 IDN helpers via `node:url`.
- MIT license with upstream data attributions in `THIRD_PARTY_NOTICES.md`.

Companion parser: [whoisx-parser](https://github.com/elyess/whoisx-parser).
