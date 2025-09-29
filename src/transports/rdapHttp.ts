/**
 * RDAP HTTP transport layer implementation
 */

import { performance } from 'node:perf_hooks';

import { WhoisError, mapToWhoisError } from '../errors.js';
import type { LookupResult } from '../types/public.js';
import { retryWithJitter } from '../util/retryWithJitter.js';
import { normalizeQuery, toRdapPath, resolveServers } from '../whois/queryFormat.js';
import { parseCharsetFromContentType } from '../util/encoding.js';
import type { RdapHttpResult } from '../types/encoding.js';

/**
 * Configuration options for RDAP HTTP transport
 */
export interface RdapHttpOptions {
  /** Full RDAP URL override (e.g. https://rdap.verisign.com/com/v1/domain/example.com) */
  url?: string;
  /** Base URL for type composition (e.g. https://rdap.verisign.com/com/v1) */
  baseUrl?: string;
  /** Per-attempt timeout in milliseconds (default: 10000) */
  timeoutMs?: number;
  /** Total retry attempts for transient errors (default: 3) */
  retries?: number;
  /** Custom HTTP headers */
  headers?: Record<string, string>;
  /** Injectable fetch implementation for testing (default: globalThis.fetch) */
  fetchImpl?: typeof fetch;
  /** External cancellation signal */
  signal?: AbortSignal;
}

/**
 * Default configuration values for RDAP HTTP transport
 */
const RDAP_HTTP_DEFAULTS = {
  timeoutMs: 10000,
  retries: 3,
  baseDelayMs: 250,
  maxRetryAfterMs: 60000, // Cap Retry-After at 60 seconds
} as const;

/**
 * Inferred RDAP object type for URL composition
 */
type RdapObjectType = 'domain' | 'ip' | 'autnum';

/**
 * URL resolution result
 */
interface ResolvedUrl {
  url: string;
  objectType: RdapObjectType;
}

/**
 * Retry-After header parsing result (in milliseconds)
 */
interface RetryAfterResult {
  delayMs: number;
  source: 'seconds' | 'http-date';
}

/**
 * Internal error for retryable HTTP responses
 */
class RetryableHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly url: string,
    public readonly retryAfterMs?: number
  ) {
    super(`RDAP HTTP ${status} ${statusText}`);
    this.name = 'RetryableHttpError';
  }
}

/**
 * Map QueryKind to RDAP object type
 */
function queryKindToRdapObjectType(kind: string): RdapObjectType {
  switch (kind) {
    case 'ipv4':
    case 'ipv6':
    case 'ip-cidr':
      return 'ip';
    case 'asn':
      return 'autnum';
    case 'domain':
    default:
      return 'domain';
  }
}

/**
 * Resolve RDAP URL from query and options
 */
export function resolveRdapUrl(query: string, options: RdapHttpOptions): ResolvedUrl {
  // Normalize query using centralized helper
  const normalized = normalizeQuery(query);
  const rdapPath = toRdapPath(normalized);
  const objectType = queryKindToRdapObjectType(normalized.kind);
  
  // 1) Prefer explicit URL if provided
  if (options.url) {
    return {
      url: options.url,
      objectType,
    };
  }
  
  // 2) Compose with baseUrl if provided
  if (options.baseUrl) {
    const baseUrl = options.baseUrl.replace(/\/$/, ''); // Remove trailing slash
    return {
      url: `${baseUrl}/${rdapPath}`,
      objectType,
    };
  }
  
  // 3) Try to resolve servers using centralized resolver
  // This is async, but for backward compatibility, we fall back to default
  // TODO: Consider making this function async to properly use resolveServers
  
  // 4) Default to RDAP.org aggregator
  return {
    url: `https://rdap.org/${rdapPath}`,
    objectType,
  };
}

/**
 * Parse Retry-After header value
 * @param retryAfter Header value (seconds as string or HTTP date)
 * @returns Delay in milliseconds, capped at maxRetryAfterMs
 */
function parseRetryAfter(retryAfter: string | null): RetryAfterResult | null {
  if (!retryAfter) return null;
  
  // Try parsing as seconds first
  const seconds = parseInt(retryAfter, 10);
  if (!isNaN(seconds) && seconds >= 0) {
    return {
      delayMs: Math.min(seconds * 1000, RDAP_HTTP_DEFAULTS.maxRetryAfterMs),
      source: 'seconds',
    };
  }
  
  // Try parsing as HTTP date
  try {
    const date = new Date(retryAfter);
    const delayMs = date.getTime() - Date.now();
    if (delayMs > 0) {
      return {
        delayMs: Math.min(delayMs, RDAP_HTTP_DEFAULTS.maxRetryAfterMs),
        source: 'http-date',
      };
    }
  } catch {
    // Invalid date format
  }
  
  return null;
}

/**
 * Check if an error should trigger a retry attempt
 */
function shouldRetryError(error: unknown): boolean {
  // Don't retry abort errors
  if ((error as any)?.name === 'AbortError') {
    return false;
  }
  
  // Retry retryable HTTP errors
  if (error instanceof RetryableHttpError) {
    return true;
  }
  
  // Retry network errors (fetch failures)
  const anyErr = error as any;
  const message = anyErr?.message?.toLowerCase() || '';
  
  return (
    message.includes('fetch') ||
    message.includes('network') ||
    message.includes('connection') ||
    message.includes('timeout') ||
    anyErr?.code === 'ENOTFOUND' ||
    anyErr?.code === 'ECONNRESET' ||
    anyErr?.code === 'ECONNREFUSED'
  );
}

/**
 * Create a timeout error for RDAP requests
 */
function createRdapTimeoutError(
  url: string,
  query: string,
  timeoutMs: number
): WhoisError {
  return new WhoisError('rdap_timeout', `RDAP request timeout after ${timeoutMs}ms`, {
    server: url,
    cause: new Error(`Request to ${url} timed out`),
  });
}

/**
 * Create a not found error for RDAP 404 responses
 */
function createRdapNotFoundError(
  url: string,
  query: string,
  status: number,
  statusText: string
): WhoisError {
  return new WhoisError('rdap_not_found', `RDAP resource not found: ${query}`, {
    server: url,
    cause: new Error(`${status} ${statusText}`),
  });
}

/**
 * Perform single RDAP HTTP request and return raw buffer data
 */
async function performRdapRequest(
  url: string,
  query: string,
  options: Required<Pick<RdapHttpOptions, 'timeoutMs' | 'headers' | 'fetchImpl'>>,
  signal?: AbortSignal
): Promise<RdapHttpResult> {
  const { timeoutMs, headers, fetchImpl } = options;
  const startTime = performance.now();
  
  // Create internal timeout controller
  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => {
    timeoutController.abort(createRdapTimeoutError(url, query, timeoutMs));
  }, timeoutMs);
  
  // Compose signals if external signal provided
  let composedSignal: AbortSignal;
  if (signal) {
    // If external signal already aborted, use it directly
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw mapToWhoisError((signal as any).reason, {
        code: 'aborted',
        message: 'RDAP request was aborted',
        server: url,
      });
    }
    
    // Create composite AbortController
    const compositeController = new AbortController();
    composedSignal = compositeController.signal;
    
    const onExternalAbort = () => {
      clearTimeout(timeoutId);
      compositeController.abort((signal as any).reason);
    };
    
    const onTimeoutAbort = () => {
      compositeController.abort(timeoutController.signal.reason);
    };
    
    signal.addEventListener('abort', onExternalAbort, { once: true });
    timeoutController.signal.addEventListener('abort', onTimeoutAbort, { once: true });
  } else {
    composedSignal = timeoutController.signal;
  }
  
  let response: Response;
  let redirects: string[] = [];
  
  try {
    response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/rdap+json, application/json',
        'User-Agent': 'whoisx-client/rdap-transport',
        ...headers,
      },
      signal: composedSignal,
    });
    
    clearTimeout(timeoutId);
  } catch (error) {
    clearTimeout(timeoutId);
    
    // Check if timeout error
    if ((error as any)?.name === 'AbortError' && timeoutController.signal.aborted) {
      throw timeoutController.signal.reason;
    }
    
    // Re-throw other errors
    throw error;
  }
  
  // Read response body as buffer
  let buffer: Buffer;
  try {
    const arrayBuffer = await response.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
  } catch (error) {
    throw new WhoisError('transport_failure', 'Failed to read RDAP response body', {
      server: url,
      cause: error,
    });
  }
  
  // Parse headers to lowercase keys and join multiple values
  const normalizedHeaders: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (normalizedHeaders[lowerKey]) {
      normalizedHeaders[lowerKey] += `, ${value}`;
    } else {
      normalizedHeaders[lowerKey] = value;
    }
  });
  
  // Extract content type and charset
  const contentType = normalizedHeaders['content-type'];
  const charsetFromHeader = parseCharsetFromContentType(contentType || '');
  
  // Calculate timing
  const totalMs = performance.now() - startTime;
  
  const result: RdapHttpResult = {
    buffer,
    status: response.status,
    url: response.url || url,
    redirects,
    headers: normalizedHeaders,
    timing: {
      startedAt: startTime,
      totalMs: Math.round(totalMs),
    },
  };

  if (contentType !== undefined) {
    result.contentType = contentType;
  }

  result.charsetFromHeader = charsetFromHeader;

  return result;
}

/**
 * Extract registrar information from RDAP entities
 */
function extractRegistrar(entities: any[] = []): { name?: string; ianaId?: string } {
  const registrar = entities.find((entity: any) => 
    entity.roles?.includes('registrar')
  );
  
  if (!registrar) return {};
  
  let name: string | undefined;
  let ianaId: string | undefined;
  
  // Extract name from vCard
  if (registrar.vcardArray?.[1]) {
    const vcard = registrar.vcardArray[1];
    const fnEntry = vcard.find((entry: any) => entry[0] === 'fn');
    const orgEntry = vcard.find((entry: any) => entry[0] === 'org');
    
    name = fnEntry?.[3] || orgEntry?.[3];
  }
  
  // Extract IANA ID from publicIds
  if (registrar.publicIds) {
    const ianaIdEntry = registrar.publicIds.find((id: any) => 
      id.type === 'IANA Registrar ID'
    );
    ianaId = ianaIdEntry?.identifier;
  }
  
  const result: { name?: string; ianaId?: string } = {};
  if (name) result.name = name;
  if (ianaId) result.ianaId = ianaId;
  return result;
}

/**
 * Extract event date by action type
 */
function extractEventDate(events: any[] = [], actions: string[]): string | undefined {
  const event = events.find((e: any) => actions.includes(e.eventAction));
  return event?.eventDate;
}

/**
 * Format domain RDAP data as WHOIS-like text
 */
function formatDomainRaw(data: any): string {
  const lines: string[] = [];
  
  // 1. Domain Name (uppercase)
  const domainName = (data.ldhName || data.unicodeName || '').toUpperCase();
  if (domainName) {
    lines.push(`Domain Name: ${domainName}`);
  }
  
  // 2. Registry Domain ID
  if (data.handle) {
    lines.push(`Registry Domain ID: ${data.handle}`);
  }
  
  // 3. Registrar information
  const registrar = extractRegistrar(data.entities);
  if (registrar.name) {
    lines.push(`Registrar: ${registrar.name}`);
  }
  if (registrar.ianaId) {
    lines.push(`Registrar IANA ID: ${registrar.ianaId}`);
  }
  
  // 4. Updated Date
  const updatedDate = extractEventDate(data.events, ['last changed', 'last update']);
  if (updatedDate) {
    lines.push(`Updated Date: ${updatedDate}`);
  }
  
  // 5. Creation Date
  const creationDate = extractEventDate(data.events, ['registration']);
  if (creationDate) {
    lines.push(`Creation Date: ${creationDate}`);
  }
  
  // 6. Registry Expiry Date
  const expiryDate = extractEventDate(data.events, ['expiration']);
  if (expiryDate) {
    lines.push(`Registry Expiry Date: ${expiryDate}`);
  }
  
  // 7. Domain Status (sorted)
  if (data.status && Array.isArray(data.status)) {
    const sortedStatus = [...data.status].sort();
    for (const status of sortedStatus) {
      lines.push(`Domain Status: ${status}`);
    }
  }
  
  // 8. Name Servers (sorted, uppercase)
  if (data.nameservers && Array.isArray(data.nameservers)) {
    const sortedNameservers = data.nameservers
      .map((ns: any) => (ns.ldhName || ns.unicodeName || '').toUpperCase())
      .filter((name: string) => name)
      .sort();
    
    for (const nameserver of sortedNameservers) {
      lines.push(`Name Server: ${nameserver}`);
    }
  }
  
  // 9. DNSSEC
  if (data.secureDNS) {
    const dnssec = data.secureDNS.delegationSigned ? 'signedDelegation' : 'unsigned';
    lines.push(`DNSSEC: ${dnssec}`);
  } else {
    lines.push('DNSSEC: unsigned');
  }
  
  // 10. RDAP Server URL (from self link)
  if (data.links && Array.isArray(data.links)) {
    const selfLink = data.links.find((link: any) => link.rel === 'self');
    if (selfLink?.href) {
      lines.push(`RDAP Server: ${selfLink.href}`);
    }
  }
  
  return lines.join('\n');
}

/**
 * Format IP network RDAP data as WHOIS-like text
 */
function formatIpNetworkRaw(data: any): string {
  const lines: string[] = [];
  
  // NetRange
  if (data.startAddress && data.endAddress) {
    lines.push(`NetRange: ${data.startAddress} - ${data.endAddress}`);
  }
  
  // CIDR (if available)
  if (data.cidr) {
    lines.push(`CIDR: ${data.cidr}`);
  }
  
  // NetName
  if (data.name) {
    lines.push(`NetName: ${data.name}`);
  }
  
  // NetHandle
  if (data.handle) {
    lines.push(`NetHandle: ${data.handle}`);
  }
  
  // Organization (from entities)
  const org = data.entities?.find((e: any) => e.roles?.includes('registrant'));
  if (org?.vcardArray?.[1]) {
    const vcard = org.vcardArray[1];
    const orgEntry = vcard.find((entry: any) => entry[0] === 'org');
    if (orgEntry?.[3]) {
      const handle = org.handle ? ` (${org.handle})` : '';
      lines.push(`Organization: ${orgEntry[3]}${handle}`);
    }
  }
  
  // Country
  if (data.country) {
    lines.push(`Country: ${data.country}`);
  }
  
  // Updated Date
  const updatedDate = extractEventDate(data.events, ['last changed', 'last update']);
  if (updatedDate) {
    lines.push(`Updated Date: ${updatedDate}`);
  }
  
  // RDAP Server URL
  if (data.links && Array.isArray(data.links)) {
    const selfLink = data.links.find((link: any) => link.rel === 'self');
    if (selfLink?.href) {
      lines.push(`RDAP Server: ${selfLink.href}`);
    }
  }
  
  return lines.join('\n');
}

/**
 * Format Autonomous System RDAP data as WHOIS-like text
 */
function formatAutnumRaw(data: any): string {
  const lines: string[] = [];
  
  // ASNumber
  if (data.startAutnum !== undefined) {
    if (data.endAutnum && data.endAutnum !== data.startAutnum) {
      lines.push(`ASNumber: ${data.startAutnum} - ${data.endAutnum}`);
    } else {
      lines.push(`ASNumber: ${data.startAutnum}`);
    }
  }
  
  // ASName
  if (data.name) {
    lines.push(`ASName: ${data.name}`);
  }
  
  // Organization (from entities)
  const org = data.entities?.find((e: any) => e.roles?.includes('registrant'));
  if (org?.vcardArray?.[1]) {
    const vcard = org.vcardArray[1];
    const orgEntry = vcard.find((entry: any) => entry[0] === 'org');
    if (orgEntry?.[3]) {
      lines.push(`Organization: ${orgEntry[3]}`);
    }
  }
  
  // Country
  if (data.country) {
    lines.push(`Country: ${data.country}`);
  }
  
  // Updated Date
  const updatedDate = extractEventDate(data.events, ['last changed', 'last update']);
  if (updatedDate) {
    lines.push(`Updated Date: ${updatedDate}`);
  }
  
  // RDAP Server URL
  if (data.links && Array.isArray(data.links)) {
    const selfLink = data.links.find((link: any) => link.rel === 'self');
    if (selfLink?.href) {
      lines.push(`RDAP Server: ${selfLink.href}`);
    }
  }
  
  return lines.join('\n');
}

/**
 * Format generic RDAP data as fallback text
 */
function formatGenericRaw(data: any): string {
  const lines: string[] = [];
  
  // Object Class
  if (data.objectClassName) {
    lines.push(`Object Class: ${data.objectClassName}`);
  }
  
  // Handle
  if (data.handle) {
    lines.push(`Handle: ${data.handle}`);
  }
  
  // Name/LDH Name
  if (data.ldhName || data.name) {
    lines.push(`Name: ${data.ldhName || data.name}`);
  }
  
  // Status
  if (data.status && Array.isArray(data.status)) {
    for (const status of data.status.sort()) {
      lines.push(`Status: ${status}`);
    }
  }
  
  // Updated Date
  const updatedDate = extractEventDate(data.events, ['last changed', 'last update']);
  if (updatedDate) {
    lines.push(`Updated Date: ${updatedDate}`);
  }
  
  // RDAP Server URL
  if (data.links && Array.isArray(data.links)) {
    const selfLink = data.links.find((link: any) => link.rel === 'self');
    if (selfLink?.href) {
      lines.push(`RDAP Server: ${selfLink.href}`);
    }
  }
  
  return lines.join('\n');
}

/**
 * Format RDAP JSON data as WHOIS-like text
 */
export function formatRdapRaw(data: any): string {
  switch (data.objectClassName) {
    case 'domain':
      return formatDomainRaw(data);
    case 'ip network':
      return formatIpNetworkRaw(data);
    case 'autnum':
      return formatAutnumRaw(data);
    default:
      return formatGenericRaw(data);
  }
}

/**
 * Extract meaningful metadata from RDAP JSON
 */
export function extractRdapMeta(data: Record<string, unknown>): Record<string, unknown> {
  const cleanValue = (value: unknown): unknown => {
    if (value === undefined || value === null) return undefined;
    if (Array.isArray(value) && value.length === 0) return undefined;
    if (typeof value === 'object' && Object.keys(value).length === 0) return undefined;
    return value;
  };

  const meta: Record<string, unknown> = {};

  const objectClassName = data['objectClassName'];
  if (typeof objectClassName === 'string') meta['objectClassName'] = objectClassName;

  const handle = data['handle'];
  if (typeof handle === 'string') meta['handle'] = handle;

  const ldhName = data['ldhName'];
  if (typeof ldhName === 'string') meta['ldhName'] = ldhName;

  const unicodeName = data['unicodeName'];
  if (typeof unicodeName === 'string') meta['unicodeName'] = unicodeName;

  const status = cleanValue(data['status']);
  if (status !== undefined) meta['status'] = status;

  const rdapConformance = cleanValue(data['rdapConformance']);
  if (rdapConformance !== undefined) meta['rdapConformance'] = rdapConformance;

  const linksValue = data['links'];
  if (Array.isArray(linksValue)) {
    const links = linksValue
      .map(entry => {
        const linkEntry = entry as Record<string, unknown>;
        const link: Record<string, unknown> = {};
        if (typeof linkEntry['rel'] === 'string') link['rel'] = linkEntry['rel'];
        if (typeof linkEntry['href'] === 'string') link['href'] = linkEntry['href'];
        if (typeof linkEntry['type'] === 'string') link['type'] = linkEntry['type'];
        return link;
      })
      .filter(link => Object.keys(link).length > 0);

    if (links.length > 0) meta['links'] = links;
  }

  const eventsValue = data['events'];
  if (Array.isArray(eventsValue)) {
    const events = eventsValue
      .map(entry => {
        const eventEntry = entry as Record<string, unknown>;
        const event: Record<string, unknown> = {};
        if (typeof eventEntry['eventAction'] === 'string') {
          event['eventAction'] = eventEntry['eventAction'];
        }
        if (typeof eventEntry['eventDate'] === 'string') {
          event['eventDate'] = eventEntry['eventDate'];
        }
        return event;
      })
      .filter(event => Object.keys(event).length > 0);

    if (events.length > 0) meta['events'] = events;
  }

  const nameserversValue = data['nameservers'];
  if (Array.isArray(nameserversValue)) {
    const nameservers = nameserversValue
      .map(entry => {
        const nsEntry = entry as Record<string, unknown>;
        const nameserver: Record<string, unknown> = {};
        if (typeof nsEntry['ldhName'] === 'string') nameserver['ldhName'] = nsEntry['ldhName'];
        if (typeof nsEntry['unicodeName'] === 'string') nameserver['unicodeName'] = nsEntry['unicodeName'];
        if (nsEntry['ipAddresses']) nameserver['ipAddresses'] = nsEntry['ipAddresses'];
        return nameserver;
      })
      .filter(ns => Object.keys(ns).length > 0);

    if (nameservers.length > 0) meta['nameservers'] = nameservers;
  }

  const secureDns = cleanValue(data['secureDNS']);
  if (secureDns !== undefined) meta['secureDNS'] = secureDns;

  const entitiesValue = data['entities'];
  if (Array.isArray(entitiesValue)) {
    const entities = entitiesValue
      .map(entry => {
        const entityEntry = entry as Record<string, unknown>;
        const entity: Record<string, unknown> = {};
        if (typeof entityEntry['handle'] === 'string') entity['handle'] = entityEntry['handle'];
        if (entityEntry['roles']) entity['roles'] = entityEntry['roles'];
        if (entityEntry['vcardArray']) entity['vcard'] = entityEntry['vcardArray'];
        if (entityEntry['publicIds']) entity['publicIds'] = entityEntry['publicIds'];
        return entity;
      })
      .filter(entity => Object.keys(entity).length > 0);

    if (entities.length > 0) meta['entities'] = entities;
  }

  const network: Record<string, unknown> = {};
  if (typeof data['startAddress'] === 'string') network['startAddress'] = data['startAddress'];
  if (typeof data['endAddress'] === 'string') network['endAddress'] = data['endAddress'];
  if (typeof data['ipVersion'] === 'string') network['ipVersion'] = data['ipVersion'];
  if (typeof data['name'] === 'string') network['name'] = data['name'];
  if (typeof data['type'] === 'string') network['type'] = data['type'];
  if (typeof data['country'] === 'string') network['country'] = data['country'];
  if (data['startAutnum'] !== undefined) network['startAutnum'] = data['startAutnum'];
  if (data['endAutnum'] !== undefined) network['endAutnum'] = data['endAutnum'];

  if (Object.keys(network).length > 0) {
    meta['network'] = network;
  }

  return meta;
}

/**
 * Low-level RDAP HTTP transport that returns raw buffer data
 * 
 * This function performs the HTTP request and returns the raw response
 * buffer along with comprehensive metadata. For higher-level usage
 * with JSON parsing and formatting, use rdapHttp() instead.
 * 
 * @param query Query string (domain, IP, or ASN)
 * @param options Configuration options
 * @returns Promise resolving to RdapHttpResult with raw buffer and metadata
 */
export async function rdapHttpTransport(
  query: string,
  options: RdapHttpOptions = {}
): Promise<RdapHttpResult> {
  const {
    timeoutMs = RDAP_HTTP_DEFAULTS.timeoutMs,
    retries = RDAP_HTTP_DEFAULTS.retries,
    headers = {},
    fetchImpl = globalThis.fetch,
    signal,
  } = options;
  
  if (!query || typeof query !== 'string') {
    throw new WhoisError('transport_failure', 'RDAP query string is required', {
      server: 'rdap',
      attempt: 1,
    });
  }
  
  const { url, objectType } = resolveRdapUrl(query, options);
  
  try {
    // Execute with retry logic
    return await retryWithJitter(
      async (attempt: number): Promise<RdapHttpResult> => {
        const result = await performRdapRequest(url, query, {
          timeoutMs,
          headers,
          fetchImpl,
        }, signal);
        
        // Handle different status codes
        if (result.status === 200 || result.status === 201) {
          return result;
        }
        
        if (result.status === 404) {
          throw createRdapNotFoundError(url, query, result.status, 'Not Found');
        }
        
        if (result.status === 429 || (result.status >= 500 && result.status < 600)) {
          // Parse Retry-After header for 429 responses
          const retryAfter = parseRetryAfter(result.headers['retry-after'] || null);
          throw new RetryableHttpError(
            result.status,
            `HTTP ${result.status}`,
            url,
            retryAfter?.delayMs
          );
        }
        
        // Other 4xx errors are not retryable
        throw new WhoisError('transport_failure', `RDAP HTTP ${result.status}`, {
          server: url,
          attempt,
          cause: new Error(`HTTP ${result.status}`),
        });
      },
      {
        retries,
        minDelay: RDAP_HTTP_DEFAULTS.baseDelayMs,
        shouldRetry: shouldRetryError,
        onRetry: async (error, ctx) => {
          // Use Retry-After delay if available
          if (error instanceof RetryableHttpError && error.retryAfterMs) {
            // Override the computed delay with Retry-After value
            (ctx as any).nextDelay = error.retryAfterMs;
          }
        },
        ...(signal ? { signal } : {}),
      }
    );
    
  } catch (error) {
    // Map any remaining errors to appropriate WhoisError codes
    if (error instanceof WhoisError) {
      throw error;
    }
    
    throw mapToWhoisError(error, {
      code: 'transport_failure',
      message: `RDAP transport failure for ${query}`,
      server: url,
    });
  }
}

/**
 * Performs RDAP HTTP query with retry, backoff, and error handling
 * 
 * @param query Query string (domain, IP, or ASN)
 * @param options Configuration options
 * @returns Promise resolving to LookupResult with normalized WHOIS-like text
 * 
 * @deprecated This function will be updated to use the new decoding pipeline
 * in the next version. Use rdapHttpTransport() for raw buffer access.
 */
export async function rdapHttp(
  query: string,
  options: RdapHttpOptions = {}
): Promise<LookupResult> {
  // Use the new transport layer internally
  const transportResult = await rdapHttpTransport(query, options);
  
  // Parse JSON from buffer to preserve raw payload semantics
  let json: any;
  try {
    const text = transportResult.buffer.toString('utf8');
    json = JSON.parse(text);
  } catch (parseError) {
    throw new WhoisError('transport_failure', 'Failed to parse RDAP JSON response', {
      server: transportResult.url,
      cause: parseError,
    });
  }
  
  // Format response and extract metadata for downstream consumers
  const raw = formatRdapRaw(json);
  const meta = extractRdapMeta(json);
  
  return {
    query,
    protocol: 'rdap',
    raw,
    encoding: 'utf-8', // Legacy hardcoded encoding
    source: transportResult.url,
    meta: {
      ...meta,
      elapsedMs: transportResult.timing?.totalMs || 0,
    },
  };
}
