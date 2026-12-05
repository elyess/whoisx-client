import chardet from 'chardet';
import iconv from 'iconv-lite';

import { TLD_ENCODING_HINTS } from '../data/registry-rules.js';
import type { DecodeOptions, DecodeResult, EncodingProfile, EncodingSource } from '../types.js';

const CHARSET_ALIASES: Readonly<Record<string, string>> = {
  utf8: 'utf-8',
  'utf-8': 'utf-8',
  ascii: 'ascii',
  'us-ascii': 'ascii',
  latin1: 'iso-8859-1',
  'latin-1': 'iso-8859-1',
  iso88591: 'iso-8859-1',
  'iso-8859-1': 'iso-8859-1',
  iso88592: 'iso-8859-2',
  'iso-8859-2': 'iso-8859-2',
  cp1250: 'windows-1250',
  win1250: 'windows-1250',
  cp1251: 'windows-1251',
  win1251: 'windows-1251',
  cp1252: 'windows-1252',
  win1252: 'windows-1252',
  sjis: 'shift_jis',
  'shift-jis': 'shift_jis',
  shiftjis: 'shift_jis',
  shift_jis: 'shift_jis',
  eucjp: 'euc-jp',
  'euc-jp': 'euc-jp',
  euckr: 'euc-kr',
  'euc-kr': 'euc-kr',
  gb2312: 'gb18030',
  gbk: 'gb18030',
  gb18030: 'gb18030',
  koi8r: 'koi8-r',
  'koi8-r': 'koi8-r',
  koi8u: 'koi8-u',
  'koi8-u': 'koi8-u',
  utf16le: 'utf-16le',
  'utf-16le': 'utf-16le',
  utf16be: 'utf-16be',
  'utf-16be': 'utf-16be',
};

const DEFAULT_FALLBACK_ENCODINGS: readonly string[] = [
  'utf-8',
  'windows-1252',
  'iso-8859-1',
  'windows-1251',
  'shift_jis',
  'koi8-r',
  'iso-8859-2',
  'gb18030',
];

const MOJIBAKE_RE = /Ã[\u0080-\u00BF]|Â[\u0080-\u00BF]/g;

export function normalizeCharsetName(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/^["']|["']$/g, '').toLowerCase();
  if (!cleaned) return undefined;
  const mapped = CHARSET_ALIASES[cleaned] ?? cleaned;
  return iconv.encodingExists(mapped) ? mapped : undefined;
}

export function parseCharsetFromContentType(contentType: string | undefined): string | undefined {
  if (!contentType) return undefined;
  const match = /;\s*charset\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s;]+))/i.exec(contentType);
  const raw = match?.[1] ?? match?.[2] ?? match?.[3];
  return normalizeCharsetName(raw);
}

interface BomDetection {
  readonly encoding: string;
  readonly offset: number;
}

function detectBom(buffer: Buffer): BomDetection | undefined {
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    return { encoding: 'utf-8', offset: 3 };
  }
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return { encoding: 'utf-16le', offset: 2 };
  }
  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    return { encoding: 'utf-16be', offset: 2 };
  }
  return undefined;
}

function isPureAscii(buffer: Buffer): boolean {
  for (let i = 0; i < buffer.length; i++) {
    if ((buffer[i] ?? 0) > 0x7f) return false;
  }
  return true;
}

function countReplacementChars(text: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 0xfffd) count++;
  }
  return count;
}

function countControlChars(text: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (
      (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) ||
      (code >= 0x80 && code <= 0x9f)
    ) {
      count++;
    }
  }
  return count;
}

function scoreDecodedText(text: string): {
  readonly replacements: number;
  readonly mojibake: number;
  readonly badControls: number;
  readonly penalty: number;
} {
  const replacements = countReplacementChars(text);
  const mojibake = text.match(MOJIBAKE_RE)?.length ?? 0;
  const badControls = countControlChars(text);
  const penalty = replacements * 10 + mojibake * 3 + badControls * 2;
  return { replacements, mojibake, badControls, penalty };
}

function decodeBuffer(buffer: Buffer, encoding: string): string {
  if (encoding === 'utf-8' || encoding === 'ascii') {
    return buffer.toString('utf8');
  }
  return iconv.decode(buffer, encoding);
}

function detectStatistical(buffer: Buffer): { encoding: string; confidence: number } | undefined {
  try {
    const sample = buffer.length > 65_536 ? buffer.subarray(0, 65_536) : buffer;
    const matches = chardet.analyse(sample);
    for (const match of matches) {
      const normalized = normalizeCharsetName(match.name);
      if (!normalized) continue;
      // chardet 0.8 returns 0..100, normalize to 0..1
      const confidence = match.confidence > 1 ? match.confidence / 100 : match.confidence;
      return { encoding: normalized, confidence: Math.max(0, Math.min(1, confidence)) };
    }
  } catch {
    // ignore detection errors
  }
  return undefined;
}

function normalizeText(text: string, profile: EncodingProfile): string {
  const withoutBom = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  if (profile === 'rdap') {
    // Keep JSON whitespace intact, only strip NUL bytes
    return withoutBom.replace(/\0/g, '');
  }

  const normalized = withoutBom
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .normalize('NFC')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{4,}/g, '\n\n\n');

  return normalized;
}

/** Decodes a WHOIS or RDAP Buffer into UTF-8 text. Never throws. */
export function decodeToUtf8(buffer: Buffer, options: DecodeOptions = {}): DecodeResult {
  const profile: EncodingProfile = options.profile ?? 'whois';
  const fromHeader = parseCharsetFromContentType(options.httpContentType);

  if (buffer.length === 0) {
    return {
      text: '',
      encoding: 'utf-8',
      meta: {
        detected: 'utf-8',
        ...(fromHeader !== undefined && { fromHeader }),
        source: 'empty',
        hadErrors: false,
        wasTranscoded: false,
      },
    };
  }

  const bom = detectBom(buffer);
  if (bom) {
    const slice = buffer.subarray(bom.offset);
    const decoded = decodeBuffer(slice, bom.encoding);
    const score = scoreDecodedText(decoded);
    return {
      text: normalizeText(decoded, profile),
      encoding: 'utf-8',
      meta: {
        detected: bom.encoding,
        ...(fromHeader !== undefined && { fromHeader }),
        source: 'bom',
        confidence: 1,
        hadErrors: score.replacements > 0,
        wasTranscoded: bom.encoding !== 'utf-8',
      },
    };
  }

  if (isPureAscii(buffer)) {
    const decoded = buffer.toString('utf8');
    return {
      text: normalizeText(decoded, profile),
      encoding: 'utf-8',
      meta: {
        detected: 'ascii',
        ...(fromHeader !== undefined && { fromHeader }),
        source: 'utf8-fast',
        confidence: 1,
        hadErrors: false,
        wasTranscoded: false,
      },
    };
  }

  if (fromHeader) {
    const headerDecoded = decodeBuffer(buffer, fromHeader);
    const headerScore = scoreDecodedText(headerDecoded);

    if (headerScore.penalty > 0) {
      // Override a misdeclared header when chardet is >= 80% confident and scores cleaner
      const stat = detectStatistical(buffer);
      if (stat && stat.encoding !== fromHeader && stat.confidence >= 0.8) {
        const statDecoded = decodeBuffer(buffer, stat.encoding);
        const statScore = scoreDecodedText(statDecoded);
        if (statScore.penalty < headerScore.penalty) {
          return {
            text: normalizeText(statDecoded, profile),
            encoding: 'utf-8',
            meta: {
              detected: stat.encoding,
              fromHeader,
              source: 'detected',
              confidence: stat.confidence,
              hadErrors: statScore.replacements > 0,
              wasTranscoded: stat.encoding !== 'utf-8',
            },
          };
        }
      }

      // Also recover when the header claims latin1/win1252 but the body is valid UTF-8
      if (fromHeader !== 'utf-8') {
        const utf8Candidate = buffer.toString('utf8');
        const utf8Score = scoreDecodedText(utf8Candidate);
        if (utf8Score.penalty === 0) {
          return {
            text: normalizeText(utf8Candidate, profile),
            encoding: 'utf-8',
            meta: {
              detected: 'utf-8',
              fromHeader,
              source: 'utf8-fast',
              confidence: 0.95,
              hadErrors: false,
              wasTranscoded: false,
            },
          };
        }
      }
    }

    return {
      text: normalizeText(headerDecoded, profile),
      encoding: 'utf-8',
      meta: {
        detected: fromHeader,
        fromHeader,
        source: 'http-header',
        hadErrors: headerScore.replacements > 0,
        wasTranscoded: fromHeader !== 'utf-8',
      },
    };
  }

  const utf8Candidate = buffer.toString('utf8');
  const utf8Score = scoreDecodedText(utf8Candidate);

  if (utf8Score.penalty === 0) {
    return {
      text: normalizeText(utf8Candidate, profile),
      encoding: 'utf-8',
      meta: {
        detected: 'utf-8',
        source: 'utf8-fast',
        confidence: 0.99,
        hadErrors: false,
        wasTranscoded: false,
      },
    };
  }

  const stat = detectStatistical(buffer);

  const candidates: Array<{ encoding: string; source: EncodingSource; confidence?: number }> = [];
  const seen = new Set<string>();
  const pushCandidate = (
    rawEnc: string | undefined,
    source: EncodingSource,
    confidence?: number,
  ): void => {
    const enc = normalizeCharsetName(rawEnc);
    if (!enc || seen.has(enc)) return;
    seen.add(enc);
    candidates.push({ encoding: enc, source, ...(confidence !== undefined && { confidence }) });
  };

  pushCandidate(options.charsetHint, 'hint');
  if (stat && stat.confidence >= 0.5) {
    pushCandidate(stat.encoding, 'detected', stat.confidence);
  }
  if (options.tldHint) {
    const hints = TLD_ENCODING_HINTS[options.tldHint.toLowerCase()];
    if (hints) {
      for (const h of hints) pushCandidate(h, 'hint');
    }
  }
  if (stat) {
    pushCandidate(stat.encoding, 'detected', stat.confidence);
  }
  for (const fb of DEFAULT_FALLBACK_ENCODINGS) {
    pushCandidate(fb, 'fallback');
  }

  let best: {
    encoding: string;
    source: EncodingSource;
    confidence?: number;
    text: string;
    penalty: number;
    replacements: number;
  } | undefined;

  for (const candidate of candidates) {
    try {
      const decoded = decodeBuffer(buffer, candidate.encoding);
      const score = scoreDecodedText(decoded);
      if (!best || score.penalty < best.penalty) {
        best = {
          encoding: candidate.encoding,
          source: candidate.source,
          ...(candidate.confidence !== undefined && { confidence: candidate.confidence }),
          text: decoded,
          penalty: score.penalty,
          replacements: score.replacements,
        };
        if (score.penalty === 0) break;
      }
    } catch {
      // skip unsupported decoder
    }
  }

  if (best) {
    const hadErrors = best.replacements > 0 || best.penalty > 0;
    return {
      text: normalizeText(best.text, profile),
      encoding: 'utf-8',
      meta: {
        detected: best.encoding,
        source: best.source,
        ...(best.confidence !== undefined && { confidence: best.confidence }),
        hadErrors,
        wasTranscoded: best.encoding !== 'utf-8',
      },
    };
  }

  const fallbackText = buffer.toString('latin1');
  return {
    text: normalizeText(fallbackText, profile),
    encoding: 'utf-8',
    meta: {
      detected: 'iso-8859-1',
      source: 'fallback',
      hadErrors: true,
      wasTranscoded: true,
    },
  };
}
