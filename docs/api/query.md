# Query, IDN & Resolution API

Building blocks for classifying inputs, converting IDNs, formatting server-specific wire queries, and resolving WHOIS/RDAP servers.

## Query classification & normalization

### `inferKind(input)`

```ts
function inferKind(input: string): QueryKind
```

Returns `'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn'`. Throws `WhoisError('invalid_query')` on empty input.

### `normalizeQuery(input)`

```ts
function normalizeQuery(input: string): NormalizedQuery
```

Normalizes domains, URLs, IPv4, IPv6 (with optional `[...]` brackets or `%zone`), CIDR blocks, and 32-bit ASNs:

- Strips URL schemes, credentials, ports, paths, query strings, fragments, and trailing dots.
- Strips leading `www.` only when 3+ labels exist so `www.com` stays `www.com`.
- Converts Unicode labels to ACE punycode and sets `unicode` if it differs from `value`.
- Compresses IPv6 addresses to RFC 5952 form via `ipaddr.js`.
- Matches the longest TLD present in `TLD_REGISTRY` (e.g. `eu.org`, `ac.za`, `com`).

### `extractTld(domainOrLabels)`

```ts
function extractTld(domainOrLabels: string | readonly string[]): string | undefined
```

Returns the longest matching TLD suffix in `TLD_REGISTRY`, or the final label if none matched.

### `toWhoisQuery(normalized, serverHost?, customTemplate?)`

```ts
function toWhoisQuery(
  normalized: NormalizedQuery,
  serverHost?: string,
  customTemplate?: string,
): string
```

Formats the wire query string and applies known server flags when `serverHost` is provided:

| Server | Kind | Wire query |
| --- | --- | --- |
| `whois.denic.de` | `domain` | `-T dn,ace <domain>` |
| `whois.punktum.dk`, `whois.dk-hostmaster.dk` | `domain` | `--show-handles <domain>` |
| `whois.jprs.jp` | `domain` | `<domain>/e` |
| `whois.verisign-grs.com`, `ccwhois.verisign-grs.com`, `whois.nic.jobs` | `domain` | `domain <domain>` |
| `whois.nic.name` | `domain` | `domain=<domain>` |
| `whois.arin.net` | `ipv4`, `ipv6`, `ip-cidr` | `n + <ip>` |
| `whois.arin.net` | `asn` | `a + <asn>` |

### `toRdapPath(normalized)`

```ts
function toRdapPath(normalized: NormalizedQuery): string
```

Builds the RFC 9082 path (`domain/<name>`, `ip/<encoded-ip>`, `ip/<encoded-ip>/<prefix>`, or `autnum/<number>`).

## IDN helpers

### `toAsciiDomain(input)` / `toUnicodeDomain(input)`

```ts
function toAsciiDomain(input: string): string
function toUnicodeDomain(input: string): string
```

Converts between Unicode and ACE punycode using `node:url` (UTS #46):

- Keeps leading/trailing dots and empty labels intact (`.bücher.de.` <-> `.xn--bcher-kva.de.`).
- Leaves IPv4 and IPv6 literals alone (`127.0.0.1`, `[::1]`).
- Handles uppercase punycode (`XN--BCHER-KVA.DE` -> `bücher.de`) and emoji labels.
- Never throws on invalid labels.

## Server resolution

### `resolveServers(normalized)`

```ts
function resolveServers(normalized: NormalizedQuery): ResolvedServers
```

Synchronous lookup against the bundled `TLD_REGISTRY` (1,479 TLDs) and IANA RIR tables (`IPV4_RIR_PREFIXES`, `IPV6_RIR_PREFIXES`, `ASN_RIR_RANGES`). Falls back to `whois.iana.org` and `https://rdap.org/`.

### `resolveServersAsync(normalized, options?)`

```ts
function resolveServersAsync(
  normalized: NormalizedQuery,
  options?: ResolveServersOptions,
): Promise<ResolvedServers>
```

Calls `resolveServers()` first. If static tables have no RDAP entry and `options.offline` isn't `true`, fetches the matching IANA RDAP bootstrap JSON (`dns`, `ipv4`, `ipv6`, or `asn`), drops unsafe local/loopback URLs, and caches the result in memory (default TTL: 1 hour).

### `clearBootstrapCache()`

```ts
function clearBootstrapCache(): void
```

Clears the in-memory IANA RDAP bootstrap cache.

### Registry helpers

```ts
function getTldInfo(tld: string): TldEntry | undefined
function isSupportedTld(tld: string): boolean
function getSupportedTlds(): readonly string[]

const TLD_DATA_GENERATED_AT: string
const RIR_SERVERS: Readonly<Record<RirId, RirInfo>>
```
