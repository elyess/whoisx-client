/**
 * Metadata Transport Implementation
 * 
 * Provides fallback information gathering using DNS lookups and other
 * metadata sources when RDAP and WHOIS are unavailable or fail.
 */

import { HttpTransport, createSuccessResult } from '../transport.js';
import type { 
  QueryInfo, 
  TransportOptions, 
  TransportResult, 
  TransportProtocol 
} from '../types.js';
import { promises as dns } from 'dns';

// ============================================================================
// Metadata Transport Implementation
// ============================================================================

export class MetadataTransport extends HttpTransport {
  readonly protocol: TransportProtocol = 'metadata';
  readonly name: string = 'Metadata';

  /**
   * Execute metadata gathering for the query
   */
  async executeQuery(
    query: QueryInfo,
    endpoint: string,
    options?: TransportOptions
  ): Promise<TransportResult> {
    try {
      let data: any;

      // Different approaches based on query type
      switch (query.type) {
        case 'domain':
          data = await this.gatherDomainMetadata(query.normalized, options);
          break;
        case 'ipv4':
        case 'ipv6':
          data = await this.gatherIpMetadata(query.normalized, options);
          break;
        case 'asn':
          data = await this.gatherAsnMetadata(query.normalized, options);
          break;
        default:
          data = await this.gatherGenericMetadata(query.normalized, options);
      }

      return createSuccessResult(
        data,
        this.protocol,
        endpoint,
        {
          queryType: query.type,
          fallbackSource: this.getFallbackSourceType(endpoint),
        }
      );

    } catch (error) {
      // Let BaseTransport handle error normalization
      throw error;
    }
  }

  /**
   * Gather metadata for domain queries
   */
  private async gatherDomainMetadata(domain: string, options?: TransportOptions): Promise<any> {
    const metadata: any = {
      domain,
      queryType: 'domain',
      source: 'metadata',
      timestamp: new Date().toISOString(),
    };

    try {
      // DNS lookups
      const dnsData = await this.performDnsLookups(domain, options);
      metadata.dns = dnsData;

      // Basic domain analysis
      metadata.analysis = this.analyzeDomain(domain);

      // Check if domain appears to be active based on DNS
      metadata.isDnsActive = this.isDomainDnsActive(dnsData);

    } catch (error) {
      metadata.dnsError = error instanceof Error ? error.message : String(error);
      metadata.isDnsActive = false;
    }

    return metadata;
  }

  /**
   * Gather metadata for IP queries
   */
  private async gatherIpMetadata(ip: string, options?: TransportOptions): Promise<any> {
    const metadata: any = {
      ip,
      queryType: this.getIpVersion(ip) === 4 ? 'ipv4' : 'ipv6',
      source: 'metadata',
      timestamp: new Date().toISOString(),
    };

    try {
      // Reverse DNS lookup
      const hostnames = await dns.reverse(ip);
      metadata.reverseDns = hostnames;
      metadata.hasReverseDns = hostnames.length > 0;

      // IP analysis
      metadata.analysis = this.analyzeIp(ip);

    } catch (error) {
      metadata.reverseDnsError = error instanceof Error ? error.message : String(error);
      metadata.hasReverseDns = false;
    }

    return metadata;
  }

  /**
   * Gather metadata for ASN queries
   */
  private async gatherAsnMetadata(asn: string, options?: TransportOptions): Promise<any> {
    const metadata: any = {
      asn,
      queryType: 'asn',
      source: 'metadata',
      timestamp: new Date().toISOString(),
    };

    // Basic ASN analysis
    const asnNumber = asn.replace(/^AS/i, '');
    metadata.asnNumber = parseInt(asnNumber, 10);
    metadata.analysis = this.analyzeAsn(metadata.asnNumber);

    return metadata;
  }

  /**
   * Gather generic metadata
   */
  private async gatherGenericMetadata(query: string, options?: TransportOptions): Promise<any> {
    return {
      query,
      queryType: 'unknown',
      source: 'metadata',
      timestamp: new Date().toISOString(),
      analysis: {
        length: query.length,
        hasSpecialChars: /[^a-zA-Z0-9.-]/.test(query),
        isPossibleDomain: /^[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9]$/.test(query) && query.includes('.'),
        isPossibleIp: /^\d{1,3}(\.\d{1,3}){3}$/.test(query) || /[a-fA-F0-9:]+/.test(query),
      },
    };
  }

  /**
   * Perform comprehensive DNS lookups for a domain
   */
  private async performDnsLookups(domain: string, options?: TransportOptions): Promise<any> {
    const timeout = options?.timeout || 5000;
    const dnsData: any = {};

    // Set up timeout for DNS operations
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('DNS lookup timeout')), timeout);
    });

    try {
      // A record lookup
      try {
        const aRecords = await Promise.race([dns.resolve4(domain), timeoutPromise]) as string[];
        dnsData.a = aRecords;
      } catch (error) {
        dnsData.aError = error instanceof Error ? error.message : String(error);
      }

      // AAAA record lookup  
      try {
        const aaaaRecords = await Promise.race([dns.resolve6(domain), timeoutPromise]) as string[];
        dnsData.aaaa = aaaaRecords;
      } catch (error) {
        dnsData.aaaaError = error instanceof Error ? error.message : String(error);
      }

      // MX record lookup
      try {
        const mxRecords = await Promise.race([dns.resolveMx(domain), timeoutPromise]) as any[];
        dnsData.mx = mxRecords.map(record => ({
          exchange: record.exchange,
          priority: record.priority,
        }));
      } catch (error) {
        dnsData.mxError = error instanceof Error ? error.message : String(error);
      }

      // NS record lookup
      try {
        const nsRecords = await Promise.race([dns.resolveNs(domain), timeoutPromise]) as string[];
        dnsData.ns = nsRecords;
      } catch (error) {
        dnsData.nsError = error instanceof Error ? error.message : String(error);
      }

      // TXT record lookup
      try {
        const txtRecords = await Promise.race([dns.resolveTxt(domain), timeoutPromise]) as string[][];
        dnsData.txt = txtRecords.map(record => record.join(''));
      } catch (error) {
        dnsData.txtError = error instanceof Error ? error.message : String(error);
      }

      // SOA record lookup
      try {
        const soaRecord = await Promise.race([dns.resolveSoa(domain), timeoutPromise]) as any;
        dnsData.soa = {
          nsname: soaRecord.nsname,
          hostmaster: soaRecord.hostmaster,
          serial: soaRecord.serial,
          refresh: soaRecord.refresh,
          retry: soaRecord.retry,
          expire: soaRecord.expire,
          minttl: soaRecord.minttl,
        };
      } catch (error) {
        dnsData.soaError = error instanceof Error ? error.message : String(error);
      }

    } catch (error) {
      dnsData.generalError = error instanceof Error ? error.message : String(error);
    }

    return dnsData;
  }

  /**
   * Analyze domain structure and properties
   */
  private analyzeDomain(domain: string): any {
    const labels = domain.split('.');
    const tld = labels[labels.length - 1];
    const sld = labels.length > 1 ? labels[labels.length - 2] : null;

    return {
      labels: labels.length,
      tld,
      sld,
      isSubdomain: labels.length > 2,
      hasWww: domain.startsWith('www.'),
      isInternational: /[^\x00-\x7F]/.test(domain) || domain.includes('xn--'),
      length: domain.length,
      commonTld: this.isCommonTld(tld),
      suspiciousPattern: this.hasSuspiciousPattern(domain),
    };
  }

  /**
   * Analyze IP address properties
   */
  private analyzeIp(ip: string): any {
    const version = this.getIpVersion(ip);
    
    const analysis: any = {
      version,
      isPrivate: this.isPrivateIp(ip),
      isReserved: this.isReservedIp(ip),
      isLoopback: this.isLoopbackIp(ip),
    };

    if (version === 4) {
      const octets = ip.split('.').map(Number);
      analysis.octets = octets;
      analysis.class = this.getIpv4Class(octets[0]);
    }

    return analysis;
  }

  /**
   * Analyze ASN properties
   */
  private analyzeAsn(asnNumber: number): any {
    return {
      number: asnNumber,
      is16Bit: asnNumber <= 65535,
      is32Bit: asnNumber > 65535,
      isPrivate: (asnNumber >= 64512 && asnNumber <= 65534) || (asnNumber >= 4200000000 && asnNumber <= 4294967294),
      isReserved: asnNumber === 0 || asnNumber === 23456 || (asnNumber >= 65535 && asnNumber <= 65551),
    };
  }

  /**
   * Check if domain appears active based on DNS records
   */
  private isDomainDnsActive(dnsData: any): boolean {
    // Domain is considered active if it has any functional DNS records
    return !!(
      (dnsData.a && dnsData.a.length > 0) ||
      (dnsData.aaaa && dnsData.aaaa.length > 0) ||
      (dnsData.mx && dnsData.mx.length > 0) ||
      (dnsData.ns && dnsData.ns.length > 0)
    );
  }

  /**
   * Determine IP version
   */
  private getIpVersion(ip: string): number {
    return ip.includes(':') ? 6 : 4;
  }

  /**
   * Check if IP is private/internal
   */
  private isPrivateIp(ip: string): boolean {
    if (ip.includes(':')) {
      // IPv6 private ranges
      return ip.startsWith('fc') || ip.startsWith('fd') || ip === '::1';
    } else {
      // IPv4 private ranges
      const octets = ip.split('.').map(Number);
      return (
        octets[0] === 10 ||
        (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (octets[0] === 192 && octets[1] === 168) ||
        (octets[0] === 127)
      );
    }
  }

  /**
   * Check if IP is in reserved range
   */
  private isReservedIp(ip: string): boolean {
    if (ip.includes(':')) {
      // IPv6 reserved
      return ip.startsWith('::') || ip.startsWith('2001:db8');
    } else {
      // IPv4 reserved
      const octets = ip.split('.').map(Number);
      return (
        octets[0] === 0 ||
        octets[0] === 169 && octets[1] === 254 ||
        octets[0] >= 224 && octets[0] <= 255
      );
    }
  }

  /**
   * Check if IP is loopback
   */
  private isLoopbackIp(ip: string): boolean {
    return ip === '::1' || ip.startsWith('127.');
  }

  /**
   * Get IPv4 class
   */
  private getIpv4Class(firstOctet: number): string {
    if (firstOctet >= 1 && firstOctet <= 126) return 'A';
    if (firstOctet >= 128 && firstOctet <= 191) return 'B';
    if (firstOctet >= 192 && firstOctet <= 223) return 'C';
    if (firstOctet >= 224 && firstOctet <= 239) return 'D';
    if (firstOctet >= 240 && firstOctet <= 255) return 'E';
    return 'unknown';
  }

  /**
   * Check if TLD is commonly used
   */
  private isCommonTld(tld: string): boolean {
    const commonTlds = new Set([
      'com', 'net', 'org', 'edu', 'gov', 'mil', 'int',
      'co', 'io', 'ai', 'me', 'tv', 'cc', 'ly',
      'uk', 'de', 'fr', 'jp', 'cn', 'ru', 'br', 'au', 'ca',
    ]);
    return commonTlds.has(tld.toLowerCase());
  }

  /**
   * Check for suspicious domain patterns
   */
  private hasSuspiciousPattern(domain: string): boolean {
    const suspiciousPatterns = [
      /\d{4,}/,  // Long sequences of numbers
      /[0-9]{2,}[a-z]{2,}[0-9]{2,}/, // Number-letter-number pattern
      /[a-z]{1}[0-9]{5,}/, // Single letter followed by many numbers
      /[-]{2,}/, // Multiple consecutive hyphens
    ];

    return suspiciousPatterns.some(pattern => pattern.test(domain));
  }

  /**
   * Determine fallback source type from endpoint
   */
  private getFallbackSourceType(endpoint: string): string {
    if (endpoint.includes('dns')) return 'dns';
    if (endpoint.includes('metadata')) return 'metadata';
    return 'analysis';
  }

  /**
   * Metadata transport supports all query types as fallback
   */
  supportsQueryType(queryType: QueryInfo['type']): boolean {
    return true; // Metadata transport supports everything as fallback
  }

  /**
   * Validate metadata endpoint (very permissive)
   */
  validateEndpoint(endpoint: string): boolean {
    // Metadata endpoints can be URLs or simple identifiers
    return endpoint && endpoint.length > 0;
  }

  /**
   * Shorter timeout for metadata since it's mainly DNS lookups
   */
  getDefaultTimeout(): number {
    return 8000; // 8 seconds
  }
}

// ============================================================================
// Metadata Utilities
// ============================================================================

/**
 * Extract key information from metadata response for quick summary
 */
export function extractMetadataSummary(metadataData: any): {
  queryType?: string;
  isDnsActive?: boolean;
  hasReverseDns?: boolean;
  isPrivate?: boolean;
  analysis?: any;
} {
  return {
    queryType: metadataData.queryType,
    isDnsActive: metadataData.isDnsActive,
    hasReverseDns: metadataData.hasReverseDns,
    isPrivate: metadataData.analysis?.isPrivate,
    analysis: metadataData.analysis,
  };
}

/**
 * Check if metadata indicates the resource is likely active
 */
export function isMetadataResourceActive(metadataData: any): boolean {
  switch (metadataData.queryType) {
    case 'domain':
      return metadataData.isDnsActive === true;
    case 'ipv4':
    case 'ipv6':
      return metadataData.hasReverseDns === true || !metadataData.analysis?.isPrivate;
    case 'asn':
      return !metadataData.analysis?.isPrivate && !metadataData.analysis?.isReserved;
    default:
      return false;
  }
}

/**
 * Generate a user-friendly description of what metadata was found
 */
export function describeMetadataFindings(metadataData: any): string {
  const findings: string[] = [];

  if (metadataData.queryType === 'domain') {
    if (metadataData.isDnsActive) {
      findings.push('Domain has active DNS records');
    } else {
      findings.push('Domain does not resolve in DNS');
    }

    if (metadataData.dns?.a?.length) {
      findings.push(`${metadataData.dns.a.length} A record(s)`);
    }
    
    if (metadataData.dns?.mx?.length) {
      findings.push(`${metadataData.dns.mx.length} MX record(s)`);
    }

    if (metadataData.analysis?.isInternational) {
      findings.push('International domain name (IDN)');
    }
  }

  if (metadataData.queryType === 'ipv4' || metadataData.queryType === 'ipv6') {
    if (metadataData.hasReverseDns) {
      findings.push('Has reverse DNS');
    }

    if (metadataData.analysis?.isPrivate) {
      findings.push('Private/internal IP address');
    }

    if (metadataData.analysis?.version) {
      findings.push(`IPv${metadataData.analysis.version} address`);
    }
  }

  if (metadataData.queryType === 'asn') {
    if (metadataData.analysis?.is32Bit) {
      findings.push('32-bit ASN');
    } else {
      findings.push('16-bit ASN');
    }

    if (metadataData.analysis?.isPrivate) {
      findings.push('Private ASN range');
    }
  }

  return findings.length > 0 ? findings.join(', ') : 'No significant metadata found';
}