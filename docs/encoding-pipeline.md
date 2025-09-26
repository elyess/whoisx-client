# Encoding Pipeline Architecture

This document describes the unified decoding pipeline implemented in whoisx-client to ensure consistent UTF-8 output across all transport protocols (WHOIS TCP and RDAP HTTP).

## Goals and Motivation

### Primary Goals
- **Consistent UTF-8 output**: All API responses provide normalized UTF-8 text regardless of source encoding
- **Encoding transparency**: Preserve information about detected vs declared encodings for debugging
- **Robust error handling**: Never fail on encoding issues; always provide best-effort decoded text
- **Transport consistency**: Both WHOIS and RDAP follow the same decoding pipeline

### Non-Goals
- Perfect encoding detection (impossible without context)
- Support for exotic encodings not found in real WHOIS/RDAP data
- Real-time encoding switching during single requests

## Architecture Invariants

The following principles guide the implementation and must be maintained:

1. **All transports return Buffer payloads** - Never strings at the transport layer
2. **Centralized decoding** - All text processing occurs in `src/util/encoding.ts`
3. **Decode-first for RDAP** - JSON parsing happens after UTF-8 normalization
4. **Metadata preservation** - Original charset info and confidence scores available to consumers
5. **Backward compatibility** - No breaking changes to existing API surfaces

## Normalization Profiles

Different protocols require different post-decode normalization:

### WHOIS Profile (`'whois'`)
Applied to WHOIS TCP responses:
- **Line ending normalization**: CRLF → LF
- **BOM removal**: Strip UTF-8/UTF-16 BOMs if present
- **Control character cleanup**: Remove trailing NULs and excessive control chars
- **Unicode normalization**: Apply NFC normalization for consistent character representation
- **Whitespace trimming**: Remove trailing whitespace common in WHOIS responses

### RDAP Profile (`'rdap'`)
Applied to RDAP HTTP responses:
- **Minimal processing**: Decode to UTF-8 only
- **Preserve JSON structure**: No trimming or collapsing that might alter JSON parsing
- **Optional NFC**: Apply Unicode normalization only if it doesn't affect JSON validity
- **Content preservation**: Maintain exact character sequences for proper JSON parsing

## Error Handling Strategy

### Encoding Detection Failures
When encoding detection fails or yields low confidence:
1. Try UTF-8 decode first (most common case)
2. Fall back to WHOIS-specific encodings (Windows-1252, ISO-8859-1, etc.)
3. Use statistical detection with validation
4. Final fallback to Latin-1 (preserves all byte values as characters)

### Misreported Charset Headers
When HTTP charset declarations contradict detected encoding:
1. Trust statistical detection if confidence > 0.8 and produces legible text
2. Try header-declared encoding as fallback
3. Compare results and choose based on replacement character count
4. Record both detected and declared encodings in metadata

### JSON Parse Recovery (RDAP)
When JSON parsing fails after decoding:
1. Retry with forced UTF-8 interpretation
2. Try Latin-1 fallback decode and re-parse
3. Surface structured error with best-effort decoded text for debugging
4. Never throw - return error metadata with partial results

## Data Model Changes

### Transport Layer Updates

#### RDAP HTTP Transport (Breaking Internal Change)
```typescript
// Before: returned parsed JSON directly
interface RdapHttpResult {
  json: any;
  status: number;
  // ...
}

// After: returns raw Buffer with metadata
interface RdapHttpResult {
  buffer: Buffer;                    // raw response bytes
  status: number;
  url: string;
  redirects: string[];
  headers: Record<string, string>;
  contentType?: string;
  charsetFromHeader?: string | null;
  httpVersion?: string;
  // timing metadata...
}
```

#### WHOIS TCP Transport (No Changes)
Already returns Buffer in `WhoisTcpResult.buffer`.

### API Layer Updates (Backward Compatible)

#### Enhanced Encoding Information
```typescript
interface EncodingMetadata {
  detected: string;                  // ML-detected or fallback encoding
  fromHeader?: string | null;        // charset from Content-Type header
  source?: 'bom' | 'http-header' | 'whois-fallback' | 'ml-detect' | 'assumed-utf8' | 'latin1-fallback' | 'unknown';
  confidence?: number;               // 0..1 detection confidence
  hadErrors?: boolean;               // decoding errors encountered/repaired
  wasTranscoded?: boolean;           // input encoding != UTF-8, transcoded
}
```

#### WHOIS API Response (Additive)
```typescript
interface WhoisApiResponse {
  // Existing fields unchanged
  query: string;
  source: 'whois';
  meta: RawResult;
  
  // New fields (additive)
  text: string;              // normalized UTF-8 content
  encoding: EncodingMetadata;
  raw: Buffer;              // original response bytes
}
```

#### RDAP API Response (Additive)
```typescript
interface RdapApiResponse {
  // Existing fields unchanged
  query: string;
  protocol: 'rdap';
  raw: string;              // formatted WHOIS-like text (unchanged)
  meta: Record<string, unknown>;
  
  // New fields (additive)
  json: any;                // parsed RDAP JSON
  text: string;             // decoded UTF-8 used for JSON parsing
  encoding: EncodingMetadata;
  buffer: Buffer;           // original response bytes
  status: number;
  headers: Record<string, string>;
  url: string;
  redirects: string[];
}
```

## Implementation Details

### Core Decoding Function
```typescript
export function decodeToUtf8(input: Buffer, opts?: DecodeOptions): DecodedText {
  // 1. Honor BOM if present (highest priority)
  // 2. Try headerCharset if provided and confidence check passes
  // 3. Statistical detection with WHOIS-specific fallbacks
  // 4. Apply normalization profile
  // 5. Return comprehensive metadata
}
```

### Transport Integration Points

#### RDAP Pipeline
```
HTTP Response → Buffer → decodeToUtf8(buffer, {profile: 'rdap', headerCharset}) 
             → JSON.parse(decoded.text) → API Response
```

#### WHOIS Pipeline  
```
TCP Response → Buffer → decodeToUtf8(buffer, {profile: 'whois'}) → API Response
```

### Charset Header Parsing
```typescript
function parseCharsetFromContentType(contentType: string): string | null {
  // Extract charset parameter from Content-Type header
  // Handle quoted/unquoted values, case insensitivity
  // Return null if not found or invalid
}
```

## Test Matrix

### Encoding Detection Tests
- [x] UTF-8 with BOM → strip BOM, detect UTF-8
- [x] UTF-8 without header → statistical detection
- [x] Windows-1252 content → proper transcoding
- [x] Misreported headers (UTF-8 content + ISO-8859-1 header) → trust detection
- [x] Binary garbage → graceful fallback to UTF-8
- [x] Mixed encoding scenarios → best-effort handling

### Normalization Profile Tests
- [x] WHOIS profile: CRLF→LF, trimming, control char removal
- [x] RDAP profile: decode-only, preserve JSON structure
- [x] Unicode normalization (NFC) application
- [x] BOM handling across profiles

### Transport Integration Tests
- [x] RDAP returns Buffer with proper headers
- [x] WHOIS TCP unchanged (already Buffer-based)
- [x] API layer applies correct profiles
- [x] Error recovery and metadata propagation

### Backward Compatibility Tests
- [x] Existing API fields unchanged
- [x] Same response shapes for legacy consumers
- [x] No behavioral regressions in parsing

## Performance Considerations

### Memory Usage
- Single Buffer.concat() per response (avoid copying)
- Streaming decompression for large RDAP responses
- Lazy metadata computation where possible

### CPU Impact
- Encoding detection cached by buffer hash for repeated calls
- NFC normalization only when necessary
- Short-circuit paths for common UTF-8 case

### Network Efficiency
- Maintain HTTP connection reuse
- Preserve compression (gzip/deflate/brotli) support
- Minimal header processing overhead

## Monitoring and Debugging

### Debug Logging
Set `DEBUG=whoisx:encoding` to trace:
- Detected vs declared encodings
- Confidence scores and fallback paths
- Normalization profile applications
- JSON parse recovery attempts

### Metrics
Track in production:
- Encoding detection success rates
- Charset header accuracy (detected vs declared)
- JSON parse failure rates
- Transcoding overhead

## Migration Strategy

### Phase 1: Internal Changes (This Release)
- Update RDAP transport to return Buffer
- Implement unified decoding in API layer
- Add encoding metadata to responses
- Maintain full backward compatibility

### Phase 2: Enhanced API (Future)
- Expose raw Buffer access methods
- Add encoding confidence thresholds
- Provide encoding override options
- Enhanced debug information

### Phase 3: Performance Optimization (Future)
- Buffer pooling for large responses  
- Parallel encoding detection
- Streaming JSON parsing for large RDAP responses

## Acceptance Criteria

- [ ] All transports return Buffer data at transport layer
- [ ] All decoding routed through `src/util/encoding.ts`
- [ ] API responses include UTF-8 text + encoding metadata + raw Buffer
- [ ] RDAP follows decode-first → JSON parse pipeline
- [ ] Tests cover misreported encodings and edge cases
- [ ] Backward compatibility maintained for all existing fields
- [ ] Performance regression < 5% for typical payloads
- [ ] Memory usage remains bounded for large responses

---

*Last updated: 2025-09-26 - Initial implementation*