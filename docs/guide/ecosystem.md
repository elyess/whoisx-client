# WhoisX & `whoisx-parser`

WhoisX is split into two focused packages, plus an umbrella package if you want both together:

| Package | Repo | Role |
| --- | --- | --- |
| `whoisx` | [github.com/elyess/whoisx](https://github.com/elyess/whoisx) | Umbrella package re-exporting both packages (`whoisx`, `whoisx/client`, `whoisx/parser`) plus a combined `whois()` helper. |
| `whoisx-client` | [github.com/elyess/whoisx-client](https://github.com/elyess/whoisx-client) | Query normalization, IDN conversion, server discovery, RDAP/WHOIS transports, referrals, retries, and UTF-8 decoding. |
| `whoisx-parser` | [github.com/elyess/whoisx-parser](https://github.com/elyess/whoisx-parser) | Parses raw UTF-8 WHOIS text and RDAP JSON into uniform domain, IP, and ASN records. |

## Why two packages

- If you only need raw WHOIS text or RDAP JSON, you don't pull in registry regex parsers.
- `whoisx-parser` stays pure and offline-testable against saved WHOIS fixtures.
- `whoisx-client` gives the parser a clean contract: `res.raw` is always normalized UTF-8 (`res.encoding === 'utf-8'`), and `res.rdap` holds the parsed RDAP object when RDAP answered.

## Wiring them together

```ts
import { lookup, type LookupResult } from 'whoisx-client';
// Companion parser: https://github.com/elyess/whoisx-parser

async function fetchRecord(target: string): Promise<LookupResult> {
  const res = await lookup(target);

  // Feed res.raw (UTF-8 WHOIS text) or res.rdap (RDAP JSON),
  // along with res.kind, res.tld, and res.source into whoisx-parser.
  return res;
}
```

Fields on `LookupResult` meant for downstream parsing:

- `kind`: `'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn'`
- `protocol`: `'rdap' | 'whois'`
- `tld`: matched TLD (including compound TLDs like `eu.org` or `ac.za`)
- `source`: final WHOIS host or RDAP URL that answered
- `raw`: normalized UTF-8 string (LF line endings, BOM and NUL stripped, NFC)
- `rdap`: parsed RFC 9083 JSON object when `protocol === 'rdap'`
- `meta.serverChain`: ordered list of every server queried
