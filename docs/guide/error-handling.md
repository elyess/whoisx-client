# Error Handling

All errors thrown by the client are normalized to `WhoisError`. Each error carries a `code` and whatever context is available (`server`, `attempt`, `attempts`, `phase`, `statusCode`, `retryAfterMs`, `cause`).

## Catching errors

```ts
import { lookup, isWhoisError } from '@elyessz/whoisx-client';

try {
  const res = await lookup('example.com', { timeoutMs: 5000 });
  console.log(res.raw);
} catch (err) {
  if (isWhoisError(err)) {
    console.error(`[${err.code}] ${err.message}`, {
      server: err.server,
      statusCode: err.statusCode,
      phase: err.phase,
    });
  } else {
    throw err;
  }
}
```

## Error codes

| Code | Retried? | When it happens |
| --- | --- | --- |
| `invalid_query` | No | Empty input, invalid CIDR/domain, or wrong kind passed to `lookupDomain`, `lookupIp`, or `lookupAsn`. |
| `connect_timeout` | Yes | TCP handshake exceeded `connectTimeoutMs` (`phase === 'connect'`). |
| `response_timeout` | Yes | Socket went idle longer than `responseTimeoutMs` (`phase === 'response'`). |
| `rdap_timeout` | Yes | An RDAP HTTP request hit its per-attempt timeout. |
| `timeout` | Yes | Overall `timeoutMs` deadline expired. |
| `aborted` | No | Caller's `AbortSignal` fired. |
| `rdap_not_found` | No | RDAP returned HTTP 404 (triggers WHOIS fallback in `'auto'` mode). |
| `rdap_unavailable` | No | No RDAP endpoint was found or `fetch` is missing. |
| `rate_limited` | Yes | RDAP returned HTTP 429. `retryAfterMs` holds the parsed `Retry-After` delay (capped at 60s). |
| `referral_limit` | No | WHOIS referral chain exceeded `options.follow`. |
| `max_size_exceeded` | No | Response went over `maxResponseSize` / `maxBytes`. |
| `transport_failure` | Depends | Transient network errors (`ECONNRESET`, `ENOTFOUND`, HTTP 5xx) are retried; HTTP 4xx (400/403) are not. |
| `retry_exhausted` | No | Returned by `createRetryExhaustedError`. |

## Reading hop history

In `'auto'` mode, a lookup can fail on RDAP and still succeed via WHOIS. Check `res.meta.hops` to see everything that was tried:

```ts
const res = await lookup('example.com');

for (const hop of res.meta.hops) {
  console.log(
    `${hop.protocol.toUpperCase()} ${hop.server} -> ${hop.status} (${hop.durationMs}ms)`,
    hop.errorCode ?? '',
  );
}
```

## Logging

`WhoisError` has a `.toJSON()` method so it serializes cleanly into structured loggers:

```ts
catch (err) {
  if (isWhoisError(err)) {
    logger.warn({ err: err.toJSON() }, 'lookup failed');
  }
}
```
