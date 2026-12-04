# Encoding & IDN

## UTF-8 decoding (`decodeToUtf8`)

Older WHOIS servers still send ISO-8859-1, Windows-1251, Shift_JIS, GB18030, or KOI8-R without declaring a charset, and some RDAP servers send the wrong `charset` in `Content-Type`.

`decodeToUtf8()` converts any raw `Buffer` into UTF-8 and never throws:

1. **Empty buffer**: returns `''` (`source: 'empty'`).
2. **BOM**: strips UTF-8 (`EF BB BF`), UTF-16LE (`FF FE`), or UTF-16BE (`FE FF`) BOM and decodes directly (`source: 'bom'`).
3. **ASCII fast path**: pure 7-bit bytes skip `chardet` and `iconv-lite` (`source: 'utf8-fast'`).
4. **HTTP header check**: if `httpContentType` has a charset, decodes with it and compares its error score (replacement chars, mojibake, invalid controls) against `chardet` (confidence normalized from `0..100` to `0..1`). If `chardet` is at least 80% confident and scores cleaner, or if the bytes are clean UTF-8 without mojibake, the bad header is overridden.
5. **Clean UTF-8 fast path**: buffers that decode cleanly as UTF-8 return as-is.
6. **Candidate scoring**: tries `charsetHint`, `chardet`, regional TLD hints (`jp` -> `shift_jis`/`euc-jp`, `ru`/`xn--p1ai` -> `windows-1251`/`koi8-r`, `cn` -> `gb18030`, `de`/`fr`/`se` -> `windows-1252`/`iso-8859-1`, etc.), and global fallbacks, picking the lowest-penalty decode.
7. **Latin-1 fallback**: if all decoders fail, falls back to `latin1` so binary junk still returns safely.

### Profiles

- `'whois'` (default): converts CRLF/CR to LF, strips BOM, NUL, and invalid control bytes, runs Unicode NFC, trims trailing spaces on each line, and collapses 4+ blank lines.
- `'rdap'`: strips BOM and NUL bytes only, leaving JSON whitespace alone.

## IDN conversion (`idn.ts`)

`toAsciiDomain()` and `toUnicodeDomain()` use Node's built-in `domainToASCII` and `domainToUnicode` from `node:url` (WHATWG UTS #46). That avoids the deprecated `node:punycode` module (`DEP0040`) and removes any punycode dependency.

- Splits on `.` and converts per label so leading/trailing dots (`.bücher.de.`) and empty labels (`a..b`) stay intact.
- Leaves IPv4 (`127.0.0.1`) and IPv6 (`[::1]`, `2001:db8::1`) literals untouched.
- Handles uppercase punycode (`XN--BCHER-KVA.DE` -> `bücher.de`), Cyrillic, Japanese, Arabic, accented Latin, and emoji labels (`🍕.example` <-> `xn--vi8h.example`).
