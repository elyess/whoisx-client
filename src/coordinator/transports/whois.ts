/**
 * WHOIS TCP Transport Implementation for Coordinator
 * 
 * Integrates the existing WHOIS TCP transport with the coordinator's 
 * unified transport abstraction layer.
 */

import { TcpTransport, createSuccessResult } from '../transport.js';
import { whoisTcp } from '../../transports/whoisTcp.js';
import type { 
  QueryInfo, 
  TransportOptions, 
  TransportResult, 
  TransportProtocol 
} from '../types.js';
import { decodeToUtf8 } from '../../util/encoding.js';

// ============================================================================
// WHOIS Transport Implementation
// ============================================================================

export class WhoisTransport extends TcpTransport {
  readonly protocol: TransportProtocol = 'whois';
  readonly name: string = 'WHOIS';

  /**
   * Execute WHOIS TCP query using the existing transport layer
   */
  async executeQuery(
    query: QueryInfo,
    endpoint: string,
    options?: TransportOptions
  ): Promise<TransportResult> {
    const { host, port } = this.parseEndpoint(endpoint);
    
    // Format query string based on special handling requirements
    const queryString = this.formatQuery(query, endpoint);
    
    try {
      const result = await whoisTcp(host, queryString, {
        port,
        connectTimeoutMs: options?.connectTimeout || this.getConnectTimeout(),
        responseTimeoutMs: options?.timeout || this.getDefaultTimeout(),
        retries: options?.retries || this.getDefaultRetries(),
        maxBytes: options?.maxBytes || this.getDefaultMaxBytes(),
        signal: options?.signal,
        queryTerminator: this.getQueryTerminator(endpoint),
      });

      // Decode WHOIS buffer using enhanced encoding utilities for consistent UTF-8 output
      const decoded = decodeToUtf8(result.buffer, {
        normalization: 'whois',
        ...(query.type === 'domain' ? { tldHint: query.normalized.split('.').pop() } : {}),
        ...(result.remote ? { serverHint: result.remote } : {}),
      });
      const text = decoded.text;
      
      // Parse the response into structured format
      const parsedData = this.parseWhoisResponse(text, query.type, result);
      
      return createSuccessResult(
        parsedData,
        this.protocol,
        endpoint,
        {
          elapsed: result.elapsedMs,
          referralHost: result.referralHost,
          referral: result.referral,
          truncated: result.truncated,
          attempt: result.attempt,
          detectedEncoding: decoded.detectedEncoding,
          encodingSource: decoded.source,
          encodingConfidence: decoded.confidence,
          remote: result.remote,
        }
      );
      
    } catch (error) {
      // Let BaseTransport handle error normalization
      throw error;
    }
  }

  /**
   * Format query string based on special handling requirements
   */
  private formatQuery(query: QueryInfo, endpoint: string): string {
    // Check if this endpoint requires special query formatting
    const specialFormat = this.getSpecialQueryFormat(endpoint);
    
    if (specialFormat) {
      // Replace %s placeholder with the actual query
      return specialFormat.replace('%s', query.normalized);
    }
    
    // Default: use normalized query as-is
    return query.normalized;
  }

  /**
   * Get special query format for specific WHOIS servers
   */
  private getSpecialQueryFormat(endpoint: string): string | null {
    const { host } = this.parseEndpoint(endpoint);
    
    // Special formats for known servers
    const specialFormats: Record<string, string> = {
      // German registry requires special flags
      'whois.denic.de': '-T dn,ace %s',
      
      // Danish registry
      'whois.dk-hostmaster.dk': '--show-handles %s',
      
      // Some registries need specific formatting
      'whois.nic.uk': '%s',
      'whois.nic.fr': '%s',
      
      // Add more as needed based on TLD special handling
    };
    
    return specialFormats[host.toLowerCase()] || null;
  }

  /**
   * Get query terminator based on server requirements
   */
  private getQueryTerminator(endpoint: string): string {
    const { host } = this.parseEndpoint(endpoint);
    
    // Most WHOIS servers use CRLF, but some may differ
    const customTerminators: Record<string, string> = {
      // Add any servers that need different terminators
    };
    
    return customTerminators[host.toLowerCase()] || '\r\n';
  }

  /**
   * Parse WHOIS response into structured format
   */
  private parseWhoisResponse(
    text: string, 
    queryType: QueryInfo['type'],
    tcpResult: any
  ): any {
    const lines = text.split('\n').map(line => line.replace(/\r$/, ''));
    
    // Basic parsing - extract key information
    const parsed = {
      // Raw text for compatibility
      raw: text,
      
      // Metadata
      queryType,
      lines: lines.length,
      
      // Timing and connection info
      elapsedMs: tcpResult.elapsedMs,
      server: tcpResult.remote,
      truncated: tcpResult.truncated,
      
      // Referral information
      ...(tcpResult.referralHost && { 
        referralServer: tcpResult.referralHost,
        referralInfo: tcpResult.referral,
      }),
      
      // Parsed fields based on query type
      ...this.extractStructuredData(lines, queryType),
    };

    return parsed;
  }

  /**
   * Extract structured data from WHOIS response lines
   */
  private extractStructuredData(lines: string[], queryType: QueryInfo['type']): any {
    const data: any = {};
    
    // Common fields across all query types
    const createdMatch = this.findField(lines, [
      'creation date',
      'created',
      'registered',
      'domain registration date',
    ]);
    if (createdMatch) data.created = createdMatch;

    const updatedMatch = this.findField(lines, [
      'updated date',
      'last updated',
      'modified',
      'changed',
    ]);
    if (updatedMatch) data.updated = updatedMatch;

    // Domain-specific fields
    if (queryType === 'domain') {
      const expiresMatch = this.findField(lines, [
        'expir',
        'expiry date',
        'expires',
      ]);
      if (expiresMatch) data.expires = expiresMatch;

      const statusMatch = this.findField(lines, [
        'status',
        'domain status',
      ]);
      if (statusMatch) data.status = statusMatch;

      const registrarMatch = this.findField(lines, [
        'registrar',
        'sponsoring registrar',
      ]);
      if (registrarMatch) data.registrar = registrarMatch;

      // Extract nameservers
      const nameservers = this.extractNameservers(lines);
      if (nameservers.length > 0) data.nameservers = nameservers;
    }
    
    // IP-specific fields
    if (queryType === 'ipv4' || queryType === 'ipv6') {
      const orgMatch = this.findField(lines, [
        'org',
        'organization',
        'orgname',
      ]);
      if (orgMatch) data.organization = orgMatch;

      const countryMatch = this.findField(lines, [
        'country',
        'countrycode',
      ]);
      if (countryMatch) data.country = countryMatch;

      const netrangeMatch = this.findField(lines, [
        'netrange',
        'inetnum',
        'inet6num',
      ]);
      if (netrangeMatch) data.netrange = netrangeMatch;
    }

    // ASN-specific fields
    if (queryType === 'asn') {
      const asnameMatch = this.findField(lines, [
        'as-name',
        'asname',
        'aut-num',
      ]);
      if (asnameMatch) data.asname = asnameMatch;

      const asorgMatch = this.findField(lines, [
        'as-org',
        'org-name',
      ]);
      if (asorgMatch) data.organization = asorgMatch;
    }

    return data;
  }

  /**
   * Find field value from response lines using multiple possible field names
   */
  private findField(lines: string[], fieldNames: string[]): string | null {
    for (const line of lines) {
      const colonIndex = line.indexOf(':');
      if (colonIndex === -1) continue;

      const fieldName = line.slice(0, colonIndex).trim().toLowerCase();
      const fieldValue = line.slice(colonIndex + 1).trim();
      
      if (fieldValue && fieldNames.some(name => fieldName.includes(name.toLowerCase()))) {
        return fieldValue;
      }
    }
    return null;
  }

  /**
   * Extract nameserver list from domain WHOIS response
   */
  private extractNameservers(lines: string[]): string[] {
    const nameservers: string[] = [];
    const nsPatterns = [
      /name server:\s*(.+)/i,
      /nserver:\s*(.+)/i,
      /nameserver:\s*(.+)/i,
      /ns\d*:\s*(.+)/i,
    ];

    for (const line of lines) {
      for (const pattern of nsPatterns) {
        const match = line.match(pattern);
        if (match && match[1]) {
          const ns = match[1].trim().toLowerCase();
          if (ns && !nameservers.includes(ns)) {
            nameservers.push(ns);
          }
        }
      }
    }

    return nameservers;
  }

  /**
   * WHOIS supports all query types
   */
  supportsQueryType(queryType: QueryInfo['type']): boolean {
    return ['domain', 'ipv4', 'ipv6', 'asn'].includes(queryType);
  }

  /**
   * Get default connect timeout
   */
  private getConnectTimeout(): number {
    return 2500; // 2.5 seconds
  }

  /**
   * Get default retries
   */
  private getDefaultRetries(): number {
    return 2;
  }

  /**
   * Get default max bytes
   */
  private getDefaultMaxBytes(): number {
    return 1024 * 1024; // 1MB
  }

  /**
   * Default timeout for WHOIS TCP
   */
  getDefaultTimeout(): number {
    return 10000; // 10 seconds response timeout
  }
}

// ============================================================================
// WHOIS Utilities
// ============================================================================

/**
 * Extract key information from WHOIS response for quick summary
 */
export function extractWhoisSummary(whoisData: any): {
  domain?: string;
  status?: string;
  registrar?: string;
  created?: string;
  updated?: string;
  expires?: string;
  nameservers?: string[];
  organization?: string;
  country?: string;
} {
  return {
    domain: whoisData.domain,
    status: whoisData.status,
    registrar: whoisData.registrar,
    created: whoisData.created,
    updated: whoisData.updated,
    expires: whoisData.expires,
    nameservers: whoisData.nameservers,
    organization: whoisData.organization,
    country: whoisData.country,
  };
}

/**
 * Check if WHOIS response indicates the domain is active/registered
 */
export function isWhoisDomainActive(whoisData: any): boolean {
  // Check for "No Match" or similar indicators
  const text = whoisData.raw?.toLowerCase() || '';
  
  const inactiveIndicators = [
    'no match',
    'not found',
    'no data found',
    'no matching record',
    'not registered',
    'available for registration',
    'no entries found',
  ];

  if (inactiveIndicators.some(indicator => text.includes(indicator))) {
    return false;
  }

  // Check status field
  if (whoisData.status) {
    const status = whoisData.status.toLowerCase();
    if (status.includes('delete') || status.includes('expired')) {
      return false;
    }
  }

  // If we have registration data, assume it's active
  return !!(whoisData.created || whoisData.registrar || whoisData.nameservers?.length);
}

/**
 * Extract contact information from WHOIS response
 */
export function extractWhoisContacts(whoisData: any): {
  registrant?: any;
  admin?: any;
  tech?: any;
  billing?: any;
} {
  const lines = whoisData.raw?.split('\n') || [];
  const contacts: any = {};

  let currentContact = null;
  let currentData: any = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check for contact type headers
    if (trimmed.toLowerCase().includes('registrant')) {
      if (currentContact) contacts[currentContact] = currentData;
      currentContact = 'registrant';
      currentData = {};
    } else if (trimmed.toLowerCase().includes('admin')) {
      if (currentContact) contacts[currentContact] = currentData;
      currentContact = 'admin';
      currentData = {};
    } else if (trimmed.toLowerCase().includes('tech')) {
      if (currentContact) contacts[currentContact] = currentData;
      currentContact = 'tech';  
      currentData = {};
    } else if (trimmed.toLowerCase().includes('billing')) {
      if (currentContact) contacts[currentContact] = currentData;
      currentContact = 'billing';
      currentData = {};
    }

    // Extract field data if we're in a contact section
    if (currentContact) {
      const colonIndex = trimmed.indexOf(':');
      if (colonIndex > 0) {
        const field = trimmed.slice(0, colonIndex).trim().toLowerCase();
        const value = trimmed.slice(colonIndex + 1).trim();
        
        if (value && field.includes(currentContact)) {
          if (field.includes('name')) currentData.name = value;
          else if (field.includes('email')) currentData.email = value;
          else if (field.includes('phone')) currentData.phone = value;
          else if (field.includes('org')) currentData.organization = value;
        }
      }
    }
  }

  // Add the last contact
  if (currentContact) {
    contacts[currentContact] = currentData;
  }

  return contacts;
}