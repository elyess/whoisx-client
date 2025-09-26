# IDN Punycode Normalization Plan

## Goal
Centralize IDN (Internationalized Domain Names) punycode normalization logic and refactor existing direct `node:punycode` usage to ensure consistent handling of Unicode domain names across the whoisx-client codebase.

## Background
Currently, the codebase has scattered direct usage of `node:punycode` functions like `toASCII()` in multiple files. This leads to:
- Inconsistent handling of edge cases (leading/trailing dots, uppercase input, empty labels)
- Potential bugs when converting non-hostname inputs
- Difficulty maintaining IDN normalization logic
- Risk of encoding issues with international domain names

## Scope

### New Implementation
- **Create `src/util/idn.ts`** with centralized `toAsciiDomain()` and `toUnicodeDomain()` functions
- Wrap `node:punycode` with robust edge case handling
- Provide clear domain-only processing (no URL schemes, paths, queries, or credentials)

### Refactoring Targets
- **`src/index.ts`** (legacy): Replace direct punycode usage around line 43
- **`src/core/client.ts`**: Replace direct punycode usage around line 37 (previously line 30)
- Any other files with direct `node:punycode` imports

### Testing Requirements
- Unit tests for `src/util/idn.ts` covering all edge cases
- Integration tests verifying emoji/accented domain handling
- Raw UTF-8 response integrity verification
- Round-trip conversion stability tests

## Acceptance Criteria

### Core Functionality
✅ **Domain Normalization**
- `toAsciiDomain('bücher.de')` → `'xn--bcher-kva.de'`
- `toAsciiDomain('🍕.example')` → `'xn--vi8h.example'`
- `toAsciiDomain('例え.テスト')` → `'xn--r8jz45g.xn--zckzah'`

✅ **Edge Case Handling**
- Leading/trailing dots: `toAsciiDomain('.bücher.de.')` → `'.xn--bcher-kva.de.'`
- Empty labels: `toAsciiDomain('a..b')` → `'a..b'` (preserved)
- Uppercase normalization: `toAsciiDomain('EXAMPLE.COM')` → `'example.com'`
- IP literals unchanged: `toAsciiDomain('127.0.0.1')` → `'127.0.0.1'`
- IPv6 literals: `toAsciiDomain('[2001:db8::1]')` → `'[2001:db8::1]'`

✅ **Round-trip Stability**
- `toUnicodeDomain(toAsciiDomain(domain))` preserves Unicode representation
- Case normalization applied consistently
- Dot wrappers preserved across conversions

### Integration Requirements
✅ **Raw UTF-8 Response Integrity**
- WHOIS server responses containing multibyte UTF-8 characters must remain intact
- Domain normalization applied only to hostname components
- Request paths, queries, and bodies unchanged

✅ **Backward Compatibility**
- All existing functionality preserved
- No changes to public API behavior
- Consistent normalization across all entry points

## Test Matrix

### Unit Tests (`src/util/idn.ts`)
| Input Type | Test Case | Expected Output | Round-trip |
|------------|-----------|----------------|------------|
| German Umlaut | `'bücher.de'` | `'xn--bcher-kva.de'` | ✓ |
| Spanish Tilde | `'mañana.com'` | `'xn--maana-pta.com'` | ✓ |
| Japanese | `'例え.テスト'` | `'xn--r8jz45g.xn--zckzah'` | ✓ |
| Emoji | `'🍕.example'` | `'xn--vi8h.example'` | ✓ |
| Uppercase | `'EXAMPLE.COM'` | `'example.com'` | N/A |
| Leading Dot | `'.bücher.de.'` | `'.xn--bcher-kva.de.'` | ✓ |
| Empty Labels | `'a..b'` | `'a..b'` | ✓ |
| IPv4 | `'127.0.0.1'` | `'127.0.0.1'` | ✓ |
| IPv6 | `'[2001:db8::1]'` | `'[2001:db8::1]'` | ✓ |

### Integration Tests
| Domain Type | Input | Expected Server Request | Response Integrity |
|-------------|-------|------------------------|-------------------|
| Accented | `'bücher.de'` | `xn--bcher-kva.de` | Raw UTF-8 preserved |
| Emoji | `'🍕.example'` | `xn--vi8h.example` | Raw UTF-8 preserved |

## Rollout Checklist

### Phase 1: Core Implementation
- [ ] Create `src/util/idn.ts` with comprehensive JSDoc
- [ ] Implement `toAsciiDomain()` and `toUnicodeDomain()` functions
- [ ] Add complete unit test coverage
- [ ] Verify TypeScript configuration supports `node:punycode` imports

### Phase 2: Refactoring
- [ ] Update `src/index.ts.old` to use new IDN helpers
- [ ] Update `src/core/client.ts` to use new IDN helpers
- [ ] Remove all direct `node:punycode` imports
- [ ] Add integration tests for raw response integrity

### Phase 3: Validation
- [ ] Run full test suite (unit + integration)
- [ ] Perform typecheck, lint, and format
- [ ] Grep for any remaining direct punycode usage
- [ ] Verify CI passes on all supported Node.js versions

### Phase 4: Documentation
- [ ] Create `docs/idn-normalization.md` usage guide
- [ ] Update API documentation if needed
- [ ] Document edge cases and best practices

## Verification Steps

1. **Functional Testing**
   ```bash
   npm test -- --grep="idn"
   ```

2. **Integration Testing**
   ```bash
   npm run test:integration
   ```

3. **Static Analysis**
   ```bash
   npm run typecheck
   npm run lint
   npm run format
   ```

4. **Search for Remaining Usage**
   ```bash
   grep -r "punycode" src/
   grep -r "toASCII\|toUnicode" src/
   ```

## Success Metrics
- ✅ All direct `node:punycode` usage eliminated
- ✅ 100% test coverage for IDN utility functions
- ✅ No regression in existing functionality
- ✅ Raw UTF-8 WHOIS responses preserved intact
- ✅ Consistent domain normalization across all code paths

## Risk Mitigation
- **Comprehensive testing** to catch edge cases early
- **Gradual rollout** with per-file refactoring
- **Integration tests** to verify end-to-end behavior
- **Documentation** to guide future usage and maintenance