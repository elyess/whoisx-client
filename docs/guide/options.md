# Options

All lookup functions accept an optional `LookupOptions` object.

## `LookupOptions`

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `timeoutMs` | `number` | `10000` | Overall deadline in ms across RDAP, WHOIS fallback, and referral hops. |
| `transport` | `'auto' \| 'rdap' \| 'whois'` | `'auto'` | `'rdap'` never falls back to WHOIS; `'whois'` skips RDAP. |
| `preferRdap` | `boolean` | `true` | In `'auto'` mode, set `false` to skip RDAP and go straight to WHOIS. |
| `follow` | `number` | `3` | Max WHOIS referral hops. Set `0` to stop after the first server. |
| `retries` | `number` | `2` | Retries per transport on transient failures (`1 + retries` total tries). |
| `maxResponseSize` | `number` | `2097152` (2 MiB) | Max payload size in bytes before throwing `max_size_exceeded`. |
| `offline` | `boolean` | `false` | Use bundled TLD/RIR tables only and skip live IANA RDAP bootstrap fetches. |
| `signal` | `AbortSignal` | `undefined` | Cancels in-flight HTTP requests, TCP sockets, and retry sleeps. |
| `whois` | `WhoisLookupOptions` | `undefined` | Overrides for WHOIS TCP connections. |
| `rdap` | `RdapLookupOptions` | `undefined` | Overrides for RDAP HTTP requests. |

## Picking a transport

### Default (`transport: 'auto'`)

Tries RDAP first. If RDAP returns 404, 5xx, times out, or there is no RDAP server for that TLD, falls back to WHOIS TCP. Every attempt is logged in `result.meta.hops`.

```ts
import { lookup } from '@elyessz/whoisx-client';

const res = await lookup('example.com');
```

### RDAP only (`transport: 'rdap'`)

Good when port 43 is blocked or you only want RDAP JSON:

```ts
const res = await lookup('example.com', {
  transport: 'rdap',
  timeoutMs: 5000,
});
```

### WHOIS only (`transport: 'whois'`)

Skips RDAP and talks directly to WHOIS port 43:

```ts
const res = await lookup('example.com', {
  transport: 'whois',
  follow: 3,
  whois: {
    connectTimeoutMs: 3000,
    responseTimeoutMs: 8000,
  },
});
```

## Transport overrides

### `WhoisLookupOptions`

```ts
interface WhoisLookupOptions {
  host?: string;              // force initial WHOIS host
  port?: number;              // default: 43
  connectTimeoutMs?: number;  // default: min(timeoutMs, 5000)
  responseTimeoutMs?: number; // idle timeout, resets on each chunk
  queryTemplate?: string;     // custom format with %s placeholder
  queryTerminator?: string;   // default: '\r\n'
  bindAddress?: string;       // local IP to bind outgoing TCP socket
}
```

### `RdapLookupOptions`

```ts
interface RdapLookupOptions {
  url?: string;                              // full RDAP URL (skips baseUrl/path)
  baseUrl?: string;                          // RDAP base URL (path appended automatically)
  timeoutMs?: number;                        // per-attempt HTTP timeout
  headers?: Readonly<Record<string, string>>;
  fetch?: typeof globalThis.fetch;           // custom fetch for proxies or tests
}
```

## `BatchLookupOptions`

`lookupMany()` and `lookupDomains()` accept all `LookupOptions` plus:

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `concurrency` | `number` | `3` | Max lookups running at the same time. |
