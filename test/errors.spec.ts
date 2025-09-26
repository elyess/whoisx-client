import { describe, it, expect } from 'vitest';

import { WhoisError, isWhoisError, mapToWhoisError } from '../src/errors.js';

describe('WhoisError', () => {
  it('carries code and metadata', () => {
    const error = new WhoisError('timeout', 'Operation timed out', { 
      server: 'whois.example.net', 
      attempt: 2 
    });
    
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('WhoisError');
    expect(error.code).toBe('timeout');
    expect(error.server).toBe('whois.example.net');
    expect(error.attempt).toBe(2);
    expect(error.message).toBe('Operation timed out');
  });

  it('works without metadata', () => {
    const error = new WhoisError('transport_failure', 'Connection failed');
    
    expect(error.code).toBe('transport_failure');
    expect(error.server).toBeUndefined();
    expect(error.attempt).toBeUndefined();
    expect(error.cause).toBeUndefined();
  });

  it('includes cause in metadata', () => {
    const originalError = new Error('Original cause');
    const error = new WhoisError('rdap_unavailable', 'RDAP not available', { 
      cause: originalError 
    });
    
    expect(error.cause).toBe(originalError);
  });

  it('serializes to JSON correctly', () => {
    const error = new WhoisError('timeout', 'Timed out', { 
      server: 'example.com', 
      attempt: 3 
    });
    
    const json = error.toJSON();
    expect(json).toEqual({
      name: 'WhoisError',
      message: 'Timed out',
      code: 'timeout',
      server: 'example.com',
      attempt: 3,
    });
  });
});

describe('isWhoisError type guard', () => {
  it('identifies WhoisError instances', () => {
    const error = new WhoisError('transport_failure', 'No transport');
    expect(isWhoisError(error)).toBe(true);
  });

  it('rejects regular Error instances', () => {
    const error = new Error('Regular error');
    expect(isWhoisError(error)).toBe(false);
  });

  it('rejects null and undefined', () => {
    expect(isWhoisError(null)).toBe(false);
    expect(isWhoisError(undefined)).toBe(false);
  });

  it('rejects non-objects', () => {
    expect(isWhoisError('string')).toBe(false);
    expect(isWhoisError(42)).toBe(false);
    expect(isWhoisError(true)).toBe(false);
  });

  it('rejects objects without proper structure', () => {
    expect(isWhoisError({})).toBe(false);
    expect(isWhoisError({ name: 'NotWhoisError' })).toBe(false);
    expect(isWhoisError({ name: 'WhoisError' })).toBe(false); // missing code
    expect(isWhoisError({ name: 'WhoisError', code: 123 })).toBe(false); // code not string
  });
});

describe('mapToWhoisError', () => {
  it('maps Node timeout codes to timeout', () => {
    const originalError = Object.assign(new Error('socket timeout'), { code: 'ETIMEDOUT' });
    const whoisError = mapToWhoisError(originalError, { 
      code: 'transport_failure', 
      message: 'fallback', 
      server: 'test.server', 
      attempt: 1 
    });
    
    expect(whoisError).toBeInstanceOf(WhoisError);
    expect(whoisError.code).toBe('timeout');
    expect(whoisError.server).toBe('test.server');
    expect(whoisError.attempt).toBe(1);
    expect(whoisError.cause).toBe(originalError);
  });

  it('maps other timeout Node codes', () => {
    const codes = ['ETIMEOUT', 'ESOCKETTIMEDOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT'];
    
    codes.forEach(code => {
      const originalError = Object.assign(new Error('timeout'), { code });
      const whoisError = mapToWhoisError(originalError);
      expect(whoisError.code).toBe('timeout');
    });
  });

  it('maps TimeoutError by name', () => {
    const originalError = new Error('Operation timed out');
    originalError.name = 'TimeoutError';
    
    const whoisError = mapToWhoisError(originalError);
    expect(whoisError.code).toBe('timeout');
  });

  it('maps AbortError to aborted', () => {
    const originalError = new Error('The operation was aborted');
    originalError.name = 'AbortError';
    
    const whoisError = mapToWhoisError(originalError, { 
      code: 'transport_failure', 
      message: 'fallback' 
    });
    
    expect(whoisError.code).toBe('aborted');
  });

  it('maps ABORT_ERR code to aborted', () => {
    const originalError = Object.assign(new Error('aborted'), { code: 'ABORT_ERR' });
    
    const whoisError = mapToWhoisError(originalError);
    expect(whoisError.code).toBe('aborted');
  });

  it('maps unsupported transport messages to transport_failure', () => {
    const messages = [
      'Unsupported transport: udp',
      'Transport not available',
      'No transport found',
      'TCP transport not implemented'
    ];
    
    messages.forEach(message => {
      const originalError = new Error(message);
      const whoisError = mapToWhoisError(originalError, { 
        code: 'rdap_unavailable', 
        message: 'fallback' 
      });
      expect(whoisError.code).toBe('transport_failure');
    });
  });

  it('maps RDAP unavailable messages', () => {
    const messages = [
      'RDAP unavailable',
      'RDAP not available for this domain',
      'rdap service down'
    ];
    
    messages.forEach(message => {
      const originalError = new Error(message);
      const whoisError = mapToWhoisError(originalError);
      expect(whoisError.code).toBe('rdap_unavailable');
    });
  });

  it('maps RDAP_UNAVAILABLE code', () => {
    const originalError = Object.assign(new Error('rdap down'), { code: 'RDAP_UNAVAILABLE' });
    
    const whoisError = mapToWhoisError(originalError);
    expect(whoisError.code).toBe('rdap_unavailable');
  });

  it('uses fallback for unrecognized errors', () => {
    const originalError = new Error('Unknown error');
    const whoisError = mapToWhoisError(originalError, {
      code: 'referral_limit',
      message: 'Custom fallback message',
      server: 'custom.server',
      attempt: 5,
    });
    
    expect(whoisError.code).toBe('referral_limit');
    expect(whoisError.message).toBe('Unknown error'); // Original message preserved
    expect(whoisError.server).toBe('custom.server');
    expect(whoisError.attempt).toBe(5);
    expect(whoisError.cause).toBe(originalError);
  });

  it('uses default fallback when no fallback provided', () => {
    const originalError = new Error('Some error');
    const whoisError = mapToWhoisError(originalError);
    
    expect(whoisError.code).toBe('transport_failure');
    expect(whoisError.message).toBe('Some error');
  });

  it('uses fallback message when original has no message', () => {
    const originalError = {};
    const whoisError = mapToWhoisError(originalError, {
      code: 'timeout',
      message: 'Custom message',
    });
    
    expect(whoisError.message).toBe('Custom message');
  });
});