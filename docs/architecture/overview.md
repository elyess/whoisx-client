# Architecture Overview

The package is split into small, focused modules with no circular imports:

```text
src/
├── index.ts                 # public exports
├── types.ts                 # shared interfaces and union types
├── errors.ts                # WhoisError class, factories, error mapping
├── lookup.ts                # RDAP-first lookup flow, WHOIS fallback, referrals, batching
├── data/
│   ├── tlds.ts              # generated TLD table (1,479 TLDs: WHOIS + RDAP)
│   ├── rir.ts               # generated IANA IPv4/IPv6/ASN RIR ranges
│   └── registry-rules.ts    # server-specific WHOIS flags and TLD encoding hints
├── query/
│   ├── idn.ts               # UTS #46 IDN conversion via node:url
│   ├── normalize.ts         # input classification, normalization, wire formatting
│   └── resolve.ts           # static lookup + cached live IANA RDAP bootstrap
├── transport/
│   ├── whois-tcp.ts         # RFC 3912 TCP client
│   ├── referral.ts          # WHOIS referral parser
│   ├── rdap-http.ts         # RFC 7480-7485 HTTP client with streaming size limit
│   └── rdap-format.ts       # decode-first RDAP JSON parser and text formatter
└── util/
    ├── encoding.ts          # Buffer -> UTF-8 decoder (BOM, headers, chardet, iconv-lite)
    ├── retry.ts             # exponential backoff, 4 jitter modes, Retry-After support
    └── timeout.ts           # AbortSignal composition and socket/async timeouts
```

## Design rules

- **Buffers at the transport layer**: `whoisTcp()` and `rdapHttp()` always return raw `Buffer` bytes. Decoding happens in one place (`decodeToUtf8()`).
- **Decode before JSON.parse**: `parseRdapJson()` decodes HTTP bytes to UTF-8 before parsing JSON so misdeclared `Content-Type` charsets can be recovered.
- **No runtime file reads**: TLD and RIR data live in compiled `.ts` modules bundled directly into `dist/index.js`.
- **Transport only**: Parsing raw WHOIS text into structured fields lives in [whoisx-parser](https://github.com/elyess/whoisx-parser), not here.

## Request flow

```text
input ("EXAMPLE.COM.", "bücher.de", "8.8.8.8", "AS13335")
  │
  ▼
normalizeQuery()       -> kind + canonical ACE/IP/CIDR/ASN + matched TLD
  │
  ▼
resolveServersAsync()  -> bundled TLD/RIR tables (+ live IANA bootstrap if needed)
  │
  ├──► RDAP: rdapHttp() -> parseRdapJson() -> formatRdapAsText()
  │      │ (on 404, 5xx, timeout, or no RDAP server in 'auto' mode)
  │      ▼
  └──► WHOIS: whoisTcp() -> parseReferral() -> follow up to `follow` hops
         │
         ▼
       decodeToUtf8()  -> LookupResult { raw, rdap?, source, meta.hops }
```
