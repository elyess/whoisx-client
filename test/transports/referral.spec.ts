import { describe, it, expect } from 'vitest';

import { parseReferral, extractReferralHost } from '../../src/transports/referral.js';

describe('referral parsing', () => {
  describe('parseReferral', () => {
    it('should parse Registrar WHOIS Server (highest priority)', () => {
      const response = `
Domain Name: EXAMPLE.COM
Registry Domain ID: 2336799_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.registrar.com
Registrar URL: http://www.registrar.com
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer, 'whois.verisign-grs.com');
      
      expect(referral).toEqual({
        host: 'whois.registrar.com',
        scheme: 'whois',
        source: 'registrar',
        raw: 'Registrar WHOIS Server: whois.registrar.com',
      });
    });
    
    it('should parse Registry WHOIS Server', () => {
      const response = `
Registry Domain ID: EXAMPLE_COM-VRSN  
Registry WHOIS Server: whois.registry.com
Updated Date: 2024-01-01T00:00:00Z
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.registry.com',
        scheme: 'whois',
        source: 'registry', 
        raw: 'Registry WHOIS Server: whois.registry.com',
      });
    });
    
    it('should parse generic Whois Server', () => {
      const response = `
Domain Name: example.com
Whois Server: whois.example-registry.com
Status: ok
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.example-registry.com',
        scheme: 'whois',
        source: 'other',
        raw: 'Whois Server: whois.example-registry.com',
      });
    });
    
    it('should parse ReferralServer', () => {
      const response = `
NetRange: 192.168.1.0 - 192.168.1.255
ReferralServer: whois://whois.example-rir.net
NetHandle: NET-192-168-1-0-1
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.example-rir.net',
        scheme: 'whois',
        source: 'other',
        raw: 'ReferralServer: whois://whois.example-rir.net',
      });
    });
    
    it('should parse refer field', () => {
      const response = `
inetnum: 192.168.0.0 - 192.168.255.255
refer: whois.ripe.net
status: ALLOCATED PA
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.ripe.net',
        scheme: 'whois',
        source: 'other',
        raw: 'refer: whois.ripe.net',
      });
    });
    
    it('should parse Referral URL with http scheme', () => {
      const response = `
Domain Status: clientTransferProhibited
Referral URL: http://whois.example.com/
Registry Expiry Date: 2025-01-01T00:00:00Z
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.example.com',
        scheme: 'http',
        source: 'notice',
        raw: 'Referral URL: http://whois.example.com/',
      });
    });
    
    it('should handle IANA server classification', () => {
      const response = `
domain: example.com
whois: whois.iana.org
status: ACTIVE
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.iana.org',
        scheme: 'whois',
        source: 'iana', // Should be classified as IANA despite pattern source 'other'
        raw: 'whois: whois.iana.org',
      });
    });
    
    it('should prioritize higher precedence patterns', () => {
      const response = `
Registry Domain ID: 2336799_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.registrar.com
refer: whois.lower-priority.com
Whois Server: whois.generic.com
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      // Should pick Registrar WHOIS Server (highest priority)
      expect(referral?.host).toBe('whois.registrar.com');
      expect(referral?.source).toBe('registrar');
    });
    
    it('should ignore invalid referral values', () => {
      const invalidValues = [
        'none',
        'not applicable',
        'n/a', 
        'null',
        'undefined',
        '',
        'no',
        'not available'
      ];
      
      for (const invalidValue of invalidValues) {
        const response = `Whois Server: ${invalidValue}`;
        const buffer = Buffer.from(response, 'utf8');
        const referral = parseReferral(buffer);
        expect(referral).toBeNull();
      }
    });
    
    it('should handle case insensitivity', () => {
      const response = `REGISTRAR WHOIS SERVER: WHOIS.REGISTRAR.COM`;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.registrar.com', // Should be normalized to lowercase
        scheme: 'whois',
        source: 'registrar',
        raw: 'REGISTRAR WHOIS SERVER: WHOIS.REGISTRAR.COM',
      });
    });
    
    it('should strip trailing dots from hostnames', () => {
      const response = `Whois Server: whois.example.com.`;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral?.host).toBe('whois.example.com');
    });
    
    it('should handle URLs with ports by stripping them', () => {
      const response = `Referral URL: http://whois.example.com:8080/`;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral?.host).toBe('whois.example.com');
      expect(referral?.scheme).toBe('http');
    });
    
    it('should ignore self-referrals', () => {
      const response = `Whois Server: whois.verisign-grs.com`;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer, 'whois.verisign-grs.com');
      
      expect(referral).toBeNull();
    });
    
    it('should return null for no referrals', () => {
      const response = `
Domain Name: EXAMPLE.COM
Registry Domain ID: 2336799_DOMAIN_COM-VRSN
Creation Date: 2024-01-01T00:00:00Z
      `;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toBeNull();
    });
    
    it('should handle rwhois scheme', () => {
      const response = `ReferralServer: rwhois://rwhois.example.net:4321`;
      const buffer = Buffer.from(response, 'utf8');
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'rwhois.example.net',
        scheme: 'rwhois',
        source: 'other',
        raw: 'ReferralServer: rwhois://rwhois.example.net:4321',
      });
    });
    
    it('should only parse a prefix to avoid large decode cost', () => {
      // Create a large buffer with referral info at the start
      const prefix = `Registrar WHOIS Server: whois.registrar.com\n`;
      const largeSuffix = 'x'.repeat(50000); // 50KB of data
      const response = prefix + largeSuffix;
      const buffer = Buffer.from(response, 'utf8');
      
      const referral = parseReferral(buffer);
      
      expect(referral).toEqual({
        host: 'whois.registrar.com',
        scheme: 'whois',
        source: 'registrar',
        raw: 'Registrar WHOIS Server: whois.registrar.com',
      });
    });
  });
  
  describe('extractReferralHost', () => {
    it('should extract referral host only', () => {
      const response = `Registrar WHOIS Server: whois.registrar.com`;
      const buffer = Buffer.from(response, 'utf8');
      
      const host = extractReferralHost(buffer);
      
      expect(host).toBe('whois.registrar.com');
    });
    
    it('should return null when no referral found', () => {
      const response = `Domain Name: example.com`;
      const buffer = Buffer.from(response, 'utf8');
      
      const host = extractReferralHost(buffer);
      
      expect(host).toBeNull();
    });
  });
});