# Examples

## IDN domains

Unicode domains are converted to ACE punycode on the wire while keeping the Unicode form on `NormalizedQuery`:

```ts
import { lookupDomain, normalizeQuery, toUnicodeDomain } from '@elyessz/whoisx-client';

const normalized = normalizeQuery('Bücher.de');
console.log(normalized.value);   // 'xn--bcher-kva.de'
console.log(normalized.unicode); // 'bücher.de'

const res = await lookupDomain('тест.рф');
console.log(res.encoding); // 'utf-8'
console.log(toUnicodeDomain(res.normalizedQuery)); // 'тест.рф'
```

## Thin-registry referrals

For thin registries like `.com` and `.net`, the client sends `domain <name>` to Verisign and follows `Registrar WHOIS Server:`:

```ts
import { lookupDomain } from '@elyessz/whoisx-client';

const res = await lookupDomain('example.com', {
  transport: 'whois',
  follow: 3,
});

console.log('Server chain:', res.meta.serverChain);
console.log('Final source:', res.source);
console.log('Detected encoding:', res.meta.detectedEncoding);
```

To stop at the registry response without following the registrar:

```ts
const registryOnly = await lookupDomain('example.com', {
  transport: 'whois',
  follow: 0,
});
```

## IPv4, IPv6, CIDR, and ASN

Bundled IANA RIR tables route directly to ARIN, RIPE NCC, APNIC, LACNIC, or AFRINIC:

```ts
import { lookupIp, lookupAsn } from '@elyessz/whoisx-client';

const googleDns = await lookupIp('8.8.8.8');
const cloudflareV6 = await lookupIp('2606:4700::1');
const ripeBlock = await lookupIp('193.0.6.0/24');
const cloudflareAsn = await lookupAsn('AS13335');

console.log(googleDns.raw);
```

## Cancelling with `AbortSignal`

```ts
import { lookup, isWhoisError } from '@elyessz/whoisx-client';

const controller = new AbortController();
setTimeout(() => controller.abort(), 3000);

try {
  await lookup('example.com', { signal: controller.signal });
} catch (err) {
  if (isWhoisError(err) && err.code === 'aborted') {
    console.log('Cancelled');
  }
}
```

## Offline server resolution

Skip live IANA RDAP bootstrap fetches and rely only on the compiled TLD and RIR tables:

```ts
import { lookup, resolveServers, normalizeQuery } from '@elyessz/whoisx-client';

// Pure local lookup, no network
const servers = resolveServers(normalizeQuery('example.eu.org'));
console.log(servers.whoisHost); // 'whois.eu.org'

// Lookup without bootstrap HTTP requests
const res = await lookup('example.com', { offline: true });
```

## Batch lookups

```ts
import { lookupMany } from '@elyessz/whoisx-client';

const targets = ['example.com', 'example.org', '8.8.8.8', '1.1.1.1', 'AS13335'];

const settled = await lookupMany(targets, {
  concurrency: 4,
  timeoutMs: 8000,
  retries: 1,
});

const ok = settled.filter((s) => s.ok);
const failed = settled.filter((s) => !s.ok);

console.log(`${ok.length} succeeded, ${failed.length} failed`);
```

## Using low-level transports directly

```ts
import { whoisTcp, decodeToUtf8, parseReferral } from '@elyessz/whoisx-client';

const tcp = await whoisTcp({
  host: 'whois.denic.de',
  query: '-T dn,ace example.de',
  connectTimeoutMs: 3000,
  responseTimeoutMs: 8000,
  maxBytes: 1024 * 1024,
});

const { text, meta } = decodeToUtf8(tcp.buffer, { tldHint: 'de', profile: 'whois' });
const referral = parseReferral(tcp.buffer, 'whois.denic.de');

console.log(meta.detected, referral);
console.log(text);
```
