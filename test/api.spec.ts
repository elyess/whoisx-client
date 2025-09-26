import { describe, it, expect } from 'vitest';

describe('public API', () => {
  it('can import the main module', async () => {
    // Test that the module can be imported
    const api = await import('../src/index.js');
    expect(api).toBeDefined();
    expect(typeof api.lookupDomain).toBe('function');
    expect(typeof api.lookupIp).toBe('function');
  });

  it('exports expected function signatures', async () => {
    const api = await import('../src/index.js');

    // First parameter is required, second is optional with default
    expect(api.lookupDomain.length).toBe(1);
    expect(api.lookupIp.length).toBe(1);
  });
});
