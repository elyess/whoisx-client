# WhoisX Testing Plan

## Overview

This document describes the comprehensive test strategy for WhoisX client library, covering domain, IP, and ASN lookups across RDAP and WHOIS protocols with extensive fallback and referral scenarios.

## Scope

### Core Functionality Under Test
- **API Functions**: `lookupDomain()`, `lookupIp()`, `lookup()`, `whois()` (legacy)
- **Transport Protocols**: RDAP HTTP, WHOIS TCP
- **Fallback Strategies**: RDAP-first with WHOIS fallback, protocol-specific modes
- **Referral Handling**: Multi-hop WHOIS referrals with loop prevention
- **Error Handling**: Network failures, timeouts, malformed responses
- **Encoding**: UTF-8 normalization, charset detection, international domains

### Test Matrix

| Input Type | Transport | Outcome | Scenarios |
|------------|-----------|---------|-----------|
| Domain | RDAP | Success | Standard domain, IDN, punycode |
| Domain | WHOIS | Success | With/without referrals |
| Domain | Auto | RDAP→WHOIS | RDAP timeout, then WHOIS success |
| IP (IPv4/v6) | RDAP | Success | Public IPs |
| IP | WHOIS | Success | RIR-appropriate servers |
| ASN | RDAP | Success | AS number format variations |
| Any | Any | Timeout | Connect/response timeouts |
| Any | Any | Network Error | Connection refused, DNS failure |
| Domain | WHOIS | Referral Loop | A→B→A cycle detection |

## Mock System Usage

### Network (WHOIS TCP) Mocking

The `test/mocks/net.ts` provides comprehensive TCP socket mocking:

```typescript
import { setNetScript, resetNetScript } from '../mocks/net.js';

// Basic success scenario
setNetScript({
  'whois.verisign-grs.com:43': {
    response: 'Domain Name: EXAMPLE.COM\r\nRegistrar: Example Corp\r\n...',
  }
});

// Multi-chunk response with delays
setNetScript({
  'whois.example.com:43': {
    response: ['First chunk', 'Second chunk'],
    chunks: [10, 15],        // Force specific chunk sizes
    delayMs: [100, 200],     // Inter-chunk delays
  }
});

// Connection/response errors
setNetScript({
  'timeout.example:43': {
    error: new Error('Connection timeout'),
  }
});

// Always reset between tests
beforeEach(() => resetNetScript());
```

### HTTP (RDAP) Mocking

The `test/mocks/rdap.ts` handles fetch mocking:

```typescript
import { mockFetchMap, resetFetchMock } from '../mocks/rdap.js';

// RDAP success responses
mockFetchMap({
  'https://rdap.org/domain/example.com': {
    status: 200,
    headers: { 'content-type': 'application/json' },
    body: {
      objectClassName: 'domain',
      handle: 'EXAMPLE.COM',
      ldhName: 'example.com'
    }
  },
  'https://rdap.org/ip/8.8.8.8': {
    status: 404,
    body: { errorCode: 404, title: 'Not Found' }
  }
});

// Always reset between tests  
beforeEach(() => resetFetchMock());
```

## Test Structure

### File Organization
```
test/api/
  lookup.spec.ts          # Main comprehensive API tests
test/mocks/
  net.ts                  # TCP socket mocking utilities
  rdap.ts                 # HTTP fetch mocking utilities  
test/setup.ts             # Global test configuration
```

### Common Test Patterns

#### Result Sanitization
Volatile fields need normalization for consistent assertions:

```typescript
function sanitizeResult(result: LookupResult): LookupResult {
  return {
    ...result,
    meta: {
      ...result.meta,
      transportHistory: result.meta.transportHistory.map(hop => ({
        ...hop,
        startedAt: hop.startedAt ? '[timestamp]' : hop.startedAt,
        durationMs: typeof hop.durationMs === 'number' ? '[duration]' : hop.durationMs,
        bytesSent: typeof hop.bytesSent === 'number' ? '[bytes]' : hop.bytesSent,
        bytesReceived: typeof hop.bytesReceived === 'number' ? '[bytes]' : hop.bytesReceived,
      }))
    }
  };
}
```

#### Transport History Assertions
```typescript
function expectTransportHop(result: LookupResult, index: number, expected: Partial<TransportHop>) {
  expect(result.meta.transportHistory[index]).toEqual(
    expect.objectContaining(expected)
  );
}

function expectServerChain(result: LookupResult, servers: string[]) {
  expect(result.meta.serverChain).toEqual(servers);
}
```

#### Deterministic Timing
```typescript
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// In tests
const promise = lookupDomain('example.com', { 
  whois: { connectTimeoutMs: 1000 } 
});
await vi.advanceTimersByTimeAsync(1001);
await expect(promise).rejects.toThrow(/timeout/);
```

## Scenario Examples

### Happy Path - RDAP Success
```typescript
it('should successfully lookup domain via RDAP', async () => {
  mockFetchMap({
    'https://rdap.org/domain/example.com': {
      body: { objectClassName: 'domain', ldhName: 'example.com' }
    }
  });

  const result = await lookupDomain('example.com');
  
  expect(result.type).toBe('domain');
  expect(result.source).toBe('rdap');
  expect(result.rdap).toMatchObject({ objectClassName: 'domain' });
  expectTransportHop(result, 0, { 
    transport: 'rdap', 
    status: 'ok' 
  });
});
```

### Fallback Strategy - RDAP Failure → WHOIS Success
```typescript
it('should fallback to WHOIS when RDAP fails', async () => {
  // RDAP returns 500 error
  mockFetchMap({
    'https://rdap.org/domain/example.com': { status: 500 }
  });

  // WHOIS succeeds
  setNetScript({
    'whois.verisign-grs.com:43': {
      response: 'Domain Name: EXAMPLE.COM\r\n...'
    }
  });

  const result = await lookupDomain('example.com', { transport: 'auto' });
  
  expect(result.source).toBe('whois');
  expect(result.meta.transportHistory).toHaveLength(2);
  expectTransportHop(result, 0, { transport: 'rdap', status: 'error' });
  expectTransportHop(result, 1, { transport: 'whois', status: 'ok' });
});
```

### Referral Following
```typescript
it('should follow WHOIS referrals', async () => {
  setNetScript({
    'whois.iana.org:43': {
      response: 'Registrar WHOIS Server: whois.example-registrar.com\r\n...'
    },
    'whois.example-registrar.com:43': {
      response: 'Domain Name: EXAMPLE.COM\r\nRegistrar: Example Corp\r\n...'
    }
  });

  const result = await lookupDomain('example.com', { transport: 'whois' });
  
  expect(result.meta.transportHistory).toHaveLength(2);
  expectServerChain(result, [
    'whois.iana.org:43',
    'whois.example-registrar.com:43'
  ]);
});
```

### Timeout Scenarios
```typescript
it('should respect connect timeout', async () => {
  vi.useFakeTimers();
  
  setNetScript({
    'slow.example.com:43': {
      delayMs: 5000  // 5 second delay before response
    }
  });

  const promise = lookupDomain('example.com', {
    transport: 'whois',
    whois: { host: 'slow.example.com', connectTimeoutMs: 1000 }
  });

  await vi.advanceTimersByTimeAsync(1001);
  
  await expect(promise).rejects.toMatchObject({
    code: 'timeout'
  });
});
```

## Coverage Requirements

### Threshold Configuration
```typescript
// vitest.config.ts
coverage: {
  provider: 'v8',
  include: ['src/api/**', 'src/transports/**', 'src/util/**'],
  thresholds: {
    lines: 85,
    branches: 80, 
    functions: 85,
    statements: 85
  }
}
```

### Critical Code Paths
- All public API functions (`lookupDomain`, `lookupIp`, `lookup`, `whois`)
- Transport implementations (`rdapHttp.ts`, `whoisTcp.ts`)
- Referral parsing and following logic
- Error handling and timeout scenarios
- Encoding detection and UTF-8 normalization

## Running Tests

### Local Development
```bash
# Run all tests with coverage
npm run test:ci

# Run specific test file
npm run test test/api/lookup.spec.ts

# Watch mode for development
npm run test:watch
```

### CI Integration
- Coverage reports generated in `./coverage/`
- HTML reports for local review: `./coverage/index.html`
- LCOV format for CI systems: `./coverage/lcov.info`

## Troubleshooting

### Common Issues

**Flaky Timing Tests**
- Ensure `vi.useFakeTimers()` is called before async operations
- Use `vi.advanceTimersByTimeAsync()` instead of `vi.advanceTimersByTime()`
- Reset timers in `afterEach` hooks

**Mock Leakage Between Tests**
- Always call `resetNetScript()` and `resetFetchMock()` in `beforeEach`
- Check that global mocks are properly restored in `test/setup.ts`

**Network Isolation**
- Tests should never make real network calls
- Use fetch guard to catch unmocked HTTP requests
- Net mock will throw errors for unmocked TCP connections

**Coverage Gaps**
- Review coverage HTML report to identify missed branches
- Add edge case tests for error conditions
- Ensure both success and failure paths are tested

### Debug Helpers
```typescript
// Log transport history for debugging
console.log('Transport hops:', JSON.stringify(result.meta.transportHistory, null, 2));

// Verify no real network calls
beforeEach(() => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => Promise.reject(new Error('Real network call detected'));
});
```

## Future Enhancements

- **Property-based testing** for input validation edge cases
- **Snapshot testing** for stable response formats (with proper sanitization)
- **Performance benchmarks** for timeout accuracy and memory usage
- **Integration tests** with real servers (optional, CI environment only)