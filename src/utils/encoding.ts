/**
 * @deprecated This encoding utility is being superseded by src/util/encoding.ts
 * which provides enhanced detection with explicit WHOIS fallbacks and metadata support.
 * 
 * This file remains for backward compatibility with existing code that imports it,
 * but new code should use the enhanced utilities in src/util/encoding.ts instead.
 */

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import chardet from 'chardet';
import iconv from 'iconv-lite';

/**
 * Converts input Buffer or string to UTF-8 string
 *
 * This function implements the library's UTF-8 contract by:
 * 1. Detecting the encoding of Buffer inputs using statistical analysis
 * 2. Transcoding non-UTF-8 encodings to UTF-8 using iconv-lite
 * 3. Providing graceful fallback for malformed inputs
 *
 * @param input - Buffer or string to convert
 * @returns UTF-8 normalized string
 */
export function toUtf8(input: Buffer | string): string {
  if (typeof input === 'string') return input;

  const detected = chardet.detect(input) || 'UTF-8';

  // Fast path for UTF-8 - no transcoding needed
  if (/utf-?8/i.test(detected)) {
    return input.toString('utf8');
  }

  // Transcode to UTF-8
  try {
    return iconv.decode(input, detected);
  } catch {
    // Best-effort fallback for malformed encodings
    return input.toString('utf8');
  }
}

/**
 * Detect encoding of buffer data
 */
export function detectEncoding(buffer: Buffer): string {
  const detected = chardet.detect(buffer);
  return detected || 'utf-8';
}

/**
 * Convert buffer to UTF-8 with specific encoding
 */
export function convertToUTF8(buffer: Buffer, encoding?: string): string {
  if (!encoding) {
    encoding = detectEncoding(buffer);
  }

  // Fast path for UTF-8
  if (/utf-?8/i.test(encoding)) {
    return buffer.toString('utf8');
  }

  // Transcode to UTF-8
  try {
    return iconv.decode(buffer, encoding);
  } catch {
    // Best-effort fallback for malformed encodings
    return buffer.toString('utf8');
  }
}
