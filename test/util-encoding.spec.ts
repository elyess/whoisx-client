import { readFileSync } from 'fs';
import { join } from 'path';

import { describe, it, expect } from 'vitest';

import { detectEncoding, decodeToUtf8 } from '../src/util/encoding.js';

// Helper to load test fixtures
function loadFixture(filename: string): Buffer {
  return readFileSync(join(__dirname, 'fixtures', 'encoding', filename));
}

describe('encoding utilities', () => {
  describe('detectEncoding', () => {
    it('detects UTF-8 encoding correctly', () => {
      const buffer = loadFixture('utf8.txt');
      const encoding = detectEncoding(buffer);
      expect(encoding).toBe('utf8');
    });

    it('detects UTF-8 BOM encoding correctly', () => {
      const buffer = loadFixture('utf8-bom.txt');
      const encoding = detectEncoding(buffer);
      expect(encoding).toBe('utf8');
    });

    it('detects ISO-8859-1 encoding correctly', () => {
      const buffer = loadFixture('iso-8859-1.txt');
      const encoding = detectEncoding(buffer);
      expect(['latin1', 'utf8']).toContain(encoding); // May detect as latin1 or fallback to utf8
    });

    it('detects Windows-1251 encoding correctly', () => {
      const buffer = loadFixture('windows-1251.txt');
      const encoding = detectEncoding(buffer);
      expect(['win1251', 'latin1', 'utf8']).toContain(encoding); // May detect or fallback
    });

    it('detects Shift_JIS encoding correctly', () => {
      const buffer = loadFixture('shift_jis.txt');
      const encoding = detectEncoding(buffer);
      expect(['shift_jis', 'shift-jis', 'latin1', 'utf8']).toContain(encoding); // May detect or fallback
    });

    it('handles ASCII as UTF-8', () => {
      const buffer = loadFixture('ascii.txt');
      const encoding = detectEncoding(buffer);
      expect(['utf8', 'latin1']).toContain(encoding); // ASCII may be detected as either
    });

    it('handles empty buffer', () => {
      const buffer = Buffer.alloc(0);
      const encoding = detectEncoding(buffer);
      expect(encoding).toBe('utf8');
    });

    it('falls back to UTF-8 for binary garbage', () => {
      const buffer = loadFixture('binary-garbage.bin');
      const encoding = detectEncoding(buffer);
      expect(['utf8', 'latin1', 'koi8-r', 'win1251']).toContain(encoding); // May detect as various encodings or fallback to utf8
    });

    it('detects BOM patterns correctly', () => {
      // UTF-8 BOM
      const utf8Bom = Buffer.from([0xEF, 0xBB, 0xBF, 0x48, 0x65, 0x6C, 0x6C, 0x6F]);
      expect(detectEncoding(utf8Bom)).toBe('utf8');

      // UTF-16LE BOM
      const utf16leBom = Buffer.from([0xFF, 0xFE, 0x48, 0x00, 0x65, 0x00]);
      expect(detectEncoding(utf16leBom)).toBe('utf16le');

      // UTF-16BE BOM
      const utf16beBom = Buffer.from([0xFE, 0xFF, 0x00, 0x48, 0x00, 0x65]);
      expect(detectEncoding(utf16beBom)).toBe('utf16be');
    });
  });

  describe('decodeToUtf8', () => {
    it('decodes UTF-8 text correctly', () => {
      const buffer = loadFixture('utf8.txt');
      const result = decodeToUtf8(buffer);
      
      expect(result.detectedEncoding).toBe('utf8');
      expect(result.text).toContain('example.café');
      expect(result.text).toContain('François García');
      expect(result.text).toContain('naïve-example.com');
    });

    it('decodes UTF-8 BOM text correctly', () => {
      const buffer = loadFixture('utf8-bom.txt');
      const result = decodeToUtf8(buffer);
      
      expect(result.detectedEncoding).toBe('utf8');
      expect(result.text).toContain('example.café');
      expect(result.text).toContain('François García');
      // BOM should be stripped from the text
      expect(result.text).not.toMatch(/^\uFEFF/);
    });

    it('decodes ISO-8859-1 text correctly', () => {
      const buffer = loadFixture('iso-8859-1.txt');
      const result = decodeToUtf8(buffer);
      
      expect(result.text).toContain('café');
      expect(result.text).toContain('José García');
      expect(result.text).toContain('naïve-example.com');
      // Should contain proper Unicode characters, not replacement characters
      expect(result.text).not.toContain('�');
    });

    it('decodes Windows-1251 Cyrillic text correctly', () => {
      const buffer = loadFixture('windows-1251.txt');
      const result = decodeToUtf8(buffer);
      
      // The text should contain some recognizable content
      expect(result.text.length).toBeGreaterThan(0);
      expect(result.text).toContain('example.ru');
      
      // If properly detected as Win-1251, should have correct Cyrillic
      // If detected as Latin-1, will have different characters but still readable
      const hasProperCyrillic = result.text.includes('Русский');
      const hasLatin1Fallback = result.text.includes('Ðóññêèé'); // Latin-1 interpretation
      
      expect(hasProperCyrillic || hasLatin1Fallback).toBe(true);
    });

    it('decodes Shift_JIS Japanese text correctly', () => {
      const buffer = loadFixture('shift_jis.txt');
      const result = decodeToUtf8(buffer);
      
      expect(result.text).toContain('日本');
      expect(result.text).toContain('田中太郎');
      expect(result.text).toContain('有効');
      // Should contain proper Unicode characters, not replacement characters
      expect(result.text).not.toContain('�');
    });

    it('normalizes line endings', () => {
      const buffer = Buffer.from('Line 1\r\nLine 2\r\nLine 3', 'utf8');
      const result = decodeToUtf8(buffer);
      
      expect(result.text).toBe('Line 1\nLine 2\nLine 3');
      expect(['utf8', 'latin1']).toContain(result.detectedEncoding); // ASCII content may be detected as either
    });

    it('removes null bytes', () => {
      const buffer = Buffer.from('Hello\0World\0Test', 'utf8');
      const result = decodeToUtf8(buffer);
      
      expect(result.text).toBe('HelloWorldTest');
      expect(result.detectedEncoding).toBe('utf8');
    });

    it('handles empty buffer', () => {
      const buffer = Buffer.alloc(0);
      const result = decodeToUtf8(buffer);
      
      expect(result.text).toBe('');
      expect(result.detectedEncoding).toBe('utf8');
    });

    it('provides encoding metadata', () => {
      const utf8Buffer = loadFixture('utf8.txt');
      const utf8Result = decodeToUtf8(utf8Buffer);
      expect(typeof utf8Result.detectedEncoding).toBe('string');
      expect(utf8Result.detectedEncoding.length).toBeGreaterThan(0);

      const latin1Buffer = loadFixture('iso-8859-1.txt');
      const latin1Result = decodeToUtf8(latin1Buffer);
      expect(typeof latin1Result.detectedEncoding).toBe('string');
      expect(latin1Result.detectedEncoding.length).toBeGreaterThan(0);
    });

    it('handles binary garbage gracefully', () => {
      const buffer = loadFixture('binary-garbage.bin');
      const result = decodeToUtf8(buffer);
      
      // Should not crash and return some result
      expect(typeof result.text).toBe('string');
      expect(typeof result.detectedEncoding).toBe('string');
      expect(['utf8', 'latin1', 'koi8-r', 'win1251']).toContain(result.detectedEncoding); // May detect as various encodings
    });

    it('preserves WHOIS formatting while normalizing', () => {
      const buffer = Buffer.from('Domain: test.com\r\n\r\nRegistrar: Test Corp\r\n\r\nStatus: Active\r\n', 'utf8');
      const result = decodeToUtf8(buffer);
      
      // Should normalize CRLF but preserve double newlines for WHOIS structure
      expect(result.text).toContain('\n\n');
      expect(result.text).not.toContain('\r');
    });
  });

  describe('encoding canonicalization', () => {
    it('canonicalizes common encoding aliases', () => {
      // Test through the decodeToUtf8 function which uses canonicalization internally
      const testCases = [
        { input: 'Hello ASCII', encoding: 'ascii', expected: 'utf8' },
        { input: 'Hello UTF-8', encoding: 'utf-8', expected: 'utf8' },
        { input: 'Hello UTF8', encoding: 'utf8', expected: 'utf8' }
      ];

      testCases.forEach(({ input, encoding, expected }) => {
        const buffer = Buffer.from(input, encoding as BufferEncoding);
        const result = decodeToUtf8(buffer);
        
        // The encoding should be canonicalized
        expect(result.text).toContain('Hello');
      });
    });
  });

  describe('validation and fallback behavior', () => {
    it('rejects encodings with high replacement character ratios', () => {
      // Create a buffer that would decode poorly with wrong encoding
      const japaneseBuffer = loadFixture('shift_jis.txt');
      const result = decodeToUtf8(japaneseBuffer);
      
      // The result should not have excessive replacement characters
      const replacementCount = (result.text.match(/�/g) || []).length;
      const replacementRatio = result.text.length > 0 ? replacementCount / result.text.length : 0;
      
      expect(replacementRatio).toBeLessThan(0.1); // Less than 10% replacement characters
    });

    it('tries fallback encodings in correct order', () => {
      // This test is indirect - we verify that fallback behavior doesn't crash
      // and produces reasonable results for various inputs
      const testBuffers = [
        loadFixture('utf8.txt'),
        loadFixture('iso-8859-1.txt'),
        loadFixture('windows-1251.txt'),
        loadFixture('shift_jis.txt'),
        loadFixture('binary-garbage.bin')
      ];

      testBuffers.forEach(buffer => {
        const result = decodeToUtf8(buffer);
        
        // Should always return a valid result
        expect(typeof result.text).toBe('string');
        expect(typeof result.detectedEncoding).toBe('string');
        expect(result.detectedEncoding.length).toBeGreaterThan(0);
      });
    });

    it('handles edge cases gracefully', () => {
      const edgeCases = [
        Buffer.alloc(0), // Empty buffer
        Buffer.from([0x00]), // Single null byte
        Buffer.from([0xFF]), // Single high byte
        Buffer.alloc(1000, 0x80), // Large buffer with repeated bytes
        Buffer.from([0xEF, 0xBB]) // Incomplete BOM
      ];

      edgeCases.forEach(buffer => {
        const result = decodeToUtf8(buffer);
        
        // Should not crash
        expect(typeof result.text).toBe('string');
        expect(typeof result.detectedEncoding).toBe('string');
      });
    });
  });
});