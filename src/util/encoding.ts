/**
 * Enhanced encoding detection and decoding utilities for WHOIS responses
 * 
 * This module provides robust encoding detection with explicit fallbacks for
 * common WHOIS server encodings. It replaces the basic detection logic with
 * a more comprehensive approach that includes validation and metadata reporting.
 * 
 * Version 2.0 adds unified decoding pipeline with normalization profiles for
 * consistent handling across WHOIS TCP and RDAP HTTP transports.
 */

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import chardet from 'chardet';
import iconv from 'iconv-lite';

import type {
  DecodedText,
  DecodeOptions,
  EncodingSource,
  NormalizationProfile
} from '../types/encoding.js';

// Configuration constants
const CONFIDENCE_THRESHOLD = 0.6;
const MAX_REPLACEMENT_RATIO = 0.1;
const KNOWN_FALLBACKS = ['iso-8859-1', 'windows-1251', 'shift_jis'] as const;

// Encoding alias mapping for canonical labels
const ENCODING_ALIASES: Record<string, string> = {
  'utf-8': 'utf8',
  'utf8': 'utf8',
  'ascii': 'utf8', // Treat ASCII as UTF-8 superset
  'iso-8859-1': 'latin1',
  'latin1': 'latin1',
  'windows-1251': 'win1251',
  'win1251': 'win1251',
  'shift_jis': 'shift_jis',
  'shift-jis': 'shift_jis', // Common alias
  'cp932': 'shift_jis',
  'sjis': 'shift_jis',
  'windows-1252': 'latin1', // Treat as Latin-1 for WHOIS context
  'cp1252': 'latin1',
};

/**
 * Byte Order Mark detection patterns
 */
const BOM_PATTERNS = {
  'utf8': Buffer.from([0xEF, 0xBB, 0xBF]),
  'utf16le': Buffer.from([0xFF, 0xFE]),
  'utf16be': Buffer.from([0xFE, 0xFF]),
} as const;

/**
 * Detect encoding from Byte Order Mark at buffer start
 * @param buffer - Buffer to check for BOM
 * @returns Detected encoding name or null if no BOM found
 */
function getBomEncoding(buffer: Buffer): string | null {
  for (const [encoding, bom] of Object.entries(BOM_PATTERNS)) {
    if (buffer.length >= bom.length && buffer.subarray(0, bom.length).equals(bom)) {
      return encoding;
    }
  }
  return null;
}

/**
 * Normalize encoding name to canonical iconv-lite label
 * @param encoding - Raw encoding name from detector
 * @returns Canonical encoding name
 */
function canonicalizeEncoding(encoding: string): string {
  const normalized = encoding.toLowerCase().trim();
  return ENCODING_ALIASES[normalized] || normalized;
}

/**
 * Detect if text contains UTF-8 sequences that were decoded as Latin-1
 * This happens when UTF-8 content is incorrectly interpreted as Latin-1
 * @param text - Text to check
 * @returns true if text appears to contain mangled UTF-8 sequences
 */
function detectMangledUtf8InLatin1(text: string): boolean {
  // Common UTF-8 byte sequences that appear as specific Latin-1 character pairs
  // when UTF-8 is decoded as Latin-1:
  // É (0xC3 0x89) -> "Ã\u0089" 
  // ñ (0xC3 0xB1) -> "Ã\u00B1"
  // ç (0xC3 0xA7) -> "Ã\u00A7"
  // à (0xC3 0xA0) -> "Ã\u00A0"
  // etc.
  
  // Look for the Ã character followed by various high-bit Latin-1 characters
  // This is a strong indicator of UTF-8 sequences decoded as Latin-1
  const utf8AsLatin1Pattern = /Ã[\u0080-\u00FF]/g;
  const matches = text.match(utf8AsLatin1Pattern);
  
  return matches !== null && matches.length > 0;
}

/**
 * Attempt to decode buffer with validation
 * @param buffer - Buffer to decode
 * @param encoding - Encoding to try
 * @returns Object with decoded text and validation result
 */
function tryDecodeWithValidation(buffer: Buffer, encoding: string): { text: string; isValid: boolean } {
  try {
    const text = iconv.decode(buffer, encoding);
    
    // Count replacement characters and null bytes
    const replacementCount = (text.match(/�/g) || []).length;
    const nullCount = (text.match(/\0/g) || []).length;
    
    // Calculate replacement ratio
    const totalChars = text.length;
    const replacementRatio = totalChars > 0 ? replacementCount / totalChars : 0;
    
    // Additional check for Latin-1: detect mangled UTF-8 sequences
    let hasMangledUtf8 = false;
    if (encoding === 'latin1' || encoding === 'iso-8859-1') {
      hasMangledUtf8 = detectMangledUtf8InLatin1(text);
    }
    
    // Consider decoding valid if:
    // - Low replacement character ratio
    // - Not excessive null bytes (some null bytes are acceptable in WHOIS)
    // - No mangled UTF-8 sequences (for Latin-1)
    const isValid = replacementRatio <= MAX_REPLACEMENT_RATIO && 
                   nullCount < totalChars * 0.05 && 
                   !hasMangledUtf8;
    
    return { text, isValid };
  } catch (error) {
    // Decoding failed completely
    return { text: '', isValid: false };
  }
}

/**
 * Normalize decoded text for WHOIS responses
 * @param text - Raw decoded text
 * @returns Normalized text
 */
function normalizeText(text: string): string {
  return text
    // Convert CRLF to LF
    .replace(/\r\n/g, '\n')
    // Remove stray null bytes
    .replace(/\0/g, '')
    // Normalize multiple consecutive newlines but preserve intentional formatting
    .replace(/\n{4,}/g, '\n\n\n');
}

/**
 * Detects the most appropriate encoding for a buffer using comprehensive heuristics
 * 
 * Detection algorithm:
 * 1. Check for BOM (Byte Order Mark) - highest priority
 * 2. Use statistical detection with confidence filtering
 * 3. Try explicit WHOIS fallback encodings
 * 4. Default to UTF-8 as final resort
 * 
 * @param buffer - Buffer containing raw bytes to detect encoding for
 * @returns Canonical encoding name compatible with iconv-lite
 */
export function detectEncoding(buffer: Buffer): string {
  if (buffer.length === 0) {
    return 'utf8';
  }

  // Step 1: BOM detection (highest priority)
  const bomEncoding = getBomEncoding(buffer);
  if (bomEncoding) {
    return canonicalizeEncoding(bomEncoding);
  }

  // Step 2: Statistical detection via chardet
  try {
    const detectionResults = chardet.detectAll ? chardet.detectAll(buffer) : [{ name: chardet.detect(buffer), confidence: 0.8 }];
    
    if (Array.isArray(detectionResults)) {
      // Sort by confidence and try each candidate above threshold
      for (const result of detectionResults.sort((a, b) => (b.confidence || 0) - (a.confidence || 0))) {
        if (!result.name || (result.confidence || 0) < CONFIDENCE_THRESHOLD) {
          continue;
        }
        
        const canonical = canonicalizeEncoding(result.name);
        
        // Special handling for ASCII/Latin-1 ambiguity
        if (canonical === 'latin1' || (canonical === 'utf8' && result.name?.toLowerCase() === 'ascii')) {
          const hasHighBytes = buffer.some(byte => byte > 127);
          
          // If no high bytes, prefer UTF-8 over Latin-1
          if (!hasHighBytes) {
            return 'utf8';
          }
          
          // If ASCII was detected but has high bytes, skip this candidate
          if (canonical === 'utf8' && result.name?.toLowerCase() === 'ascii' && hasHighBytes) {
            if ((result.confidence || 0) < 0.9) {
              continue;
            }
          }
        }
        
        // Handle ASCII content that might be misdetected as other encodings
        if (canonical === 'iso-8859-2') {
          const hasHighBytes = buffer.some(byte => byte > 127);
          // If no high bytes, it's pure ASCII which should be treated as UTF-8
          if (!hasHighBytes) {
            return 'utf8';
          }
        }
        
        // Validate the decoding
        const { isValid } = tryDecodeWithValidation(buffer, canonical);
        if (isValid) {
          return canonical;
        }
      }
    }
  } catch (error) {
    // chardet failed, continue to fallbacks
  }

  // Step 3: Try explicit WHOIS fallbacks
  for (const fallbackEncoding of KNOWN_FALLBACKS) {
    const canonical = canonicalizeEncoding(fallbackEncoding);
    const { isValid } = tryDecodeWithValidation(buffer, canonical);
    if (isValid) {
      return canonical;
    }
  }

  // Step 4: Final attempt with UTF-8
  const { isValid: utf8Valid } = tryDecodeWithValidation(buffer, 'utf8');
  if (utf8Valid) {
    return 'utf8';
  }

  // Final resort: always return utf8 to guarantee a result
  return 'utf8';
}

/**
 * Parse charset parameter from Content-Type header
 * 
 * @param contentType - Content-Type header value
 * @returns Extracted charset name or null if not found/invalid
 */
export function parseCharsetFromContentType(contentType: string): string | null {
  if (!contentType || typeof contentType !== 'string') {
    return null;
  }
  
  // Look for charset parameter: text/html; charset=utf-8
  const charsetMatch = contentType.match(/charset\s*=\s*([^;\s]+)/i);
  if (!charsetMatch) {
    return null;
  }
  
  let charset = charsetMatch[1].trim();
  
  // Remove quotes if present
  if ((charset.startsWith('"') && charset.endsWith('"')) ||
      (charset.startsWith("'") && charset.endsWith("'"))) {
    charset = charset.slice(1, -1);
  }
  
  return charset || null;
}

/**
 * Apply normalization profile to decoded text
 * 
 * @param text - Decoded text to normalize
 * @param profile - Normalization profile to apply
 * @returns Normalized text
 */
function applyNormalizationProfile(text: string, profile: NormalizationProfile): string {
  switch (profile) {
    case 'whois': {
      return text
        // Convert CRLF to LF
        .replace(/\r\n/g, '\n')
        // Remove stray null bytes
        .replace(/\0/g, '')
        // Normalize multiple consecutive newlines but preserve intentional formatting
        .replace(/\n{4,}/g, '\n\n\n')
        // Trim excessive trailing whitespace
        .replace(/[ \t]+$/gm, '')
        // Remove trailing control characters (but preserve newlines)
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+$/g, '');
    }
    
    case 'rdap': {
      // Minimal processing for RDAP - just basic cleanup without altering JSON structure
      return text
        // Convert CRLF to LF (safe for JSON)
        .replace(/\r\n/g, '\n')
        // Remove null bytes that would break JSON parsing
        .replace(/\0/g, '');
    }
    
    default:
      return text;
  }
}

/**
 * Compare two decoding results to determine which is better
 * 
 * @param result1 - First decoding result
 * @param result2 - Second decoding result  
 * @returns true if result1 is better than result2
 */
function isBetterDecoding(result1: { text: string; replacementCount: number }, result2: { text: string; replacementCount: number }): boolean {
  // Prefer results with fewer replacement characters
  if (result1.replacementCount !== result2.replacementCount) {
    return result1.replacementCount < result2.replacementCount;
  }
  
  // If replacement counts are equal, prefer longer results (less likely to be corrupted)
  return result1.text.length > result2.text.length;
}

/**
 * Enhanced decoding function with comprehensive metadata and normalization profiles
 * 
 * This function:
 * 1. Honors BOM if present (highest priority)
 * 2. Tries headerCharset if provided and validates result  
 * 3. Uses statistical detection with WHOIS-specific fallbacks
 * 4. Applies appropriate normalization profile
 * 5. Returns comprehensive metadata
 * 
 * @param buffer - Buffer containing raw bytes to decode
 * @param options - Decoding options including charset hints and normalization profile
 * @returns DecodedText object with normalized UTF-8 text and metadata
 */
export function decodeToUtf8(buffer: Buffer, options: DecodeOptions = {}): DecodedText {
  if (buffer.length === 0) {
    return {
      text: '',
      detectedEncoding: 'utf8',
      source: 'assumed-utf8',
      confidence: 1.0,
      hadErrors: false,
      wasTranscoded: false,
      originalCharset: options.headerCharset || null
    };
  }
  
  const {
    headerCharset,
    normalization = 'whois',
    tldHint,
    serverHint
  } = options;
  
  let bestResult: {
    text: string;
    encoding: string;
    source: EncodingSource;
    confidence?: number;
    hadErrors: boolean;
    wasTranscoded: boolean;
  } | null = null;
  
  // Step 1: Check for BOM (highest priority)
  const bomEncoding = getBomEncoding(buffer);
  if (bomEncoding) {
    try {
      const canonical = canonicalizeEncoding(bomEncoding);
      const { text, isValid } = tryDecodeWithValidation(buffer, canonical);
      
      if (isValid) {
        // Strip BOM from text if it's UTF-8
        const cleanText = canonical === 'utf8' && text.startsWith('\uFEFF') 
          ? text.slice(1) 
          : text;
          
        bestResult = {
          text: cleanText,
          encoding: canonical,
          source: 'bom',
          confidence: 1.0,
          hadErrors: !isValid,
          wasTranscoded: canonical !== 'utf8'
        };
      }
    } catch {
      // Continue to other detection methods
    }
  }
  
  // Step 2: Try header charset if provided and no BOM result
  if (!bestResult && headerCharset) {
    try {
      const canonical = canonicalizeEncoding(headerCharset);
      const { text, isValid } = tryDecodeWithValidation(buffer, canonical);
      
      if (isValid) {
        const replacementCount = (text.match(/�/g) || []).length;
        
        bestResult = {
          text,
          encoding: canonical,
          source: 'http-header',
          confidence: isValid ? 0.9 : 0.5,
          hadErrors: !isValid,
          wasTranscoded: canonical !== 'utf8'
        };
        
        // Store for comparison with ML detection
        const headerResult = { text, replacementCount };
        
        // Also try ML detection to compare
        try {
          const mlEncoding = detectEncoding(buffer);
          if (mlEncoding !== canonical) {
            const { text: mlText, isValid: mlValid } = tryDecodeWithValidation(buffer, mlEncoding);
            const mlReplacementCount = (mlText.match(/�/g) || []).length;
            const mlResult = { text: mlText, replacementCount: mlReplacementCount };
            
            // If ML detection yields significantly better results, use it instead
            // Special case: if header result has many replacement characters but ML doesn't, prefer ML
            const headerHasManyReplacements = headerResult.replacementCount > 0;
            const mlHasFewerReplacements = mlReplacementCount < headerResult.replacementCount;
            
            if (mlValid && (isBetterDecoding(mlResult, headerResult) || 
                            (headerHasManyReplacements && mlHasFewerReplacements))) {
              bestResult = {
                text: mlText,
                encoding: mlEncoding,
                source: 'ml-detect',
                confidence: 0.8,
                hadErrors: !mlValid,
                wasTranscoded: mlEncoding !== 'utf8'
              };
            }
          }
        } catch {
          // Continue with header result
        }
      }
    } catch {
      // Continue to ML detection
    }
  }
  
  // Step 3: Statistical detection if no good result yet
  if (!bestResult) {
    const detectedEncoding = detectEncoding(buffer);
    const { text, isValid } = tryDecodeWithValidation(buffer, detectedEncoding);
    
    bestResult = {
      text,
      encoding: detectedEncoding,
      source: 'ml-detect',
      confidence: isValid ? 0.7 : 0.3,
      hadErrors: !isValid,
      wasTranscoded: detectedEncoding !== 'utf8'
    };
  }
  
  // Step 4: Final attempt with UTF-8 if result is poor
  if (bestResult.hadErrors && bestResult.confidence < 0.5) {
    const { text: utf8Text, isValid: utf8Valid } = tryDecodeWithValidation(buffer, 'utf8');
    if (utf8Valid) {
      bestResult = {
        text: utf8Text,
        encoding: 'utf8',
        source: 'assumed-utf8',
        confidence: utf8Valid ? 0.6 : 0.2,
        hadErrors: !utf8Valid,
        wasTranscoded: false
      };
    }
  }
  
  // Apply normalization profile
  const normalizedText = applyNormalizationProfile(bestResult.text, normalization);
  
  return {
    text: normalizedText,
    detectedEncoding: bestResult.encoding,
    source: bestResult.source,
    confidence: bestResult.confidence,
    hadErrors: bestResult.hadErrors,
    wasTranscoded: bestResult.wasTranscoded,
    originalCharset: headerCharset || null
  };
}

/**
 * Legacy decoding function for backward compatibility
 * 
 * @deprecated Use the enhanced decodeToUtf8() function instead
 * @param buffer - Buffer containing raw bytes to decode
 * @returns Object with decoded UTF-8 text and source encoding name
 */
export function decodeToUtf8Legacy(buffer: Buffer): { text: string; encoding: string } {
  if (buffer.length === 0) {
    return { text: '', encoding: 'utf8' };
  }

  // Use the enhanced function with default options
  const result = decodeToUtf8(buffer, { normalization: 'whois' });
  
  return {
    text: result.text,
    encoding: result.detectedEncoding
  };
}
