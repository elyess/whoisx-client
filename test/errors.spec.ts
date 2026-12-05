import { describe, expect, it } from 'vitest';

import {
  createMaxSizeError,
  createTimeoutError,
  isWhoisError,
  mapToWhoisError,
  WhoisError,
} from '../src/errors.js';

describe('errors', () => {
  it('constructs WhoisError with full metadata and serializes via toJSON', () => {
    const err = new WhoisError('rate_limited', 'Too many requests', {
      server: 'https://rdap.example/',
      attempt: 2,
      attempts: 3,
      phase: 'response',
      statusCode: 429,
      retryAfterMs: 5000,
      cause: new Error('upstream'),
    });

    expect(isWhoisError(err)).toBe(true);
    expect(isWhoisError(new Error('plain'))).toBe(false);
    expect(err.toJSON()).toEqual({
      name: 'WhoisError',
      code: 'rate_limited',
      message: 'Too many requests',
      server: 'https://rdap.example/',
      attempt: 2,
      attempts: 3,
      phase: 'response',
      statusCode: 429,
      retryAfterMs: 5000,
    });
  });

  it('creates typed errors via factory helpers', () => {
    const conn = createTimeoutError('connect', 2500, 'whois.example.com', 1);
    expect(conn.code).toBe('connect_timeout');
    expect(conn.phase).toBe('connect');

    const resp = createTimeoutError('response', 5000);
    expect(resp.code).toBe('response_timeout');

    const maxSize = createMaxSizeError(1024, 'whois.example.com', 1);
    expect(maxSize.code).toBe('max_size_exceeded');
  });

  it('maps AbortError, TimeoutError, and Node timeout codes', () => {
    const already = new WhoisError('invalid_query', 'bad');
    expect(mapToWhoisError(already)).toBe(already);

    expect(mapToWhoisError(Object.assign(new Error(''), { code: 'ABORT_ERR' })).code).toBe(
      'aborted',
    );
    expect(mapToWhoisError(Object.assign(new Error(''), { code: 'ETIMEDOUT' })).code).toBe(
      'timeout',
    );
    expect(mapToWhoisError('plain string failure').code).toBe('transport_failure');
  });
});
