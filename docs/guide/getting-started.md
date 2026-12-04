# Getting Started

`@elyessz/whoisx-client` is a TypeScript WHOIS and RDAP client for Node.js. It takes a domain, IP, CIDR, or ASN, figures out which server to talk to, tries RDAP first, falls back to WHOIS TCP if needed, follows referrals, and hands back UTF-8 text (plus parsed RDAP JSON when RDAP answers).

## Requirements

- Node.js `>= 18.17.0`
- Pure ESM (`"type": "module"`)
- TypeScript `>= 5.0` if you use TypeScript

::: warning Node.js only
WHOIS uses raw TCP sockets on port 43 (`node:net`), so this won't run in a browser. If your network blocks outbound port 43, pass `transport: 'rdap'` to stick to HTTPS.
:::

## Install

::: code-group

```bash [npm]
npm install @elyessz/whoisx-client
```

```bash [pnpm]
pnpm add @elyessz/whoisx-client
```

```bash [yarn]
yarn add @elyessz/whoisx-client
```

:::

## Basic usage

### Auto-detected lookup

`lookup()` inspects the input and routes domains, URLs, IDNs, IPv4/IPv6 addresses, CIDRs, and ASNs automatically:

```ts
import { lookup } from '@elyessz/whoisx-client';

const res = await lookup('EXAMPLE.COM.');

console.log(res.kind);            // 'domain'
console.log(res.normalizedQuery); // 'example.com'
console.log(res.tld);             // 'com'
console.log(res.protocol);        // 'rdap' | 'whois'
console.log(res.source);          // e.g. 'https://rdap.verisign.com/com/v1/domain/example.com'
console.log(res.encoding);        // 'utf-8'
console.log(res.raw);             // normalized UTF-8 text
console.log(res.rdap);            // parsed RDAP JSON when protocol === 'rdap'
```

### Typed helpers

If you want input validation up front, use `lookupDomain`, `lookupIp`, or `lookupAsn`. Passing the wrong kind throws `WhoisError` with code `invalid_query`:

```ts
import { lookupDomain, lookupIp, lookupAsn } from '@elyessz/whoisx-client';

const de = await lookupDomain('bücher.de');
const fromUrl = await lookupDomain('https://www.example.org/docs');

const v4 = await lookupIp('8.8.8.8');
const v6 = await lookupIp('2001:db8::1');
const cidr = await lookupIp('192.0.2.0/24');

const asn = await lookupAsn('AS13335');
const asnNum = await lookupAsn(13335);
```

### Batch lookups

`lookupMany()` runs queries through a concurrency-limited worker pool and returns a settled entry per input, so one dead server won't blow up the rest of the list:

```ts
import { lookupMany } from '@elyessz/whoisx-client';

const results = await lookupMany(['example.com', '8.8.8.8', 'AS13335'], {
  concurrency: 3,
  timeoutMs: 8000,
});

for (const item of results) {
  if (item.ok) {
    console.log(item.query, '->', item.result.protocol, item.result.source);
  } else {
    console.error(item.query, 'failed:', item.error.code, item.error.message);
  }
}
```
