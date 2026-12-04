# Transports & Formatters API

Both transports return raw `Buffer` payloads alongside metadata and leave text decoding to `decodeToUtf8()`.

## WHOIS TCP (`whoisTcp`)

```ts
function whoisTcp(options: WhoisTcpOptions): Promise<WhoisTcpResult>
```

Connects to `options.host` (default port `43`), sends `options.query + queryTerminator` (`\r\n`), reads chunks into a `Buffer`, and checks for a referral line.

- `connectTimeoutMs` (default `5000`) throws `connect_timeout`.
- `responseTimeoutMs` (default `10000`) resets on every `'data'` chunk and throws `response_timeout` if the socket stalls.
- Going over `maxBytes` (default 2 MiB) throws `max_size_exceeded`, or resolves with `truncated: true` if `truncateOnMaxBytes: true`.
- Retries transient TCP errors (`ECONNRESET`, `ETIMEDOUT`, timeouts) up to `retries` times (default `2`) with full jitter. Never retries `aborted` or `max_size_exceeded`.

```ts
import { whoisTcp } from '@elyessz/whoisx-client';

const res = await whoisTcp({
  host: 'whois.verisign-grs.com',
  query: 'domain example.com',
  connectTimeoutMs: 3000,
  responseTimeoutMs: 8000,
});
```

## Referral parsing (`parseReferral`)

```ts
function parseReferral(input: Buffer | string, currentHost?: string): Referral | null
```

Scans the first 16 KB of a WHOIS response and returns the first valid match in priority order:

1. `Registrar WHOIS Server:` (`source: 'registrar'`)
2. `Registry WHOIS Server:` (`source: 'registry'`)
3. `Whois Server:` (`source: 'other'`)
4. `ReferralServer:` (`source: 'other'`)
5. `refer:` (`source: 'other'`)
6. `whois:` (`source: 'other'`)
7. `Referral URL:` (`source: 'notice'`)

Responses from `whois.iana.org` (or containing `% IANA WHOIS server`) get `source: 'iana'`. Placeholders (`none`, `n/a`, `not applicable`, `-`) and self-referrals matching `currentHost` are ignored. `followable` is `true` only for bare hostnames or `whois://` links (not `http://`, `https://`, or `rwhois://`).

## RDAP HTTP (`rdapHttp`)

### `resolveRdapUrl(queryOrNormalized, options?)`

```ts
function resolveRdapUrl(
  queryOrNormalized: string | NormalizedQuery,
  options?: { readonly url?: string; readonly baseUrl?: string },
): string
```

Builds the RDAP URL from `options.url`, `options.baseUrl`, the static registry, or `https://rdap.org/`.

### `rdapHttp(queryOrNormalized, options?)`

```ts
function rdapHttp(
  queryOrNormalized: string | NormalizedQuery,
  options?: RdapHttpOptions,
): Promise<RdapHttpResult>
```

Sends a `GET` request with `Accept: application/rdap+json, application/json;q=0.9`, enforces `maxBytes` (default 5 MiB) while streaming the response, and handles status codes:

- `200`: returns `{ buffer, status, url, headers, charsetFromHeader, elapsedMs, attempts }`.
- `404`: throws non-retryable `WhoisError('rdap_not_found')`.
- `429`: retries after `Retry-After` (seconds or HTTP-date, capped at 60s).
- `5xx`: retries with full-jitter backoff.
- Other `4xx`: throws non-retryable `WhoisError('transport_failure')`.

### `parseRetryAfterMs(headerValue, nowMs?)`

```ts
function parseRetryAfterMs(headerValue: string | undefined, nowMs?: number): number | undefined
```

Parses an HTTP `Retry-After` header into milliseconds, capped at `60000`.

## RDAP decoding & formatting

### `parseRdapJson(buffer, options?)`

```ts
function parseRdapJson(
  buffer: Buffer,
  options?: { readonly httpContentType?: string; readonly server?: string },
): ParsedRdapPayload
```

Decodes the raw `Buffer` to UTF-8 via `decodeToUtf8(..., { profile: 'rdap' })` before calling `JSON.parse()`. If parsing fails and an HTTP charset header was provided, retries decoding without trusting the header.

### `formatRdapAsText(rdap, serverUrl?)`

```ts
function formatRdapAsText(rdap: RdapResponse, serverUrl?: string): string
```

Renders domain, IP network, and ASN RDAP JSON objects as sorted WHOIS-style text (including registrar name and IANA ID from vCard/publicIds, sorted status and nameservers, DNSSEC, CIDR ranges, and server URL).
