import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Buffer } from 'buffer';

import { decodeToUtf8 } from '../../src/util/encoding.js';
import { formatRdapRaw, extractRdapMeta } from '../../src/transports/rdapHttp.js';
import type { DecodedText, EncodingMetadata } from '../../src/types/encoding.js';

describe('API Unified Encoding Pipeline Integration', () => {
  describe('RDAP text formatting integration', () => {
    it('formats RDAP JSON to WHOIS-like text with proper encoding metadata', () => {
      const mockRdapData = {
        objectClassName: 'domain',
        ldhName: 'café-example.com',
        handle: 'D123456789-LROR',
        status: ['active', 'client delete prohibited'],
        events: [
          { eventAction: 'registration', eventDate: '2000-01-01T12:00:00Z' },
          { eventAction: 'last changed', eventDate: '2023-12-15T10:30:00Z' },
          { eventAction: 'expiration', eventDate: '2024-01-01T12:00:00Z' }
        ],
        entities: [{
          handle: 'REG123',
          roles: ['registrar'],
          vcardArray: [
            'vcard',
            [
              ['fn', {}, 'text', 'Example Registrar Inc.'],
              ['org', {}, 'text', 'Example Organization']
            ]
          ],
          publicIds: [{ type: 'IANA Registrar ID', identifier: '1234' }]
        }],
        nameservers: [
          { ldhName: 'ns1.café-example.com' },
          { ldhName: 'ns2.café-example.com' }
        ],
        secureDNS: { delegationSigned: false },
        links: [{ rel: 'self', href: 'https://rdap.verisign.com/com/v1/domain/café-example.com' }],
        rdapConformance: ['rdap_level_0']
      };

      // Test RDAP formatting
      const formattedText = formatRdapRaw(mockRdapData);
      
      // Verify WHOIS-like format
      expect(formattedText).toContain('Domain Name: CAFÉ-EXAMPLE.COM');
      expect(formattedText).toContain('Registry Domain ID: D123456789-LROR');
      expect(formattedText).toContain('Registrar: Example Registrar Inc.');
      expect(formattedText).toContain('Registrar IANA ID: 1234');
      expect(formattedText).toContain('Updated Date: 2023-12-15T10:30:00Z');
      expect(formattedText).toContain('Creation Date: 2000-01-01T12:00:00Z');
      expect(formattedText).toContain('Registry Expiry Date: 2024-01-01T12:00:00Z');
      expect(formattedText).toContain('Domain Status: active');
      expect(formattedText).toContain('Domain Status: client delete prohibited');
      expect(formattedText).toContain('Name Server: NS1.CAFÉ-EXAMPLE.COM');
      expect(formattedText).toContain('Name Server: NS2.CAFÉ-EXAMPLE.COM');
      expect(formattedText).toContain('DNSSEC: unsigned');
      expect(formattedText).toContain('RDAP Server: https://rdap.verisign.com/com/v1/domain/café-example.com');

      // Test metadata extraction
      const metadata = extractRdapMeta(mockRdapData);
      expect(metadata.objectClassName).toBe('domain');
      expect(metadata.ldhName).toBe('café-example.com');
      expect(metadata.handle).toBe('D123456789-LROR');
      expect(Array.isArray(metadata.status)).toBe(true);
      expect(Array.isArray(metadata.events)).toBe(true);
      expect(Array.isArray(metadata.entities)).toBe(true);
      expect(Array.isArray(metadata.nameservers)).toBe(true);
      expect(metadata.rdapConformance).toEqual(['rdap_level_0']);
    });

    it('handles IP network RDAP formatting', () => {
      const ipNetworkData = {
        objectClassName: 'ip network',
        handle: 'NET-192-0-2-0-1',
        startAddress: '192.0.2.0',
        endAddress: '192.0.2.255',
        ipVersion: 'v4',
        name: 'EXAMPLE-NET',
        type: 'ALLOCATED',
        country: 'US',
        events: [
          { eventAction: 'last changed', eventDate: '2023-06-15T14:20:00Z' }
        ],
        entities: [{
          handle: 'EXAMPLEORG',
          roles: ['registrant'],
          vcardArray: ['vcard', [['org', {}, 'text', 'Example Organization']]]
        }],
        links: [{ rel: 'self', href: 'https://rdap.arin.net/registry/ip/192.0.2.0' }]
      };

      const formattedText = formatRdapRaw(ipNetworkData);
      
      expect(formattedText).toContain('NetRange: 192.0.2.0 - 192.0.2.255');
      expect(formattedText).toContain('NetName: EXAMPLE-NET');
      expect(formattedText).toContain('NetHandle: NET-192-0-2-0-1');
      expect(formattedText).toContain('Organization: Example Organization (EXAMPLEORG)');
      expect(formattedText).toContain('Country: US');
      expect(formattedText).toContain('Updated Date: 2023-06-15T14:20:00Z');
      expect(formattedText).toContain('RDAP Server: https://rdap.arin.net/registry/ip/192.0.2.0');
    });

    it('handles ASN RDAP formatting', () => {
      const asnData = {
        objectClassName: 'autnum',
        handle: 'AS64496',
        startAutnum: 64496,
        endAutnum: 64496,
        name: 'EXAMPLE-AS',
        type: 'ALLOCATED',
        country: 'US',
        events: [
          { eventAction: 'last changed', eventDate: '2023-08-10T09:45:00Z' }
        ],
        entities: [{
          handle: 'EXAMPLEORG2',
          roles: ['registrant'],
          vcardArray: ['vcard', [['org', {}, 'text', 'Example AS Organization']]]
        }],
        links: [{ rel: 'self', href: 'https://rdap.arin.net/registry/autnum/64496' }]
      };

      const formattedText = formatRdapRaw(asnData);
      
      expect(formattedText).toContain('ASNumber: 64496');
      expect(formattedText).toContain('ASName: EXAMPLE-AS');
      expect(formattedText).toContain('Organization: Example AS Organization');
      expect(formattedText).toContain('Country: US');
      expect(formattedText).toContain('Updated Date: 2023-08-10T09:45:00Z');
      expect(formattedText).toContain('RDAP Server: https://rdap.arin.net/registry/autnum/64496');
    });
  });

  describe('Transport payload decoding integration', () => {
    it('decodes UTF-8 buffer with RDAP profile', () => {
      const jsonContent = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'café-example.com',
        status: ['active']
      });
      const buffer = Buffer.from(jsonContent, 'utf8');

      const decoded = decodeToUtf8(buffer, {
        headerCharset: 'utf-8',
        normalization: 'rdap'
      });

      expect(decoded.text).toBe(jsonContent);
      expect(decoded.detectedEncoding).toBe('utf8');
      expect(decoded.originalCharset).toBe('utf-8');
      expect(decoded.source).toBe('http-header');
      expect(decoded.wasTranscoded).toBe(false);
      expect(decoded.hadErrors).toBe(false);
    });

    it('decodes Latin-1 buffer with WHOIS profile', () => {
      const whoisContent = 'Domain: EXAMPLE.COM\nRegistrant: François García\n';
      const buffer = Buffer.from(whoisContent, 'latin1');

      const decoded = decodeToUtf8(buffer, {
        normalization: 'whois'
      });

      expect(decoded.text).toContain('François García');
      expect(decoded.detectedEncoding).toBe('latin1');
      expect(decoded.originalCharset).toBeNull();
      expect(decoded.source).toBe('ml-detect');
      expect(decoded.wasTranscoded).toBe(true);
      expect(decoded.hadErrors).toBe(false);
    });

    it('handles empty buffers gracefully', () => {
      const emptyBuffer = Buffer.alloc(0);

      const decoded = decodeToUtf8(emptyBuffer, {
        normalization: 'whois'
      });

      expect(decoded.text).toBe('');
      expect(decoded.detectedEncoding).toBe('utf8');
      expect(decoded.wasTranscoded).toBe(false);
      expect(decoded.hadErrors).toBe(false);
    });

    it('detects and corrects misreported charset headers', () => {
      // UTF-8 content reported as ISO-8859-1
      const jsonContent = JSON.stringify({
        objectClassName: 'domain',
        ldhName: 'münchen-example.de',
        status: ['active']
      });
      const buffer = Buffer.from(jsonContent, 'utf8');

      const decoded = decodeToUtf8(buffer, {
        headerCharset: 'iso-8859-1',
        normalization: 'rdap'
      });

      expect(decoded.text).toContain('münchen-example.de');
      expect(decoded.detectedEncoding).toBe('utf8'); // ML detection corrected it
      expect(decoded.originalCharset).toBe('iso-8859-1'); // Original preserved
      expect(decoded.source).toBe('ml-detect'); // Source shows override
      expect(decoded.wasTranscoded).toBe(false); // Already UTF-8
    });
  });

  describe('Encoding metadata validation', () => {
    it('verifies DecodedText structure from decodeToUtf8', () => {
      const content = 'Domain: EXAMPLE.COM\nRegistrant: François García\n';
      const buffer = Buffer.from(content, 'latin1');
      
      const decoded = decodeToUtf8(buffer, {
        normalization: 'whois'
      });

      // Verify expected DecodedText structure
      expect(typeof decoded.text).toBe('string');
      expect(typeof decoded.detectedEncoding).toBe('string');
      expect(['bom', 'http-header', 'ml-detect', 'assumed-utf8']).toContain(decoded.source);
      expect(typeof decoded.wasTranscoded).toBe('boolean');
      expect(typeof decoded.hadErrors).toBe('boolean');
      
      // Content should be properly decoded
      expect(decoded.text).toContain('François García');
      expect(decoded.detectedEncoding).toBe('latin1');
      expect(decoded.wasTranscoded).toBe(true);
      expect(decoded.hadErrors).toBe(false);
    });
  });

  describe('End-to-end encoding scenarios', () => {
    it('simulates complete RDAP pipeline with charset correction', () => {
      // 1. Mock RDAP JSON with international content
      const rdapData = {
        objectClassName: 'domain',
        ldhName: 'münchen-café.de',
        status: ['active'],
        entities: [{
          roles: ['registrant'],
          vcardArray: ['vcard', [['fn', {}, 'text', 'Björn Müller-García']]]
        }],
        links: [{ rel: 'self', href: 'https://rdap.denic.de/domain/münchen-café.de' }]
      };

      // 2. Encode as UTF-8 buffer (real server response)
      const buffer = Buffer.from(JSON.stringify(rdapData), 'utf8');

      // 3. Decode with misreported charset (server claims ISO-8859-1)
      const decoded = decodeToUtf8(buffer, {
        headerCharset: 'iso-8859-1',
        normalization: 'rdap'
      });

      // 4. Parse JSON from corrected text
      const parsedJson = JSON.parse(decoded.text);

      // 5. Format as WHOIS-like text
      const formattedText = formatRdapRaw(parsedJson);

      // 6. Extract metadata
      const rdapMeta = extractRdapMeta(parsedJson);

      // Verify complete pipeline
      expect(parsedJson.ldhName).toBe('münchen-café.de');
      expect(formattedText).toContain('Domain Name: MÜNCHEN-CAFÉ.DE');
      expect(formattedText).toContain('RDAP Server: https://rdap.denic.de/domain/münchen-café.de');
      expect(rdapMeta.ldhName).toBe('münchen-café.de');

      // Verify encoding was corrected
      expect(decoded.detectedEncoding).toBe('utf8');
      expect(decoded.originalCharset).toBe('iso-8859-1');
      expect(decoded.source).toBe('ml-detect');
      expect(decoded.wasTranscoded).toBe(false);
    });

    it('simulates WHOIS pipeline with Latin-1 transcoding', () => {
      // 1. Create WHOIS response in Latin-1 encoding
      const whoisText = `Domain Name: CAFÉ-EXAMPLE.COM
Registrant: François García
Administrative Contact: José María Hernández
Technical Contact: André Müller
Location: São Paulo, Brasil`;

      const buffer = Buffer.from(whoisText, 'latin1');

      // 2. Decode with WHOIS profile (no charset header)
      const decoded = decodeToUtf8(buffer, {
        normalization: 'whois'
      });

      // Verify transcoding worked
      expect(decoded.text).toContain('CAFÉ-EXAMPLE.COM');
      expect(decoded.text).toContain('François García');
      expect(decoded.text).toContain('José María Hernández');
      expect(decoded.text).toContain('André Müller');
      expect(decoded.text).toContain('São Paulo');
      expect(decoded.text).not.toContain('�'); // No replacement chars

      // Verify metadata
      expect(decoded.detectedEncoding).toBe('latin1');
      expect(decoded.wasTranscoded).toBe(true);
      expect(decoded.hadErrors).toBe(false);
      expect(decoded.source).toBe('ml-detect');
    });
  });
});