# Encoding Refactor: Detection and Decoding Utilities

## Goals

1. **Centralize encoding logic**: Move encoding detection and decoding from scattered locations into a dedicated utility module at `src/util/encoding.ts`
2. **Enhance WHOIS encoding support**: Add explicit fallbacks for common WHOIS encodings (ISO-8859-1, windows-1251, shift_jis) before defaulting to UTF-8
3. **Improve metadata reporting**: Return both decoded text and detected encoding so clients can report what transformations were applied
4. **Increase reliability**: Add validation logic to prevent accepting incorrect encoding detections with high replacement character ratios
5. **Comprehensive testing**: Cover detection failures and edge cases with binary fixtures

## Non-Goals

- Implementing custom encoding detectors (we rely on existing chardet library)
- Supporting every possible encoding (focus on common WHOIS server encodings)
- Performance optimization beyond basic improvements (correctness over speed)
- Breaking changes to existing public APIs

## New API Contract

### `detectEncoding(buffer: Buffer): string`

Detects the most appropriate encoding for a buffer using:
1. BOM detection (highest priority)
2. Statistical detection via chardet
3. Fallback encodings for WHOIS context
4. UTF-8 as final resort

Returns canonical encoding name compatible with iconv-lite.

### `decodeToUtf8(buffer: Buffer): { text: string; encoding: string }`

Decodes buffer to UTF-8 text with metadata:
- `text`: Normalized UTF-8 string (CRLF → LF, null bytes removed)
- `encoding`: Source encoding that was detected/used (not "utf-8")

## Detection Algorithm & Heuristics

### Priority Order:
1. **BOM Detection**: UTF-8, UTF-16LE, UTF-16BE byte order marks
2. **Statistical Detection**: chardet.detectAll() with confidence filtering
3. **WHOIS Fallbacks**: Common encodings in order of likelihood:
   - `iso-8859-1` (Latin-1, common in Western registrars)
   - `windows-1251` (Cyrillic, common in Eastern European registrars)  
   - `shift_jis` (Japanese, common in .jp registrars)
4. **UTF-8 Fallback**: Final attempt before defaulting

### Validation Logic:
- **Replacement Character Ratio**: Reject decodings with >10% replacement characters (�)
- **Null Byte Check**: High null count indicates binary data or wrong encoding
- **Confidence Threshold**: Require >60% confidence from chardet for statistical matches

### Constants:
- `CONFIDENCE_THRESHOLD = 0.6`
- `MAX_REPLACEMENT_RATIO = 0.1`
- `KNOWN_FALLBACKS = ['iso-8859-1', 'windows-1251', 'shift_jis']`

## Encoding Canonicalization

Map detector names to iconv-lite labels:

```typescript
const ENCODING_ALIASES = {
  'utf-8': 'utf8',
  'utf8': 'utf8',
  'ascii': 'utf8', // Treat ASCII as UTF-8 superset
  'iso-8859-1': 'latin1',
  'latin1': 'latin1',
  'windows-1251': 'win1251',
  'win1251': 'win1251',
  'shift_jis': 'shift_jis',
  'cp932': 'shift_jis',
  'windows-1252': 'latin1', // Treat as Latin-1 for WHOIS context
};
```

## Test Matrix & Fixtures

### Binary Fixtures (`test/fixtures/encoding/`):
- `utf8.txt` - UTF-8 WHOIS response with international characters
- `utf8-bom.txt` - UTF-8 with BOM marker
- `iso-8859-1.txt` - Latin-1 with accented characters (café, naïve, etc.)
- `windows-1251.txt` - Cyrillic content (Москва, домен, etc.)
- `shift_jis.txt` - Japanese content (ドメイン, 登録者, etc.)
- `ascii.txt` - Pure ASCII WHOIS response
- `binary-garbage.bin` - Invalid data to test fallback behavior

### Test Cases:
1. **BOM Detection**: Correctly identifies UTF-8/UTF-16 from BOM
2. **Statistical Detection**: chardet results above confidence threshold
3. **Fallback Chain**: ISO-8859-1 → windows-1251 → shift_jis → UTF-8
4. **Validation Logic**: Replacement ratio and null byte filtering
5. **Metadata Return**: Both text and detected encoding returned
6. **Normalization**: CRLF conversion, null removal, whitespace handling
7. **Edge Cases**: Empty buffers, pure binary data, mixed encodings

## Migration & Rollout Plan

### Phase 1: Create New Utility
- Implement `src/util/encoding.ts` with new API
- Add comprehensive tests and fixtures
- Document usage patterns

### Phase 2: Update Legacy Code
- Replace encoding logic in `src/index.ts.old` (lines 109-116)
- Update `src/legacy/whois-compat.ts` to use new utilities
- Search for other direct chardet/iconv-lite usage

### Phase 3: Integration & Cleanup
- Wire new utilities into active WHOIS client paths
- Remove obsolete encoding code
- Update documentation and examples

## Backward Compatibility

- Existing `toUtf8()` function in `src/utils/encoding.ts` remains unchanged
- New utilities are additive and don't break existing APIs
- Legacy whois compatibility layer maintains same output format
- Encoding detection may be more accurate, potentially changing results for edge cases (this is expected and desired)

## Implementation Notes

### Dependencies:
- `chardet@0.8.0` - Statistical encoding detection (already present)
- `iconv-lite@0.6.3` - Encoding conversion (already present)
- No additional dependencies required

### Error Handling:
- Graceful degradation: always return valid UTF-8 text, even for malformed input
- Log encoding detection confidence and fallback usage for debugging
- Preserve original error information when possible

### Performance Considerations:
- BOM detection is O(1) constant time
- Statistical detection limited to reasonable buffer sizes
- Validation decoding may try multiple encodings, but with early termination
- Caching of detection results not implemented (buffers are typically decoded once)

## Future Enhancements

- Encoding hint support (server-provided encoding headers)
- Configurable fallback encoding lists per TLD/registrar
- Detailed encoding confidence metrics in returned metadata
- Support for streaming detection on large responses

---

*This document serves as the implementation guide and will be updated as the refactor progresses.*