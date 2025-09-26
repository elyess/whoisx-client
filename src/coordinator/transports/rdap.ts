/**
 * RDAP (Registration Data Access Protocol) Transport Implementation
 * 
 * Handles HTTP-based RDAP queries for domains, IPs, and ASNs with proper
 * endpoint URL construction and response parsing according to RFC standards.
 */

import { HttpTransport, createSuccessResult, createErrorResult } from '../transport.js';
import type { 
  QueryInfo, 
  TransportOptions, 
  TransportResult, 
  TransportProtocol 
} from '../types.js';

// ============================================================================
// RDAP Response Types
// ============================================================================

/**
 * Standard RDAP response structure
 */
interface RdapResponse {
  rdapConformance?: string[];
  objectClassName: string;
  handle?: string;
  ldhName?: string;
  unicodeName?: string;
  status?: string[];
  events?: RdapEvent[];
  entities?: RdapEntity[];
  nameservers?: RdapNameserver[];
  secureDNS?: RdapSecureDNS;
  remarks?: RdapRemark[];
  links?: RdapLink[];
  port43?: string;
  notices?: RdapNotice[];
  errorCode?: number;
  title?: string;
  description?: string[];
}

interface RdapEvent {
  eventAction: string;
  eventDate: string;
  eventActor?: string;
}

interface RdapEntity {
  objectClassName: string;
  handle?: string;
  fn?: string;
  email?: string;
  roles?: string[];
  publicIds?: RdapPublicId[];
  vcardArray?: any[];
  entities?: RdapEntity[];
  remarks?: RdapRemark[];
  links?: RdapLink[];
  events?: RdapEvent[];
  status?: string[];
}

interface RdapNameserver {
  objectClassName: string;
  ldhName: string;
  unicodeName?: string;
  status?: string[];
  ipAddresses?: {
    v4?: string[];
    v6?: string[];
  };
}

interface RdapSecureDNS {
  zoneSigned?: boolean;
  delegationSigned?: boolean;
  maxSigLife?: number;
  dsData?: RdapDsData[];
  keyData?: RdapKeyData[];
}

interface RdapDsData {
  keyTag: number;
  algorithm: number;
  digest: string;
  digestType: number;
  events?: RdapEvent[];
  links?: RdapLink[];
}

interface RdapKeyData {
  flags: number;
  protocol: number;
  algorithm: number;
  publicKey: string;
  events?: RdapEvent[];
  links?: RdapLink[];
}

interface RdapRemark {
  title?: string;
  type?: string;
  description?: string[];
  links?: RdapLink[];
}

interface RdapNotice {
  title?: string;
  type?: string;
  description?: string[];
  links?: RdapLink[];
}

interface RdapLink {
  value?: string;
  rel?: string;
  href: string;
  hreflang?: string[];
  title?: string;
  media?: string;
  type?: string;
}

interface RdapPublicId {
  type: string;
  identifier: string;
}

// ============================================================================
// RDAP Transport Implementation
// ============================================================================

export class RdapTransport extends HttpTransport {
  readonly protocol: TransportProtocol = 'rdap';
  readonly name: string = 'RDAP';

  /**
   * Execute RDAP query
   */
  async executeQuery(
    query: QueryInfo,
    endpoint: string,
    options?: TransportOptions
  ): Promise<TransportResult> {
    const rdapUrl = this.buildRdapUrl(endpoint, query);
    
    try {
      const response = await this.makeHttpRequest(rdapUrl, options);
      const parsedData = this.parseRdapResponse(response, query.type);
      
      return createSuccessResult(
        parsedData,
        this.protocol,
        endpoint,
        {
          rdapUrl,
          objectClass: response.objectClassName,
          conformance: response.rdapConformance,
        }
      );
      
    } catch (error) {
      throw error; // Will be handled by BaseTransport
    }
  }

  /**
   * Build RDAP URL based on query type and normalized query
   */
  private buildRdapUrl(baseEndpoint: string, query: QueryInfo): string {
    // Ensure baseEndpoint ends without trailing slash
    const base = baseEndpoint.replace(/\/+$/, '');
    
    switch (query.type) {
      case 'domain':
        return `${base}/domain/${query.normalized}`;
      
      case 'ipv4':
      case 'ipv6':
        return `${base}/ip/${query.normalized}`;
      
      case 'asn':
        // Remove 'AS' prefix if present for RDAP URL
        const asnNumber = query.normalized.replace(/^AS/i, '');
        return `${base}/autnum/${asnNumber}`;
      
      default:
        throw new Error(`Unsupported query type for RDAP: ${query.type}`);
    }
  }

  /**
   * Parse RDAP response into normalized format
   */
  private parseRdapResponse(response: any, queryType: QueryInfo['type']): any {
    if (!response || typeof response !== 'object') {
      throw new Error('Invalid RDAP response format');
    }

    // Check for RDAP error responses
    if (response.errorCode) {
      throw new Error(`RDAP Error ${response.errorCode}: ${response.title || 'Unknown error'}`);
    }

    const parsed = {
      // Basic object info
      objectClass: response.objectClassName,
      handle: response.handle,
      
      // Names (domain-specific)
      ...(response.ldhName && { name: response.ldhName }),
      ...(response.unicodeName && { unicodeName: response.unicodeName }),
      
      // Status information
      ...(response.status && { status: response.status }),
      
      // Events (creation, update, expiration, etc.)
      ...(response.events && { 
        events: this.parseEvents(response.events) 
      }),
      
      // Entities (registrant, admin, tech contacts, registrar)
      ...(response.entities && { 
        entities: this.parseEntities(response.entities) 
      }),
      
      // Nameservers (domain-specific)
      ...(response.nameservers && { 
        nameservers: this.parseNameservers(response.nameservers) 
      }),
      
      // DNSSEC info (domain-specific)
      ...(response.secureDNS && { 
        dnssec: this.parseSecureDNS(response.secureDNS) 
      }),
      
      // Network info (IP-specific)
      ...(response.startAddress && { startAddress: response.startAddress }),
      ...(response.endAddress && { endAddress: response.endAddress }),
      ...(response.ipVersion && { ipVersion: response.ipVersion }),
      ...(response.type && { type: response.type }),
      ...(response.parentHandle && { parentHandle: response.parentHandle }),
      
      // ASN info (autnum-specific)
      ...(response.startAutnum && { startAsn: response.startAutnum }),
      ...(response.endAutnum && { endAsn: response.endAutnum }),
      
      // Remarks and notices
      ...(response.remarks && { 
        remarks: response.remarks.map((r: RdapRemark) => ({
          title: r.title,
          type: r.type,
          description: r.description,
        }))
      }),
      
      ...(response.notices && { 
        notices: response.notices.map((n: RdapNotice) => ({
          title: n.title,
          type: n.type,
          description: n.description,
        }))
      }),
      
      // WHOIS server reference
      ...(response.port43 && { whoisServer: response.port43 }),
      
      // Conformance info
      ...(response.rdapConformance && { conformance: response.rdapConformance }),
    };

    return parsed;
  }

  /**
   * Parse RDAP events
   */
  private parseEvents(events: RdapEvent[]): any[] {
    return events.map(event => ({
      action: event.eventAction,
      date: event.eventDate,
      actor: event.eventActor,
    }));
  }

  /**
   * Parse RDAP entities (contacts, registrar info)
   */
  private parseEntities(entities: RdapEntity[]): any[] {
    return entities.map(entity => {
      const parsed: any = {
        objectClass: entity.objectClassName,
        handle: entity.handle,
        roles: entity.roles || [],
      };

      // Extract name from fn or vCard
      if (entity.fn) {
        parsed.name = entity.fn;
      } else if (entity.vcardArray && entity.vcardArray[1]) {
        const vcard = entity.vcardArray[1];
        const fnEntry = vcard.find((entry: any[]) => entry[0] === 'fn');
        if (fnEntry && fnEntry[3]) {
          parsed.name = fnEntry[3];
        }
      }

      // Extract email
      if (entity.email) {
        parsed.email = entity.email;
      } else if (entity.vcardArray && entity.vcardArray[1]) {
        const vcard = entity.vcardArray[1];
        const emailEntry = vcard.find((entry: any[]) => entry[0] === 'email');
        if (emailEntry && emailEntry[3]) {
          parsed.email = emailEntry[3];
        }
      }

      // Extract other vCard properties
      if (entity.vcardArray && entity.vcardArray[1]) {
        const vcard = entity.vcardArray[1];
        
        // Organization
        const orgEntry = vcard.find((entry: any[]) => entry[0] === 'org');
        if (orgEntry && orgEntry[3]) {
          parsed.organization = orgEntry[3];
        }
        
        // Address
        const adrEntry = vcard.find((entry: any[]) => entry[0] === 'adr');
        if (adrEntry && adrEntry[3]) {
          parsed.address = adrEntry[3];
        }
        
        // Phone
        const telEntry = vcard.find((entry: any[]) => entry[0] === 'tel');
        if (telEntry && telEntry[3]) {
          parsed.phone = telEntry[3];
        }
      }

      // Public IDs (registrar IDs, etc.)
      if (entity.publicIds) {
        parsed.publicIds = entity.publicIds;
      }

      // Nested entities
      if (entity.entities) {
        parsed.entities = this.parseEntities(entity.entities);
      }

      return parsed;
    });
  }

  /**
   * Parse nameserver information
   */
  private parseNameservers(nameservers: RdapNameserver[]): any[] {
    return nameservers.map(ns => ({
      name: ns.ldhName,
      unicodeName: ns.unicodeName,
      status: ns.status,
      ipAddresses: ns.ipAddresses,
    }));
  }

  /**
   * Parse DNSSEC information
   */
  private parseSecureDNS(secureDNS: RdapSecureDNS): any {
    return {
      zoneSigned: secureDNS.zoneSigned,
      delegationSigned: secureDNS.delegationSigned,
      maxSigLife: secureDNS.maxSigLife,
      dsData: secureDNS.dsData?.map(ds => ({
        keyTag: ds.keyTag,
        algorithm: ds.algorithm,
        digest: ds.digest,
        digestType: ds.digestType,
      })),
      keyData: secureDNS.keyData?.map(key => ({
        flags: key.flags,
        protocol: key.protocol,
        algorithm: key.algorithm,
        publicKey: key.publicKey,
      })),
    };
  }

  /**
   * RDAP supports all query types
   */
  supportsQueryType(queryType: QueryInfo['type']): boolean {
    return ['domain', 'ipv4', 'ipv6', 'asn'].includes(queryType);
  }

  /**
   * Validate RDAP endpoint URL
   */
  validateEndpoint(endpoint: string): boolean {
    if (!super.validateEndpoint(endpoint)) {
      return false;
    }

    try {
      const url = new URL(endpoint);
      
      // RDAP should use HTTPS when possible
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return false;
      }
      
      // Basic path validation - RDAP servers typically have structured paths
      return true;
      
    } catch {
      return false;
    }
  }

  /**
   * Longer timeout for RDAP as it may involve more processing
   */
  getDefaultTimeout(): number {
    return 20000; // 20 seconds
  }
}

// ============================================================================
// RDAP Utilities
// ============================================================================

/**
 * Extract key information from RDAP response for quick summary
 */
export function extractRdapSummary(rdapData: any): {
  name?: string;
  status?: string[];
  registrar?: string;
  created?: string;
  updated?: string;
  expires?: string;
  nameservers?: string[];
  contacts?: { role: string; name?: string; email?: string }[];
} {
  const summary: any = {};

  // Name
  if (rdapData.name) {
    summary.name = rdapData.name;
  }

  // Status
  if (rdapData.status) {
    summary.status = rdapData.status;
  }

  // Extract key dates from events
  if (rdapData.events) {
    for (const event of rdapData.events) {
      switch (event.action) {
        case 'registration':
          summary.created = event.date;
          break;
        case 'last update of RDAP database':
        case 'last changed':
          summary.updated = event.date;
          break;
        case 'expiration':
          summary.expires = event.date;
          break;
      }
    }
  }

  // Extract registrar and contacts
  if (rdapData.entities) {
    const contacts: any[] = [];
    
    for (const entity of rdapData.entities) {
      if (entity.roles?.includes('registrar')) {
        summary.registrar = entity.name || entity.organization || entity.handle;
      }
      
      if (entity.roles && entity.roles.length > 0) {
        contacts.push({
          role: entity.roles.join(', '),
          name: entity.name,
          email: entity.email,
        });
      }
    }
    
    if (contacts.length > 0) {
      summary.contacts = contacts;
    }
  }

  // Nameservers
  if (rdapData.nameservers) {
    summary.nameservers = rdapData.nameservers.map((ns: any) => ns.name);
  }

  return summary;
}

/**
 * Check if RDAP response indicates the domain/resource is active
 */
export function isRdapResourceActive(rdapData: any): boolean {
  if (!rdapData.status) {
    return true; // Assume active if no status
  }

  const activeStatuses = [
    'active',
    'ok',
    'client hold',
    'server hold',
  ];

  const inactiveStatuses = [
    'pending delete',
    'redemption period',
    'to be released',
    'inactive',
  ];

  // Check for any inactive statuses first
  if (rdapData.status.some((status: string) => 
    inactiveStatuses.some(inactive => 
      status.toLowerCase().includes(inactive)
    )
  )) {
    return false;
  }

  // Check for active statuses
  return rdapData.status.some((status: string) => 
    activeStatuses.some(active => 
      status.toLowerCase().includes(active)
    )
  );
}

/**
 * Extract WHOIS server from RDAP response for potential fallback
 */
export function extractWhoisServerFromRdap(rdapData: any): string | null {
  return rdapData.whoisServer || null;
}