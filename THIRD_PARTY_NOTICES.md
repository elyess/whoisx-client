# Third-Party Notices & Data Sources

`@elyessz/whoisx-client` is released under the [MIT License](./LICENSE).

The generated tables in `src/data/tlds.ts` and `src/data/rir.ts` are compiled by [`scripts/update-tlds.ts`](./scripts/update-tlds.ts) from the sources below.

## Data Sources

### Weppos `whois` TLD List

- Source: <https://github.com/weppos/whois> (`data/tld.json`)
- Used for: WHOIS server hostnames and multi-level TLD entries
- License: MIT License
- Copyright: Copyright (c) 2009-2026 Simone Carletti (`weppos`)

```text
The MIT License (MIT)

Copyright (c) 2009-2026 Simone Carletti <weppos@weppos.net>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### IANA Root Zone TLD List

- Source: <https://data.iana.org/TLD/tlds-alpha-by-domain.txt>
- Provider: Internet Assigned Numbers Authority (IANA / ICANN)
- Used for: Active root-zone TLD list
- Terms: Public domain registry data published for public use ([IANA Terms of Use](https://www.iana.org/help/terms-of-use))

### IANA RDAP Bootstrap Registries (RFC 9224)

- Sources:
  - <https://data.iana.org/rdap/dns.json>
  - <https://data.iana.org/rdap/ipv4.json>
  - <https://data.iana.org/rdap/ipv6.json>
  - <https://data.iana.org/rdap/asn.json>
- Provider: Internet Assigned Numbers Authority (IANA / ICANN)
- Used for: TLD, IPv4, IPv6, and ASN RDAP endpoint mappings (compiled at build time and optionally fetched at runtime unless `offline: true`)
- Terms: Public operational registry data ([IANA RDAP Registries](https://www.iana.org/assignments/rdap-dns), [IANA Terms of Use](https://www.iana.org/help/terms-of-use))

## Runtime Dependencies

| Package | Repository | License |
| --- | --- | --- |
| `chardet` | <https://github.com/runk/node-chardet> | MIT |
| `iconv-lite` | <https://github.com/ashtuchkin/iconv-lite> | MIT |
| `ipaddr.js` | <https://github.com/whitequark/ipaddr.js> | MIT |
