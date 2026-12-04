# Lookups API

These functions wire together query normalization, server lookup, RDAP-first execution, WHOIS fallback, referral following, retries, and UTF-8 decoding.

## `lookup(query, options?)`

```ts
function lookup(query: string, options?: LookupOptions): Promise<LookupResult>
```

Auto-detects whether `query` is a domain, IPv4, IPv6, CIDR block, or ASN and runs the lookup. Throws `WhoisError` on invalid input or transport failure.

```ts
import { lookup } from '@elyessz/whoisx-client';

const res = await lookup('example.com', { timeoutMs: 8000 });
```

## `lookupDomain(domain, options?)`

```ts
function lookupDomain(domain: string, options?: LookupOptions): Promise<LookupResult>
```

Looks up a domain name (ASCII, Unicode IDN, trailing dot, or URL). Throws `WhoisError('invalid_query')` if the input is an IP, CIDR, or ASN.

```ts
import { lookupDomain } from '@elyessz/whoisx-client';

const res = await lookupDomain('bücher.de');
```

## `lookupIp(ip, options?)`

```ts
function lookupIp(ip: string, options?: LookupOptions): Promise<LookupResult>
```

Looks up an IPv4 address, IPv6 address, CIDR block, or ASN against the matching RIR (ARIN, RIPE NCC, APNIC, LACNIC, or AFRINIC). Throws `WhoisError('invalid_query')` for domain names.

```ts
import { lookupIp } from '@elyessz/whoisx-client';

const res = await lookupIp('2001:db8::/32');
```

## `lookupAsn(asn, options?)`

```ts
function lookupAsn(asn: string | number, options?: LookupOptions): Promise<LookupResult>
```

Looks up a 16-bit or 32-bit ASN. Accepts `'AS13335'`, `'as13335'`, `'13335'`, or `13335`. Throws `WhoisError('invalid_query')` for non-ASN inputs.

```ts
import { lookupAsn } from '@elyessz/whoisx-client';

const res = await lookupAsn(13335);
```

## `lookupMany(queries, options?)`

```ts
function lookupMany(
  queries: readonly string[],
  options?: BatchLookupOptions,
): Promise<BatchSettledResult[]>
```

Runs lookups through a concurrency-limited worker pool (`options.concurrency`, default `3`). Returns `{ query, ok: true, result }` or `{ query, ok: false, error }` in the same order as `queries` without rejecting on single failures.

```ts
import { lookupMany } from '@elyessz/whoisx-client';

const settled = await lookupMany(['example.com', '8.8.8.8', 'AS13335'], {
  concurrency: 3,
});
```

## `lookupDomains(domains, options?)`

```ts
function lookupDomains(
  domains: readonly string[],
  options?: BatchLookupOptions,
): Promise<LookupResult[]>
```

Same worker pool as `lookupMany()`, but unwraps results into `LookupResult[]` and throws the first `WhoisError` if any domain fails.

## `LookupResult`

```ts
interface LookupResult {
  readonly query: string;              // original input
  readonly normalizedQuery: string;    // punycode domain, compressed IP/CIDR, or numeric ASN
  readonly kind: QueryKind;            // 'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn'
  readonly protocol: 'rdap' | 'whois'; // protocol that answered
  readonly tld?: string;               // matched TLD (domains only)
  readonly raw: string;                // UTF-8 normalized response text
  readonly rdap?: RdapResponse;        // parsed RDAP JSON when protocol === 'rdap'
  readonly encoding: 'utf-8';
  readonly source: string;             // final RDAP URL or WHOIS hostname
  readonly meta: LookupMeta;           // durationMs, serverChain, hops, encodingMeta, truncated
}
```
