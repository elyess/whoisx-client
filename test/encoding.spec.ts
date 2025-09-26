import { describe, it, expect } from 'vitest';

import { toUtf8 } from '../src/utils/encoding.js';

describe('encoding', () => {
  it('processes latin1 buffer without errors', () => {
    // Create a buffer with latin1 text
    const buf = Buffer.from('café', 'latin1');
    const out = toUtf8(buf);
    // Should return a valid string (encoding detection may vary)
    expect(typeof out).toBe('string');
    expect(out.length).toBeGreaterThan(0);
    expect(out).toContain('caf');
  });

  it('passes utf-8 strings through unchanged', () => {
    const str = 'Hello, world! 你好 🌍';
    const out = toUtf8(str);
    expect(out).toBe(str);
  });

  it('handles utf-8 buffers correctly', () => {
    const str = 'Test with émojis 🎉 and ñ';
    const buf = Buffer.from(str, 'utf8');
    const out = toUtf8(buf);
    expect(out).toBe(str);
  });

  it('falls back gracefully for malformed encoding', () => {
    // Create a buffer with invalid UTF-8
    const buf = Buffer.from([0xff, 0xfe, 0x48, 0x65, 0x6c, 0x6c, 0x6f]);
    const out = toUtf8(buf);
    expect(typeof out).toBe('string');
    expect(out.length).toBeGreaterThan(0);
  });

  it('handles empty buffer', () => {
    const buf = Buffer.alloc(0);
    const out = toUtf8(buf);
    expect(out).toBe('');
  });
});
