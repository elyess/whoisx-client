import iconv from 'iconv-lite';
import { describe, expect, it } from 'vitest';

import {
  decodeToUtf8,
  normalizeCharsetName,
  parseCharsetFromContentType,
} from '../src/util/encoding.js';

describe('util/encoding', () => {
  it('parses HTTP Content-Type charset headers accurately', () => {
    expect(parseCharsetFromContentType('application/rdap+json; charset=utf-8')).toBe('utf-8');
    expect(parseCharsetFromContentType('text/plain; charset="ISO-8859-1"')).toBe('iso-8859-1');
    expect(parseCharsetFromContentType("text/plain; charset='win1251'")).toBe('windows-1251');
    expect(parseCharsetFromContentType('application/json')).toBeUndefined();
    expect(normalizeCharsetName('SJIS')).toBe('shift_jis');
  });

  it('handles empty buffers and pure ASCII fast path', () => {
    const empty = decodeToUtf8(Buffer.alloc(0));
    expect(empty.text).toBe('');
    expect(empty.meta.source).toBe('empty');

    const ascii = decodeToUtf8(Buffer.from('Domain Name: EXAMPLE.COM\r\nRegistrar: Test\r\n'));
    expect(ascii.text).toBe('Domain Name: EXAMPLE.COM\nRegistrar: Test\n');
    expect(ascii.meta.source).toBe('utf8-fast');
    expect(ascii.meta.wasTranscoded).toBe(false);
  });

  it('strips UTF-8 and UTF-16 BOMs and decodes accurately', () => {
    const utf8Bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('Café München', 'utf8')]);
    const res8 = decodeToUtf8(utf8Bom);
    expect(res8.text).toBe('Café München');
    expect(res8.meta.source).toBe('bom');
    expect(res8.meta.detected).toBe('utf-8');

    const utf16le = Buffer.concat([
      Buffer.from([0xff, 0xfe]),
      iconv.encode('Domain: тест.рф', 'utf-16le'),
    ]);
    const res16 = decodeToUtf8(utf16le);
    expect(res16.text).toBe('Domain: тест.рф');
    expect(res16.meta.source).toBe('bom');
    expect(res16.meta.wasTranscoded).toBe(true);
  });

  it('transcodes legacy Cyrillic (Windows-1251), Japanese (Shift_JIS), and Latin-1 buffers', () => {
    const ruBuf = iconv.encode('Организация: ООО Тестовая Компания\r\n', 'windows-1251');
    const ru = decodeToUtf8(ruBuf, { tldHint: 'ru' });
    expect(ru.text).toContain('Организация: ООО Тестовая Компания');
    expect(ru.encoding).toBe('utf-8');

    const jpBuf = iconv.encode('登録者名: 日本テスト株式会社\r\n', 'shift_jis');
    const jp = decodeToUtf8(jpBuf, { tldHint: 'jp' });
    expect(jp.text).toContain('登録者名: 日本テスト株式会社');

    const latin1Buf = iconv.encode('Registrant: Müller & Söhne GmbH\r\n', 'iso-8859-1');
    const de = decodeToUtf8(latin1Buf, { tldHint: 'de' });
    expect(de.text).toContain('Müller & Söhne GmbH');
  });

  it('recovers from misdeclared HTTP Content-Type charset headers', () => {
    // Actual UTF-8 JSON body falsely labeled as iso-8859-1
    const utf8Body = Buffer.from('{"ldhName":"example.de","name":"Bücher GmbH"}', 'utf8');
    const res = decodeToUtf8(utf8Body, {
      httpContentType: 'application/rdap+json; charset=iso-8859-1',
      profile: 'rdap',
    });
    expect(res.text).toBe('{"ldhName":"example.de","name":"Bücher GmbH"}');

    // Non-Latin (Japanese) UTF-8 JSON body falsely labeled as iso-8859-1
    const jpUtf8Body = Buffer.from('{"ldhName":"example.jp","name":"日本テスト株式会社"}', 'utf8');
    const jpRes = decodeToUtf8(jpUtf8Body, {
      httpContentType: 'application/rdap+json; charset=iso-8859-1',
      profile: 'rdap',
    });
    expect(jpRes.text).toBe('{"ldhName":"example.jp","name":"日本テスト株式会社"}');
  });

  it('preserves whitespace in rdap profile while normalizing whois profile', () => {
    const raw = Buffer.from('Line 1   \r\n\r\n\r\n\r\n\r\nLine 2\0\r\n');
    const whoisRes = decodeToUtf8(raw, { profile: 'whois' });
    expect(whoisRes.text).toBe('Line 1\n\n\nLine 2\n');

    const rdapRes = decodeToUtf8(raw, { profile: 'rdap' });
    expect(rdapRes.text).toBe('Line 1   \r\n\r\n\r\n\r\n\r\nLine 2\r\n');
  });

  it('never throws on arbitrary binary garbage', () => {
    const garbage = Buffer.from([0x80, 0x81, 0xff, 0xfe, 0x00, 0x01, 0x99, 0xaa, 0xbb]);
    const res = decodeToUtf8(garbage);
    expect(res.encoding).toBe('utf-8');
    expect(typeof res.text).toBe('string');
  });
});
