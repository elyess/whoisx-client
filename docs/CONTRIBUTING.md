# Contributing

## Prerequisites
- Node 18+
- npm (project uses npm, not pnpm)

## Running the test suite
- Full test run:
  - `npm run test:run`
- With coverage (CI-equivalent):
  - `npm run test:ci`
- Watch mode for development:
  - `npm test`

## Focused test execution
- Run a single spec file (no watch):
  - `npm run vitest run test/api/whois.spec.ts --watch=false`
  - Or use the convenience script: `npm run test:whois`
- Run tests by name pattern (no watch):
  - `npm run vitest run -t "whois" --watch=false`
- You can combine file and name filtering:
  - `npm run vitest run test/api/whois.spec.ts -t "legacy" --watch=false`

## Offline-by-default tests
- All tests run with network disabled:
  - TCP sockets (`net`) are mocked. If your test needs to simulate a WHOIS server, script it via `setNetScript({...})`.
  - fetch (RDAP) is guarded. Provide deterministic responses via `mockFetchMap({...})`.

## Adding new tests
- Prefer using fixtures under `test/fixtures/**` to keep responses stable.
- Avoid real network. If you need new WHOIS/RDAP samples, record once locally, then commit the fixture string/JSON.

## Network mocking patterns

### TCP Socket Mocking
```typescript
import { setNetScript } from '../mocks/net'

// Mock a WHOIS server response
setNetScript({
  'whois.example.com:43': {
    response: 'Domain Name: EXAMPLE.COM\n...',
  },
})

// Mock chunked responses
setNetScript({
  'whois.example.com:43': {
    response: ['chunk1', 'chunk2'],
    chunks: [10, undefined], // Force first chunk to 10 bytes
    delayMs: [5, 0],         // 5ms delay between chunks
  },
})

// Mock connection errors
setNetScript({
  'whois.example.com:43': {
    error: new Error('ECONNREFUSED'),
  },
})
```

### RDAP Fetch Mocking
```typescript
import { mockFetchMap } from '../mocks/rdap'

// Mock RDAP endpoints
mockFetchMap({
  'https://rdap.example.com/domain/example.com': {
    body: { objectClassName: 'domain', ldhName: 'example.com' },
    headers: { 'content-type': 'application/rdap+json' },
  },
  'https://rdap.example.com/domain/notfound.com': {
    status: 404,
    body: { errorCode: 404, title: 'Not Found' },
  },
})
```

## TLD Data Development

The TLD server data is auto-generated from multiple sources and stored in `src/tlds/index.ts`:

### Regenerating TLD Data
```bash
# Full regeneration (fetches from IANA, RDAP Bootstrap, community sources)
npm run build:tlds

# Development build with limited TLD set
npm run build:tlds -- --dry-run --limit 10
```

### TLD Data Architecture
- **Source**: `src/tlds/index.ts` (canonical typed TLD index)
- **Generator**: `scripts/build-tld-index.ts` (new typed generator)
- **Legacy**: `src/data/tld-servers.ts` (deprecated compatibility layer)
- **Documentation**: `docs/tlds-refactor.md`

## Development workflow
1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Check types: `npm run typecheck`
4. Lint: `npm run lint`
5. Format: `npm run format`
6. Build: `npm run build`
7. Regenerate TLD data (if needed): `npm run build:tlds`

## Coverage and CI
- Coverage reports are generated in `./coverage/`
- The `test:ci` script runs tests with coverage for CI environments
- Tests must pass offline without network access