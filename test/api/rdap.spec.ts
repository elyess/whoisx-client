import { describe, it, expect } from 'vitest'

import { lookupIp } from '../../src/index.js'
import { mockFetchMap } from '../mocks/rdap.js'
// Import functions that may use RDAP in the future

describe('rdap (offline)', () => {
  it('demonstrates future RDAP mocking capability', async () => {
    // Mock an RDAP endpoint response
    mockFetchMap({
      'https://rdap.arin.net/registry/ip/1.1.1.1': {
        body: {
          objectClassName: 'ip network',
          handle: 'APNIC-LABS',
          startAddress: '1.1.1.0',
          endAddress: '1.1.1.255',
          name: 'APNIC-LABS',
        },
        headers: { 'content-type': 'application/rdap+json' },
      },
    })

    // For now, the API doesn't support transport override to 'rdap'
    // This test demonstrates how RDAP mocking will work when implemented
    const res = await lookupIp('1.1.1.1')
    
    // Current behavior returns stub response
    expect(res.protocol).toBe('whois')
    expect(res.source).toBe('stub-server')
    expect(res.raw).toContain('Stub WHOIS response for 1.1.1.1')
  })

  it('validates fetch mock throws without script', async () => {
    // Reset to default guard behavior
    const { resetFetchMock } = await import('../mocks/rdap.js')
    resetFetchMock()

    // Direct fetch should be blocked
    await expect(fetch('https://example.com')).rejects.toThrow(
      'Network disabled in tests'
    )
  })

  it('validates custom fetch responses work', async () => {
    mockFetchMap({
      'https://rdap.example.com/domain/test.com': {
        status: 404,
        body: { errorCode: 404, title: 'Not Found' },
      },
    })

    const response = await fetch('https://rdap.example.com/domain/test.com')
    expect(response.status).toBe(404)
    
    const json = await response.json()
    expect((json as any).errorCode).toBe(404)
    expect((json as any).title).toBe('Not Found')
  })
})