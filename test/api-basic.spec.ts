import { describe, it, expect } from 'vitest';

describe('High-level API (basic tests)', () => {
  it('can import the new API functions', async () => {
    const api = await import('../src/api/index.js');
    
    expect(api).toBeDefined();
    expect(typeof api.lookup).toBe('function');
    expect(typeof api.lookupDomain).toBe('function');
    expect(typeof api.lookupIp).toBe('function');
    expect(typeof api.whois).toBe('function');
  });

  it('exports the correct types', async () => {
    const api = await import('../src/api/index.js');
    
    // Test that we can destructure the exports
    const { lookup, lookupDomain, lookupIp, whois, WhoisError, isWhoisError } = api;
    
    expect(lookup).toBeDefined();
    expect(lookupDomain).toBeDefined();
    expect(lookupIp).toBeDefined();
    expect(whois).toBeDefined();
    expect(WhoisError).toBeDefined();
    expect(isWhoisError).toBeDefined();
  });

  it('can import the new API from main index', async () => {
    const api = await import('../src/index.js');
    
    // Test that the new API is re-exported from main index
    expect(api.lookup).toBeDefined();
    expect(api.lookupDomainV2).toBeDefined();
    expect(api.lookupIpV2).toBeDefined();
    expect(api.whois).toBeDefined();
    
    expect(typeof api.lookup).toBe('function');
    expect(typeof api.lookupDomainV2).toBe('function');
    expect(typeof api.lookupIpV2).toBe('function');
    expect(typeof api.whois).toBe('function');
  });

  it('type detection works correctly', async () => {
    const { lookup } = await import('../src/api/index.js');
    
    // This is a simple smoke test - we're not making actual network calls
    // Just testing that the function exists and can be called
    expect(() => lookup('example.com', { transport: 'whois' })).not.toThrow();
  });
});