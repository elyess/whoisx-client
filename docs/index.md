---
layout: home

hero:
  name: '@elyessz/whoisx-client'
  text: 'WHOIS & RDAP client for Node.js'
  tagline: Pure ESM TypeScript client with RDAP-first lookups, WHOIS TCP fallback, referral following, IDN support, and UTF-8 decoding.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: API Reference
      link: /api/
    - theme: alt
      text: whoisx-parser ↗
      link: https://github.com/elyess/whoisx-parser

features:
  - title: RDAP first, WHOIS fallback
    details: Queries RDAP over HTTPS first and falls back to WHOIS over TCP port 43 when RDAP returns 404, times out, or is missing for a TLD.
  - title: Domains, IPs, CIDRs, and ASNs
    details: Accepts ASCII domains, Unicode IDNs, URLs, IPv4, IPv6, CIDR blocks, and 32-bit ASNs through one lookup function.
  - title: Bundled IANA TLD & RIR tables
    details: Compiles 1,479 TLDs and IANA IPv4/IPv6/ASN RIR ranges into the JS bundle so there are no runtime file reads.
  - title: Referrals & registry syntax
    details: Follows thin-registry referrals with cycle/depth guards and sends the right flags for .de, .dk, .jp, .name, Verisign, and ARIN.
  - title: UTF-8 decoding
    details: Decodes raw response buffers via BOM, Content-Type headers, chardet, TLD hints, and iconv-lite without throwing on broken encodings.
  - title: Works with whoisx-parser
    details: Transport stays separate from parsing. Pass raw UTF-8 WHOIS text or RDAP JSON straight into whoisx-parser.
---

## Install

```bash
npm install @elyessz/whoisx-client
```

```ts
import { lookup, lookupDomain, lookupIp, lookupAsn } from '@elyessz/whoisx-client';

const domain = await lookup('example.com');
const idn = await lookupDomain('bücher.de');
const ip = await lookupIp('8.8.8.8');
const asn = await lookupAsn('AS13335');

console.log(domain.protocol, domain.source);
console.log(domain.raw);
```

::: tip Need structured fields?
This package handles server discovery, transport, referrals, and UTF-8 decoding. For parsing raw WHOIS text or RDAP JSON into structured objects, use [whoisx-parser](https://github.com/elyess/whoisx-parser). See [WhoisX & whoisx-parser](/guide/ecosystem).
:::
