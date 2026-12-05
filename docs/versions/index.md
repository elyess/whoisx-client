# Versions & Changelog

`whoisx-client` uses [Semantic Versioning](https://semver.org/).

## Support matrix

| Version | Node.js | Format | TypeScript | Status |
| --- | --- | --- | --- | --- |
| `0.2.x` | `>= 18.17.0` | Pure ESM | `>= 5.0` | Active |
| `0.1.x` | `>= 18.17.0` | Pure ESM | `>= 5.0` | Superseded |

## v0.2.2

Security hardening, encoding and normalization fixes, and live integration tests.

- Validate resolved DNS IPs on WHOIS referral hops (`blockPrivateIps`) to block DNS-based SSRF to non-unicast addresses.
- Count C1 control characters (`0x80..0x9F`) in `decodeToUtf8()` so non-Latin UTF-8 bodies misdeclared as `iso-8859-1` recover cleanly.
- Classify scheme-less IP+port and IP+path inputs (`8.8.8.8:443`, `8.8.8.8/path`, `[2001:db8::1]:8080/path`) as IPv4/IPv6.
- Treat broken `3xx` HTTP responses without a `Location` header as non-retryable.
- Add opt-in live network integration test suite (`npm run test:live`) covering real hostnames, ccTLDs, IDNs, IPs, CIDRs, and ASNs.

## v0.2.1

Follow-up fixes from post-release review.

- Add a 10s timeout to shared in-flight IANA bootstrap fetches so stalled connections cannot wedge future lookups.
- Strip `Authorization`, `Proxy-Authorization`, and `Cookie` headers on cross-origin RDAP redirects.
- Allow RDAP and WHOIS retries when explicit `rdap.timeoutMs` or `whois.responseTimeoutMs` is shorter than `timeoutMs`.
- Reject trailing-dot (`localhost.`, `*.internal.`) and `*.localhost` SSRF targets in `isSafeHttpUrl()` and `parseReferral()`.

## v0.2.0

Security hardening, fallback fixes, and cleanup.

- Reject control characters/newlines in `normalizeQuery()` and `whoisTcp()`, classify IP URLs as IP addresses, and preserve `www.` under known multi-level TLDs (`www.eu.org`).
- Harden SSRF protections: block IP literals, `localhost`, `.local`/`.internal` hosts, and non-43 ports in WHOIS referrals; fix IPv6 `[::1]` and non-unicast IP filtering in `isSafeHttpUrl`; validate RDAP HTTP redirects manually (max 5 hops).
- Fix `'auto'` transport fallback when RDAP times out under default `timeoutMs` or when `preferRdap: false` and WHOIS fails; enforce strict kind checks in `lookupIp()` and `lookupDomains()`, and guard `NaN` concurrency in `lookupMany()`.
- Deduplicate concurrent cold IANA bootstrap fetches and skip `chardet` on clean UTF-8 responses.
- Treat all HTTP 4xx errors except 408/425/429 as non-retryable.
- Breaking cleanup: removed unused `createRetryExhaustedError`, `'retry_exhausted'`, `withTimeout`, `raceAbortSignals`, `applySocketTimeout`, and unread `DecodeOptions.serverHint`.

## v0.1.0

Initial release.

- High-level API: `lookup()`, `lookupDomain()`, `lookupIp()`, `lookupAsn()`, `lookupMany()`, and `lookupDomains()`.
- RDAP-first lookups over HTTP with streaming size limits, `429 Retry-After` handling (capped at 60s), and automatic fallback to WHOIS TCP.
- WHOIS TCP transport with separate connect/idle timeouts, 7-pattern referral extraction, referral following with cycle/depth guards, and server query rules for `.de`, `.dk`, `.jp`, `.name`, Verisign, and ARIN.
- Compiled TLD and RIR tables (`scripts/update-tlds.ts`) covering 1,479 TLDs and IANA IPv4/IPv6/ASN RIR ranges, bundled directly with no runtime file reads.
- Unified UTF-8 decoding (`decodeToUtf8`) and WHATWG UTS #46 IDN helpers via `node:url`.
- MIT license with upstream data attributions in `THIRD_PARTY_NOTICES.md`.

Companion parser: [whoisx-parser](https://github.com/elyess/whoisx-parser).
