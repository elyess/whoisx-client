# TLD/RIR Data Pipeline & Licenses

TLD and RIR routing tables are generated ahead of time by a single script: `scripts/update-tlds.ts`.

## Updating the tables

```bash
# Fetch latest IANA and Weppos files (uses ETag / If-Modified-Since cache in .cache/tlds/)
npm run tlds:update

# Rebuild from .cache/tlds/ without network access
npm run tlds:update:offline
```

Outputs:

- `src/data/tlds.ts`: 1,479 TLDs (1,402 WHOIS hosts, 1,205 RDAP endpoints), including multi-level TLDs like `eu.org` and `ac.za`.
- `src/data/rir.ts`: 221 IPv4 prefixes, 34 IPv6 prefixes, and 159 ASN ranges mapped to `arin`, `ripe`, `apnic`, `lacnic`, or `afrinic`.

## Merge priority & validation

1. `data/overrides.json` (manual overrides win so broken or missing servers can be fixed immediately).
2. IANA RDAP Bootstrap (`dns.json`, `ipv4.json`, `ipv6.json`, `asn.json`), preferring `https://` URLs before `http://`.
3. Weppos `data/tld.json` for WHOIS hostnames (single-label TLDs are filtered against the IANA root zone list; valid multi-level TLDs with dedicated WHOIS hosts are kept).

Every TLD label, WHOIS hostname, and RDAP URL is validated before writing (rejecting placeholders like `none`, `n/a`, `-`, IP literals as WHOIS hostnames, and non-HTTP(S) RDAP schemes).

## Data Sources and Licenses

All upstream sources pulled by `scripts/update-tlds.ts` and all runtime dependencies are listed below and shipped in [`THIRD_PARTY_NOTICES.md`](https://github.com/elyess/whoisx-client/blob/main/THIRD_PARTY_NOTICES.md) inside the npm package.

### Upstream data sources

| Source | URL / Repo | Provider | License / Terms |
| --- | --- | --- | --- |
| IANA Root Zone TLD List | `https://data.iana.org/TLD/tlds-alpha-by-domain.txt` | IANA / ICANN | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| IANA RDAP Bootstrap (DNS) | `https://data.iana.org/rdap/dns.json` | IANA / ICANN (RFC 9224) | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| IANA RDAP Bootstrap (IPv4) | `https://data.iana.org/rdap/ipv4.json` | IANA / ICANN (RFC 9224) | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| IANA RDAP Bootstrap (IPv6) | `https://data.iana.org/rdap/ipv6.json` | IANA / ICANN (RFC 9224) | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| IANA RDAP Bootstrap (ASN) | `https://data.iana.org/rdap/asn.json` | IANA / ICANN (RFC 9224) | Public Domain ([IANA Terms of Use](https://www.iana.org/help/terms-of-use)) |
| Weppos `whois` TLD List | `https://github.com/weppos/whois` (`data/tld.json`) | Simone Carletti (`weppos`) | [MIT License](https://github.com/weppos/whois/blob/main/LICENSE.txt) - Copyright (c) 2009-2026 Simone Carletti |

### Runtime dependencies

| Package | Repo | License | Used for |
| --- | --- | --- | --- |
| [`chardet`](https://github.com/runk/node-chardet) | `runk/node-chardet` | MIT | Statistical charset detection |
| [`iconv-lite`](https://github.com/ashtuchkin/iconv-lite) | `ashtuchkin/iconv-lite` | MIT | Encoding conversion to UTF-8 |
| [`ipaddr.js`](https://github.com/whitequark/ipaddr.js) | `whitequark/ipaddr.js` | MIT | IPv4/IPv6/CIDR parsing and prefix matching |

### License

`@elyessz/whoisx-client` is licensed under the [MIT License](https://github.com/elyess/whoisx-client/blob/main/LICENSE).
