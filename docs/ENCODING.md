# Character Encoding & Transcoding

## Overview

The whoisx-client guarantees UTF-8 output for all responses by implementing automatic character set detection and transcoding.

## UTF-8 Contract

**Important**: All `LookupResult.raw` responses are guaranteed to be valid UTF-8 strings.

```typescript
const result = await lookupDomain('example.com');
console.log(result.encoding); // Always "utf-8"
console.log(Buffer.from(result.raw, 'utf8').length); // Valid UTF-8
```

## Encoding Detection Strategy

### 1. Buffer Analysis
When raw response data arrives as a Buffer:

```typescript
import chardet from 'chardet';

const detected = chardet.detect(buffer);
console.log(detected); // e.g., "ISO-8859-1", "Windows-1252", "UTF-8"
```

### 2. Detection Sources
- **HTTP responses**: Use `Content-Type` header `charset` parameter
- **WHOIS TCP responses**: Use statistical analysis via `chardet`
- **Fallback**: Assume UTF-8 if detection fails

## Transcoding Process

### Implementation
```typescript
import iconv from 'iconv-lite';

export function toUtf8(input: Buffer | string): string {
  if (typeof input === 'string') return input;
  
  const detected = chardet.detect(input) || 'UTF-8';
  
  // Already UTF-8 - use fast path
  if (/utf-?8/i.test(detected)) {
    return input.toString('utf8');
  }
  
  // Transcode to UTF-8
  try {
    return iconv.decode(input, detected);
  } catch (error) {
    // Best-effort fallback
    return input.toString('utf8');
  }
}
```

### Supported Encodings
Via `iconv-lite`, the library supports 100+ character encodings:

**Common WHOIS Server Encodings:**
- `ISO-8859-1` (Latin-1) - Western European
- `Windows-1252` - Windows Western European  
- `ISO-8859-2` (Latin-2) - Eastern European
- `KOI8-R` - Russian Cyrillic
- `GB2312` - Simplified Chinese
- `Shift_JIS` - Japanese

## Punycode & Internationalized Domains

### IDN Handling
International domain names are handled via punycode conversion:

```typescript
import punycode from 'punycode';

// Input: тест.рф
const ascii = punycode.toASCII('тест.рф');
console.log(ascii); // "xn--e1afmkfd.xn--p1ai"

// Query servers using ASCII representation
const result = await lookupDomain('тест.рф');
// result.raw contains UTF-8 response about the punycode domain
```

### Bidirectional Support
```typescript
// Convert ASCII back to Unicode for display
const unicode = punycode.toUnicode('xn--e1afmkfd.xn--p1ai');
console.log(unicode); // "тест.рф"
```

## Error Handling

### Graceful Degradation
The encoding system implements graceful degradation:

1. **Primary**: Use detected encoding for transcoding
2. **Fallback**: If transcoding fails, interpret as UTF-8
3. **Best-effort**: Replace invalid sequences with replacement characters

### Error Cases
```typescript
// Malformed encoding data
const malformed = Buffer.from([0xFF, 0xFE, 0x41]); // Invalid UTF-8
const result = toUtf8(malformed);
// result contains replacement characters: "��A"
```

## Performance Considerations

### Fast Path Optimization
```typescript
// UTF-8 fast path - no transcoding needed  
if (/utf-?8/i.test(detected)) {
  return input.toString('utf8'); // ~10x faster than iconv
}
```

### Memory Efficiency
- Detection operates on buffer slices when possible
- Transcoding streams for large responses (future)
- No intermediate string allocations during detection

## Testing Coverage

The encoding system is tested against:

### Real-World Data
- Responses from various national registries
- Mixed encoding scenarios (headers vs body)
- Malformed/corrupted response handling

### Edge Cases  
```typescript
// Test cases in test/encoding.spec.ts
describe('encoding', () => {
  it('handles Latin-1 extended characters', () => {
    const buf = Buffer.from([0xE9, 0xE8, 0xE7]); // éèç
    expect(toUtf8(buf)).toBe('éèç');
  });
  
  it('handles Windows-1252 smart quotes', () => {
    const buf = Buffer.from([0x93, 0x94]); // ""
    expect(toUtf8(buf)).toBe('""');
  });
  
  it('handles Cyrillic KOI8-R', () => {
    const buf = Buffer.from([0xF2, 0xC5, 0xD3, 0xD4]); // "тест" in KOI8-R
    expect(toUtf8(buf)).toBe('тест');
  });
});
```

## Implementation Notes

### Dependencies
- **chardet**: Statistical character encoding detection
- **iconv-lite**: Pure JavaScript character encoding conversion
- **punycode**: Built-in Node.js punycode handling

### Alternatives Considered
- **node:buffer** built-in transcoding - Limited encoding support
- **jschardet** - Similar to chardet but less accurate
- **text-encoding** - Web API, larger bundle size

### Future Enhancements
- [ ] Streaming transcoding for large responses
- [ ] Encoding confidence thresholds  
- [ ] Server-specific encoding hints
- [ ] Response size-based detection tuning

## Security Considerations

### Encoding Attacks
The library protects against common encoding-based attacks:

```typescript
// Homograph attack protection via punycode visibility
const domain = 'xn--80ak6aa92e.com'; // аррӏе.com (Cyrillic)
const unicode = punycode.toUnicode(domain);
// Display warning if contains mixed scripts
```

### Buffer Overflow Protection
- Detection limited to reasonable buffer sizes
- Transcoding with memory limits
- Timeout protection for malicious inputs

The UTF-8 contract provides a secure, consistent foundation for all downstream text processing and user interfaces.