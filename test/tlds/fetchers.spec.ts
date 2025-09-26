/**
 * Tests for TLD fetcher utilities
 */

import { describe, it, expect } from 'vitest';

import { parseIanaTldList, mapToSharedSchema } from '../../scripts/tlds/fetchIanaTlds.js';
import { mapRdapBootstrapToSharedSchema } from '../../scripts/tlds/fetchRdapBootstrap.js';

describe('IANA TLD Parser', () => {
  it('should parse IANA TLD list correctly', () => {
    const testInput = `# Version 2023091801, Last Updated Tue Sep 19 07:07:01 2023 UTC
# This file contains a list of all currently registered TLDs
AAA
AARP
AARPA
AB
ABBOTT
ABBVIE
abc
# Some comment
   
adidas
aero
AF
`;

    const result = parseIanaTldList(testInput);
    
    expect(result).toEqual([
      'aaa',
      'aarp', 
      'aarpa',
      'ab',
      'abbott',
      'abbvie',
      'abc',
      'adidas', 
      'aero',
      'af'
    ]);
  });

  it('should filter out invalid TLD formats', () => {
    const testInput = `valid-tld
a
toolongdomainthatexceedssixtytruelcharacterslimitfortlds123456789
-invalid
invalid-
--invalid
valid123
123invalid
UPPERCASE
lowercase`;

    const result = parseIanaTldList(testInput);
    
    expect(result).toEqual([
      'valid-tld',
      'valid123',
      '123invalid',  // TLDs can start with numbers according to our regex
      'uppercase',
      'lowercase'
    ]);
  });

  it('should map TLDs to shared schema format', () => {
    const tlds = ['com', 'org', 'net'];
    const result = mapToSharedSchema(tlds);
    
    expect(result).toEqual([
      { tld: 'com', source: 'iana', rdapBaseUrls: [] },
      { tld: 'org', source: 'iana', rdapBaseUrls: [] },
      { tld: 'net', source: 'iana', rdapBaseUrls: [] }
    ]);
  });
});

describe('RDAP Bootstrap Mapper', () => {
  it('should map RDAP bootstrap registry correctly', () => {
    const testRegistry = {
      version: '1.0',
      publication: '2023-09-19T07:07:01Z',
      description: 'RDAP Bootstrap Registry',
      services: [
        [['com', 'net'], ['https://rdap.verisign.com/com/v1/', 'https://rdap.verisign.com/net/v1/']],
        [['org'], ['https://rdap.pir.org/']],
        [['*.example', 'example'], ['https://rdap.example.com/']],  // Should skip *.example
        [['uk'], ['http://rdap.nominet.uk/']],  // Should skip HTTP URLs
        [['gov'], ['https://rdap.dotgov.gov/']],
      ]
    };

    const result = mapRdapBootstrapToSharedSchema(testRegistry);
    
    expect(result).toEqual([
      {
        tld: 'com',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.verisign.com/com/v1/', 'https://rdap.verisign.com/net/v1/']
      },
      {
        tld: 'example',
        source: 'rdap-bootstrap', 
        rdapBaseUrls: ['https://rdap.example.com/']
      },
      {
        tld: 'gov',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.dotgov.gov/']
      },
      {
        tld: 'net',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.verisign.com/com/v1/', 'https://rdap.verisign.com/net/v1/']
      },
      {
        tld: 'org',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.pir.org/']
      }
    ]);
  });

  it('should deduplicate URLs and skip multi-label patterns', () => {
    const testRegistry = {
      version: '1.0',
      publication: '2023-09-19T07:07:01Z',
      description: 'Test Registry',
      services: [
        [['com'], ['https://rdap.example.com/', 'https://rdap.backup.com/']],
        [['com'], ['https://rdap.example.com/', 'https://rdap.another.com/']],  // Duplicate URL
        [['*.co.uk', 'test'], ['https://rdap.test.com/']],  // Should skip *.co.uk but include test
      ]
    };

    const result = mapRdapBootstrapToSharedSchema(testRegistry);
    
    expect(result).toEqual([
      {
        tld: 'com',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.another.com/', 'https://rdap.backup.com/', 'https://rdap.example.com/']
      },
      {
        tld: 'test',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.test.com/']
      }
    ]);
  });

  it('should handle empty and invalid service entries', () => {
    const testRegistry = {
      version: '1.0',
      publication: '2023-09-19T07:07:01Z', 
      description: 'Test Registry',
      services: [
        'invalid-entry',  // Not an array
        [['test'], []],  // Empty URLs
        [[], ['https://rdap.example.com/']],  // Empty patterns
        [['valid'], ['https://rdap.valid.com/']],  // Valid entry
      ]
    };

    const result = mapRdapBootstrapToSharedSchema(testRegistry);
    
    expect(result).toEqual([
      {
        tld: 'valid',
        source: 'rdap-bootstrap',
        rdapBaseUrls: ['https://rdap.valid.com/']
      }
    ]);
  });
});