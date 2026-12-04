# WHOIS & RDAP Protocols

## RDAP over HTTP (RFC 7480-7485, RFC 9082-9083)

RDAP runs over HTTPS and returns structured JSON, so `lookup()` tries it first by default.

### Paths and headers

- Sends `Accept: application/rdap+json, application/json;q=0.9` and follows redirects.
- Formats paths per RFC 9082:
  - Domain: `domain/<ace-domain>`
  - IP: `ip/<encoded-ip>` (IPv6 colons are URL-encoded)
  - CIDR: `ip/<encoded-ip>/<prefix>`
  - ASN: `autnum/<number>`

### Status handling

| Status / event | What happens | Retried? |
| --- | --- | --- |
| `200 OK` | Streams body up to `maxBytes` (default 5 MiB), decodes Buffer to UTF-8, parses JSON. | - |
| `404 Not Found` | Throws `rdap_not_found` (falls back to WHOIS in `'auto'` mode). | No |
| `429 Too Many Requests` | Parses `Retry-After` (seconds or HTTP-date, capped at 60s), throws `rate_limited`. | Yes |
| `500-599` | Throws `transport_failure` with `statusCode`. | Yes |
| Other `4xx` | Throws `transport_failure` with `statusCode`. | No |
| Per-attempt timeout | Aborts attempt, throws `rdap_timeout`. | Yes |
| Caller `AbortSignal` | Aborts immediately, throws `aborted`. | No |

`formatRdapAsText()` converts the RDAP JSON object into sorted WHOIS-style text for `result.raw` while keeping the original JSON on `result.rdap`.

## WHOIS over TCP (RFC 3912)

### Two-phase timeouts

`whoisTcp()` separates connection setup from reading data:

1. `connectTimeoutMs` (default `5000` ms) bounds the TCP handshake (`connect_timeout`).
2. `responseTimeoutMs` (default `10000` ms) is an idle timer that resets on every `'data'` chunk (`response_timeout`). Slow responses that keep sending bytes finish cleanly; stalled sockets fail fast.

All timers and `AbortSignal` listeners are removed in a single `cleanup()` path on close, error, timeout, or abort.

### Registry query flags

Some registries reject bare queries or return useless multi-match output unless you send their flags. `toWhoisQuery()` handles these by hostname:

- `whois.denic.de` (`.de`): `-T dn,ace <domain>`
- `whois.punktum.dk` / `whois.dk-hostmaster.dk` (`.dk`): `--show-handles <domain>`
- `whois.jprs.jp` (`.jp`): `<domain>/e` (English output)
- `whois.verisign-grs.com`, `ccwhois.verisign-grs.com`, `whois.nic.jobs`: `domain <domain>`
- `whois.nic.name`: `domain=<domain>`
- `whois.arin.net`: `n + <ip>` for IP/CIDR, `a + <asn>` for ASNs

### Referral following

`parseReferral()` scans the first 16 KB of a response in strict priority order:

1. `Registrar WHOIS Server:`
2. `Registry WHOIS Server:`
3. `Whois Server:`
4. `ReferralServer:`
5. `refer:`
6. `whois:`
7. `Referral URL:` (`followable: false` because it is HTTP/HTTPS)

During `lookup()`:

- Visited `host:port` pairs are tracked so cycles (`A -> B -> A`) stop without losing data.
- Exceeding `options.follow` (default `3`) throws `referral_limit`. Setting `follow: 0` stops after the first server without throwing.
- If a registrar server times out or refuses connections after the registry already answered, `lookup()` returns the registry response and records the failed registrar hop in `meta.hops`.
