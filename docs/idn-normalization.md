# IDN Normalization Guide

## Overview

The whoisx-client provides centralized Internationalized Domain Name (IDN) normalization through the `src/util/idn.ts` utility. This guide explains why we centralized IDN logic, how to use the utility functions correctly, and the edge cases they handle.

## Why Centralize IDN Logic?

Previously, the codebase had scattered direct usage of `node:punycode` functions throughout different modules. This approach led to several problems:

### Issues with Direct Punycode Usage
- **Inconsistent handling** of edge cases (leading/trailing dots, uppercase input, empty labels)
- **Potential bugs** when converting non-hostname inputs
- **Difficulty maintaining** IDN normalization logic across the codebase
- **Risk of encoding issues** with international domain names

### Benefits of Centralization
- **Consistent behavior** across all domain normalization
- **Robust edge case handling** with comprehensive test coverage
- **Single source of truth** for IDN logic
- **Easier maintenance** and debugging
- **Better error handling** with graceful fallbacks

## API Reference

The IDN utility exports two main functions:

### `toAsciiDomain(input: string): string`

Converts Unicode domain names to their ASCII-compatible encoding (ACE) format using punycode.

```typescript
import { toAsciiDomain } from './util/idn.js';

// Basic Unicode conversion
toAsciiDomain('bücher.de')      // → 'xn--bcher-kva.de'
toAsciiDomain('🍕.example')     // → 'xn--vi8h.example'
toAsciiDomain('例え.テスト')      // → 'xn--r8jz45g.xn--zckzah'

// Case normalization
toAsciiDomain('EXAMPLE.COM')    // → 'example.com'
toAsciiDomain('BÜCHER.DE')      // → 'xn--bcher-kva.de'

// Edge cases preserved
toAsciiDomain('.bücher.de.')    // → '.xn--bcher-kva.de.'
toAsciiDomain('a..b')           // → 'a..b'
```

### `toUnicodeDomain(input: string): string`

Converts ASCII/punycode domain names back to their Unicode representation.

```typescript
import { toUnicodeDomain } from './util/idn.js';

// Basic punycode conversion
toUnicodeDomain('xn--bcher-kva.de')     // → 'bücher.de'
toUnicodeDomain('xn--vi8h.example')     // → '🍕.example'

// Case handling
toUnicodeDomain('XN--BCHER-KVA.DE')     // → 'bücher.de'
toUnicodeDomain('EXAMPLE.COM')          // → 'example.com'

// Edge cases preserved
toUnicodeDomain('.xn--bcher-kva.de.')   // → '.bücher.de.'
```

## Usage Guidelines

### ✅ Correct Usage

**Always apply IDN normalization only to hostname components:**

```typescript
// Good: Converting a plain hostname
const domain = 'bücher.de';
const asciiDomain = toAsciiDomain(domain);
// Use asciiDomain for DNS queries

// Good: Extracting hostname from URL
const url = new URL('https://bücher.de/path?query=value');
url.hostname = toAsciiDomain(url.hostname);
// url is now normalized for network requests
```

**Use for WHOIS/DNS queries:**

```typescript
// Good: Normalize domain before WHOIS query
async function whoisLookup(domain: string) {
  const asciiDomain = toAsciiDomain(domain);
  return await performWhoisQuery(asciiDomain);
}
```

### ❌ Incorrect Usage

**Never apply to full URLs:**

```typescript
// Bad: Don't convert entire URLs
const fullUrl = 'https://bücher.de/café?param=mañana';
const converted = toAsciiDomain(fullUrl); // Wrong!
```

**Don't use for display purposes without conversion back:**

```typescript
// Bad: Showing punycode to users
const display = toAsciiDomain('bücher.de'); // 'xn--bcher-kva.de'
console.log(`Visiting ${display}`); // User sees confusing punycode

// Good: Convert back for display
const ascii = toAsciiDomain('bücher.de');
const unicode = toUnicodeDomain(ascii);
console.log(`Visiting ${unicode}`); // User sees 'bücher.de'
```

## Edge Cases Handled

### Leading and Trailing Dots

Domain names can have leading or trailing dots for various DNS purposes:

```typescript
toAsciiDomain('.bücher.de')    // → '.xn--bcher-kva.de'
toAsciiDomain('bücher.de.')    // → 'xn--bcher-kva.de.'
toAsciiDomain('.bücher.de.')   // → '.xn--bcher-kva.de.'

// Multiple dots preserved
toAsciiDomain('..bücher.de..')  // → '..xn--bcher-kva.de..'
```

### Empty Labels (Double Dots)

Invalid domains with empty labels are preserved rather than throwing errors:

```typescript
toAsciiDomain('a..b')         // → 'a..b'
toAsciiDomain('a...b')        // → 'a...b'
toAsciiDomain('...')          // → '...'
```

### Case Normalization

Input is normalized to lowercase before punycode conversion:

```typescript
toAsciiDomain('EXAMPLE.COM')  // → 'example.com'
toAsciiDomain('ExAmPlE.CoM')  // → 'example.com'
toAsciiDomain('BÜCHER.DE')    // → 'xn--bcher-kva.de'
```

### IP Address Literals

IP addresses (both IPv4 and IPv6) are detected and left unchanged:

```typescript
// IPv4 addresses
toAsciiDomain('127.0.0.1')    // → '127.0.0.1'
toAsciiDomain('192.168.1.1')  // → '192.168.1.1'

// IPv6 addresses
toAsciiDomain('[::1]')        // → '[::1]'
toAsciiDomain('[2001:db8::1]') // → '[2001:db8::1]'
toAsciiDomain('2001:db8::1')  // → '2001:db8::1'

// Even with dots
toAsciiDomain('.127.0.0.1.')  // → '.127.0.0.1.'
```

### Error Handling

Conversion failures are handled gracefully with best-effort fallbacks:

```typescript
// Invalid punycode falls back to lowercase
toAsciiDomain('invalid-unicode-\uFFFE') // → 'invalid-unicode-\uFFFE' (lowercased)

// Null/undefined handling
toAsciiDomain(null)      // → null
toAsciiDomain(undefined) // → undefined

// Type coercion
toAsciiDomain(123)       // → '123'
toAsciiDomain(true)      // → 'true'
```

## Round-trip Stability

The functions are designed to be stable for round-trip conversions:

```typescript
// Unicode domains
const original = 'bücher.de';
const ascii = toAsciiDomain(original);
const backToUnicode = toUnicodeDomain(ascii);
console.log(backToUnicode === original); // true

// ASCII domains  
const asciiOriginal = 'example.com';
const unicode = toUnicodeDomain(asciiOriginal);
const backToAscii = toAsciiDomain(unicode);
console.log(backToAscii === asciiOriginal.toLowerCase()); // true

// Edge cases preserved
const edgeCase = '.bücher.de.';
const normalized = toUnicodeDomain(toAsciiDomain(edgeCase));
console.log(normalized === edgeCase); // true
```

## Migration Guide

### From Direct Punycode Usage

**Before (scattered usage):**

```typescript
// src/some-file.ts
import { toASCII } from 'node:punycode';

const domain = toASCII(userInput.trim().toLowerCase());
```

**After (centralized utility):**

```typescript
// src/some-file.ts
import { toAsciiDomain } from '../util/idn.js';

const domain = toAsciiDomain(userInput);
```

### From URL Constructor Workarounds

**Before (URL-based approach):**

```typescript
try {
  const url = new URL(`http://${domain}`);
  return url.hostname;
} catch {
  // Fallback handling
}
```

**After (direct IDN utility):**

```typescript
return toAsciiDomain(domain);
```

## Testing

The IDN utility includes comprehensive test coverage for:

- **Basic conversions** (German, Spanish, Japanese, Emoji domains)
- **Case normalization** (uppercase, mixed case)
- **Edge cases** (dots, empty labels, whitespace)
- **IP literals** (IPv4, IPv6, bracketed formats)
- **Error handling** (null, undefined, type coercion)
- **Round-trip stability** (Unicode ↔ ASCII conversions)

Run IDN-specific tests:

```bash
npm test -- test/util/idn.spec.ts
```

## Performance Considerations

- **Efficient processing**: Only processes domain labels that contain non-ASCII characters
- **IP detection**: Fast heuristic checks skip punycode conversion for IP addresses
- **Caching opportunity**: Results can be cached since normalization is deterministic
- **Memory efficient**: No unnecessary string allocations for ASCII-only domains

## Security Considerations

- **Input validation**: Always validate domain names before using in network requests
- **Homograph attacks**: Be aware that visually similar Unicode characters can create confusable domains
- **Display consistency**: Always convert back to Unicode for user display to avoid confusion

## Future Improvements

- **Homograph detection**: Add utilities to detect potentially confusing Unicode domains
- **Validation integration**: Combine with domain validation utilities
- **Performance optimization**: Add caching layer for frequently converted domains
- **Extended IP support**: Handle more exotic IP address formats if needed

For questions or improvements, please refer to the planning document at `docs/idn-normalization-plan.md` or open an issue in the project repository.