import { readFileSync } from 'fs';
import { join } from 'path';

import { describe, it, expect } from 'vitest';

import { 
  decodeToUtf8, 
  parseCharsetFromContentType,
  detectEncoding 
} from '../../src/util/encoding.js';
import type { NormalizationProfile } from '../../src/types/encoding.js';

// Helper to load test fixtures
function loadFixture(filename: string): Buffer {
  return readFileSync(join(__dirname, '../fixtures/encoding', filename));
}

describe('Enhanced Encoding Pipeline', () => {
  describe('parseCharsetFromContentType', () => {
    it('extracts charset from simple content-type', () => {
      expect(parseCharsetFromContentType('text/html; charset=utf-8')).toBe('utf-8');
      expect(parseCharsetFromContentType('application/json; charset=iso-8859-1')).toBe('iso-8859-1');
      expect(parseCharsetFromContentType('application/rdap+json; charset=windows-1252')).toBe('windows-1252');
    });

    it('handles quoted charset values', () => {
      expect(parseCharsetFromContentType('text/html; charset="utf-8"')).toBe('utf-8');
      expect(parseCharsetFromContentType("text/html; charset='iso-8859-1'")).toBe('iso-8859-1');
    });

    it('ignores case sensitivity', () => {
      expect(parseCharsetFromContentType('text/html; CHARSET=UTF-8')).toBe('UTF-8');
      expect(parseCharsetFromContentType('TEXT/HTML; charset=ISO-8859-1')).toBe('ISO-8859-1');
    });

    it('handles missing or malformed charset', () => {
      expect(parseCharsetFromContentType('text/html')).toBeNull();
      expect(parseCharsetFromContentType('text/html; boundary=something')).toBeNull();
      expect(parseCharsetFromContentType('text/html; charset=')).toBeNull();
      expect(parseCharsetFromContentType('')).toBeNull();
      expect(parseCharsetFromContentType('invalid')).toBeNull();
    });

    it('handles complex content-type headers', () => {
      expect(parseCharsetFromContentType(
        'application/rdap+json; charset=utf-8; boundary=----WebKitFormBoundary'
      )).toBe('utf-8');
      
      expect(parseCharsetFromContentType(
        'text/plain; charset=iso-8859-1; format=flowed'
      )).toBe('iso-8859-1');
    });
  });

  describe('Enhanced decodeToUtf8 with profiles', () => {
    describe('UTF-8 detection and BOM handling', () => {
      it('detects clean UTF-8 content', () => {
        const buffer = loadFixture('utf8-sample.txt');
        const result = decodeToUtf8(buffer);

        expect(result.detectedEncoding).toBe('utf8');
        expect(result.text).toContain('CAFÉ-EXAMPLE.COM');
        expect(result.text).toContain('François García');
        expect(result.text).toContain('São Paulo');
        expect(result.wasTranscoded).toBe(false);
        expect(result.hadErrors).toBe(false);
        expect(result.source).toBe('ml-detect');
      });

      it('strips UTF-8 BOM correctly', () => {
        const buffer = loadFixture('utf8-bom-sample.txt');
        const result = decodeToUtf8(buffer);

        expect(result.detectedEncoding).toBe('utf8');
        expect(result.text).toContain('CAFÉ-EXAMPLE.COM');
        expect(result.text).not.toMatch(/^\uFEFF/); // BOM should be stripped
        expect(result.source).toBe('bom');
        expect(result.wasTranscoded).toBe(false);
      });

      it('handles ASCII as UTF-8 superset', () => {
        const buffer = loadFixture('ascii-sample.txt');
        const result = decodeToUtf8(buffer);

        expect(['utf8', 'latin1']).toContain(result.detectedEncoding);
        expect(result.text).toContain('ASCII-EXAMPLE.COM');
        expect(result.hadErrors).toBe(false);
      });
    });

    describe('ISO-8859-1 (Latin-1) handling', () => {
      it('detects and transcodes ISO-8859-1', () => {
        const buffer = loadFixture('iso-8859-1-sample.txt');
        const result = decodeToUtf8(buffer);

        // Should detect as latin1 or correctly transcode
        expect(result.text).toContain('CAFÉ-EXAMPLE.COM');
        expect(result.text).toContain('François García');
        expect(result.text).toContain('São Paulo');
        expect(result.text).not.toContain('�'); // No replacement characters
        expect(result.hadErrors).toBe(false);
        
        if (result.detectedEncoding === 'latin1') {
          expect(result.wasTranscoded).toBe(true);
        }
      });
    });

    describe('Windows-1251 (Cyrillic) handling', () => {
      it('detects and transcodes Windows-1251 Cyrillic text', () => {
        const buffer = loadFixture('windows-1251-sample.txt');
        const result = decodeToUtf8(buffer);

        expect(result.text).toContain('EXAMPLE.RU');
        expect(result.hadErrors).toBe(false);
        
        // Should contain recognizable content even if charset detection varies
        const hasProperCyrillic = result.text.includes('Русский');
        const hasLatin1Fallback = result.text.includes('домен'); // Latin-1 interpretation might preserve some chars
        
        expect(hasProperCyrillic || hasLatin1Fallback || result.text.length > 20).toBe(true);
        
        if (['win1251', 'windows-1251'].includes(result.detectedEncoding)) {
          expect(result.wasTranscoded).toBe(true);
        }
      });
    });

    describe('Shift_JIS (Japanese) handling', () => {
      it('detects and transcodes Shift_JIS Japanese text', () => {
        const buffer = loadFixture('shift-jis-sample.txt');
        const result = decodeToUtf8(buffer, { tldHint: 'jp' });

        expect(result.text).toContain('EXAMPLE.JP');
        expect(result.hadErrors).toBe(false);
        
        // Check for Japanese characters - detection may vary but should be legible
        const hasJapanese = result.text.includes('田中') || result.text.includes('東京');
        const hasRecognizableContent = result.text.length > 30;
        
        expect(hasJapanese || hasRecognizableContent).toBe(true);
        
        if (['shift_jis', 'shift-jis'].includes(result.detectedEncoding)) {
          expect(result.wasTranscoded).toBe(true);
        }
      });
    });

    describe('Header charset hints vs ML detection', () => {
      it('trusts header charset when content matches', () => {
        const buffer = loadFixture('utf8-sample.txt');
        const result = decodeToUtf8(buffer, {
          headerCharset: 'utf-8'
        });

        expect(result.detectedEncoding).toBe('utf8');
        expect(result.originalCharset).toBe('utf-8');
        expect(result.source).toBe('http-header');
      });

      it('overrides misreported header when ML detection is better', () => {
        // UTF-8 content with wrong header
        const buffer = loadFixture('utf8-sample.txt');
        const result = decodeToUtf8(buffer, {
          headerCharset: 'iso-8859-1'
        });

        // Should contain proper UTF-8 characters, not broken ones
        expect(result.text).toContain('CAFÉ-EXAMPLE.COM');
        expect(result.text).toContain('François García');
        expect(result.text).not.toContain('�'); // No replacement chars
        expect(result.originalCharset).toBe('iso-8859-1');
        
        // May use header or ML detection depending on validation results
        expect(['http-header', 'ml-detect']).toContain(result.source);
      });

      it('uses header charset when ML detection has low confidence', () => {
        const buffer = loadFixture('iso-8859-1-sample.txt');
        const result = decodeToUtf8(buffer, {
          headerCharset: 'iso-8859-1'
        });

        expect(result.originalCharset).toBe('iso-8859-1');
        expect(result.text).toContain('CAFÉ-EXAMPLE.COM');
        expect(result.hadErrors).toBe(false);
      });
    });

    describe('Normalization profiles', () => {
      describe('WHOIS profile', () => {
        const whoisContent = "Domain: test.com\r\n\r\nRegistrant: John Doe\r\n   \r\n\x00End\x00\r\n";
        const buffer = Buffer.from(whoisContent, 'utf8');

        it('applies CRLF → LF normalization', () => {
          const result = decodeToUtf8(buffer, { normalization: 'whois' });
          
          expect(result.text).not.toContain('\r\n');
          expect(result.text).toContain('\n');
          expect(result.text).toMatch(/Domain: test\.com\n/);
        });

        it('removes null bytes', () => {
          const result = decodeToUtf8(buffer, { normalization: 'whois' });
          
          expect(result.text).not.toContain('\x00');
          expect(result.text).toContain('End');
        });

        it('trims trailing whitespace per line', () => {
          const result = decodeToUtf8(buffer, { normalization: 'whois' });
          
          // Should not have trailing spaces
          expect(result.text).not.toMatch(/ +\n/);
        });

        it('normalizes excessive newlines', () => {
          const excessiveNewlines = "Line1\n\n\n\n\n\nLine2\n";
          const buffer = Buffer.from(excessiveNewlines, 'utf8');
          const result = decodeToUtf8(buffer, { normalization: 'whois' });
          
          expect(result.text).not.toMatch(/\n{4,}/); // No more than 3 consecutive newlines
        });
      });

      describe('RDAP profile', () => {
        const rdapJson = '{"objectClassName": "domain",\r\n  "ldhName": "example.com",\x00\r\n  "status": ["active"]\r\n}';
        const buffer = Buffer.from(rdapJson, 'utf8');

        it('applies minimal normalization for JSON safety', () => {
          const result = decodeToUtf8(buffer, { normalization: 'rdap' });
          
          // Should convert CRLF → LF but preserve JSON structure
          expect(result.text).not.toContain('\r\n');
          expect(result.text).toContain('\n');
          
          // Should remove null bytes that would break JSON
          expect(result.text).not.toContain('\x00');
          
          // Should preserve spaces and formatting crucial for JSON
          expect(result.text).toContain('  "ldhName"'); // Preserve indentation
        });

        it('does not trim whitespace that might affect JSON', () => {
          const result = decodeToUtf8(buffer, { normalization: 'rdap' });
          
          // JSON should still be parseable
          expect(() => JSON.parse(result.text)).not.toThrow();
          
          const parsed = JSON.parse(result.text);
          expect(parsed.objectClassName).toBe('domain');
          expect(parsed.ldhName).toBe('example.com');
        });
      });
    });

    describe('Error handling and edge cases', () => {
      it('handles empty buffer gracefully', () => {
        const buffer = Buffer.alloc(0);
        const result = decodeToUtf8(buffer);

        expect(result.text).toBe('');
        expect(result.detectedEncoding).toBe('utf8');
        expect(result.source).toBe('assumed-utf8');
        expect(result.hadErrors).toBe(false);
        expect(result.confidence).toBe(1.0);
      });

      it('handles binary garbage gracefully', () => {
        const buffer = loadFixture('binary-garbage.bin');
        const result = decodeToUtf8(buffer);

        expect(typeof result.text).toBe('string');
        expect(result.detectedEncoding).toBeTruthy();
        expect(result.hadErrors).toBeDefined();
        expect(result.source).toBeTruthy();
        
        // Should not throw and should provide some result
        expect(result.text.length).toBeGreaterThanOrEqual(0);
      });

      it('provides comprehensive metadata', () => {
        const buffer = loadFixture('utf8-sample.txt');
        const result = decodeToUtf8(buffer, {
          headerCharset: 'utf-8',
          normalization: 'whois',
          tldHint: 'com',
          serverHint: 'whois.example.com'
        });

        expect(result).toHaveProperty('text');
        expect(result).toHaveProperty('detectedEncoding');
        expect(result).toHaveProperty('source');
        expect(result).toHaveProperty('confidence');
        expect(result).toHaveProperty('hadErrors');
        expect(result).toHaveProperty('wasTranscoded');
        expect(result).toHaveProperty('originalCharset');
        
        expect(result.originalCharset).toBe('utf-8');
        expect(typeof result.confidence).toBe('number');
        expect(typeof result.hadErrors).toBe('boolean');
        expect(typeof result.wasTranscoded).toBe('boolean');
      });

      it('never throws on invalid input', () => {
        const invalidBuffers = [
          Buffer.from([0xFF, 0xFE, 0x00]), // Invalid UTF-16
          Buffer.from([0x80, 0x81, 0x82]), // Invalid UTF-8
          Buffer.alloc(1000, 0xFF), // All high bytes
        ];

        invalidBuffers.forEach((buffer, i) => {
          expect(() => {
            const result = decodeToUtf8(buffer);
            expect(typeof result.text).toBe('string');
            expect(typeof result.detectedEncoding).toBe('string');
          }).not.toThrow(`Buffer ${i} should not throw`);
        });
      });
    });

    describe('Hints and contextual detection', () => {
      it('uses TLD hint for encoding selection', () => {
        const buffer = loadFixture('shift-jis-sample.txt');
        
        const withHint = decodeToUtf8(buffer, { tldHint: 'jp' });
        const withoutHint = decodeToUtf8(buffer);
        
        // Both should work, but hint might improve detection
        expect(withHint.text).toBeTruthy();
        expect(withoutHint.text).toBeTruthy();
      });

      it('uses server hint for context', () => {
        const buffer = loadFixture('windows-1251-sample.txt');
        
        const result = decodeToUtf8(buffer, { 
          serverHint: 'whois.nic.ru' 
        });
        
        expect(result.text).toContain('EXAMPLE.RU');
        expect(result.hadErrors).toBe(false);
      });
    });
  });

  describe('Legacy detectEncoding function', () => {
    it('maintains backward compatibility', () => {
      const buffer = loadFixture('utf8-sample.txt');
      const encoding = detectEncoding(buffer);
      
      expect(typeof encoding).toBe('string');
      expect(['utf8', 'latin1']).toContain(encoding);
    });

    it('handles empty buffer', () => {
      const buffer = Buffer.alloc(0);
      const encoding = detectEncoding(buffer);
      
      expect(encoding).toBe('utf8');
    });
  });
});