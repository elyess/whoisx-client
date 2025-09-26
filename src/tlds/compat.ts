/**
 * Backward Compatibility Layer for Legacy TLD Code
 * 
 * This module provides adapters and helper functions to ease migration
 * from the legacy WhoisServerConfig interface to the new unified schema.
 * 
 * @deprecated This compatibility layer will be removed in v2.0.0
 * Migrate to the new TLD schema in src/tlds/schema.ts
 */

import { TLD_DATA, getBestTldService } from '../data/tld-servers.js';
import type { LegacyWhoisServerConfig, WhoisServerConfig } from '../types/whois.js';

import type { TldServer, TldService, SourceOrigin } from './schema.js';

// Import the new unified TLD data

/**
 * Extract the hostname from a WhoisServerConfig (TldService).
 * This is used internally by the WHOIS client to get the host from a service.
 * 
 * @param server - WhoisServerConfig (TldService with protocol='whois')
 * @returns WHOIS server hostname
 */
export function getBestWhoisHost(server: WhoisServerConfig): string {
  return server.host;
}

/**
 * @deprecated Use getBestTldService() with protocol='whois' instead.
 * This function will be removed in v2.0.0.
 * 
 * Get the best WHOIS server hostname and port for a TLD.
 * 
 * @param tld - TLD name (without leading dot)
 * @returns Object with host and port, or null if no WHOIS service available
 */
export function getBestWhoisHostForTld(tld: string): { host: string; port: number } | null {
  const server = getTldServerFromData(tld);
  if (!server) return null;

  // Find the best WHOIS service
  const whoisService = server.services
    .filter(s => s.protocol === 'whois' && s.status !== 'unreachable' && s.status !== 'deprecated')
    .sort((a, b) => {
      // Sort by source priority, then reliability score, then weight
      if (a.source.priority !== b.source.priority) {
        return b.source.priority - a.source.priority;
      }
      if (a.source.reliabilityScore !== b.source.reliabilityScore) {
        return b.source.reliabilityScore - a.source.reliabilityScore;
      }
      return (b.weight || 0) - (a.weight || 0);
    })[0];

  if (!whoisService) return null;

  return {
    host: whoisService.host,
    port: whoisService.port || 43
  };
}

/**
 * @deprecated Use getTldServer() and filter for RDAP services instead.
 * This function will be removed in v2.0.0.
 * 
 * Get the best RDAP base URL for a TLD.
 * 
 * @param tld - TLD name (without leading dot)
 * @returns RDAP base URL or null if no RDAP service available
 */
export function getRdapBaseUrl(tld: string): string | null {
  const server = getTldServerFromData(tld);
  if (!server) return null;

  // Find the best RDAP service
  const rdapService = server.services
    .filter(s => s.protocol === 'rdap' && s.status !== 'unreachable' && s.status !== 'deprecated')
    .sort((a, b) => {
      if (a.source.priority !== b.source.priority) {
        return b.source.priority - a.source.priority;
      }
      if (a.source.reliabilityScore !== b.source.reliabilityScore) {
        return b.source.reliabilityScore - a.source.reliabilityScore;
      }
      return (b.weight || 0) - (a.weight || 0);
    })[0];

  if (!rdapService?.rdap) return null;

  return rdapService.rdap.baseUrl;
}

/**
 * @deprecated Use the new TldService interface instead.
 * This function will be removed in v2.0.0.
 * 
 * Convert a TLD to the legacy WhoisServerConfig format.
 * Uses the best available WHOIS service for the TLD.
 * 
 * @param tld - TLD name (without leading dot) 
 * @returns Legacy config object or null if no WHOIS service available
 */
export function toLegacyWhoisConfig(tld: string): LegacyWhoisServerConfig | null {
  const server = getTldServerFromData(tld);
  if (!server) return null;

  const whoisService = server.services
    .filter(s => s.protocol === 'whois' && s.status !== 'unreachable' && s.status !== 'deprecated')
    .sort((a, b) => b.source.priority - a.source.priority)[0];

  if (!whoisService) return null;

  return {
    whois_server: whoisService.host,
    port: whoisService.port || 43,
    rate_limit: estimateRateLimit(whoisService.source.origin),
    timeout: whoisService.timeoutMs,
    referrals_supported: estimateReferralSupport(whoisService.host),
    encoding: 'utf-8', // Default assumption
    last_verified: whoisService.source.verifiedAt || '',
    source: mapSourceOriginToLegacy(whoisService.source.origin) as any,
    notes: whoisService.source.notes || whoisService.disabledReason || ''
  };
}

/**
 * @deprecated Use the new TldServer.services array instead.
 * This function will be removed in v2.0.0.
 * 
 * Check if a TLD has RDAP support.
 * 
 * @param tld - TLD name (without leading dot)
 * @returns True if TLD has at least one RDAP service
 */
export function hasRdapSupport(tld: string): boolean {
  const server = getTldServerFromData(tld);
  if (!server) return false;

  return server.services.some(s => 
    s.protocol === 'rdap' && 
    s.status !== 'unreachable' && 
    s.status !== 'deprecated'
  );
}

/**
 * @deprecated Use the new TldServer.services array instead.
 * This function will be removed in v2.0.0.
 * 
 * Get all available protocols for a TLD.
 * 
 * @param tld - TLD name (without leading dot)
 * @returns Array of available protocols
 */
export function getAvailableProtocols(tld: string): Array<'whois' | 'rdap' | 'http'> {
  const server = getTldServerFromData(tld);
  if (!server) return [];

  const protocols = new Set<'whois' | 'rdap' | 'http'>();
  
  server.services
    .filter(s => s.status !== 'unreachable' && s.status !== 'deprecated')
    .forEach(s => protocols.add(s.protocol));

  return Array.from(protocols);
}

// Private helper functions

function getTldServerFromData(tld: string): TldServer | null {
  return (TLD_DATA.tlds as any)[tld.toLowerCase()] || null;
}

function estimateRateLimit(origin: SourceOrigin): number {
  // Conservative rate limit estimates by source type
  switch (origin) {
    case 'iana':
    case 'rdap':
      return 1000; // 1 second between requests
    case 'community':
      return 2000; // 2 seconds between requests  
    case 'manual':
      return 1500; // 1.5 seconds between requests
    case 'heuristic':
      return 3000; // 3 seconds between requests (very conservative)
    default:
      return 2000; // Default 2 seconds
  }
}

function estimateReferralSupport(host: string): boolean {
  // Heuristic: assume major registries support referrals
  const referralHosts = [
    'whois.verisign-grs.com',
    'whois.afilias.net', 
    'whois.nic.uk',
    'whois.denic.de',
    'whois.registry.google'
  ];
  
  return referralHosts.some(h => host.includes(h) || h.includes(host));
}

function mapSourceOriginToLegacy(origin: SourceOrigin): string {
  // Map new source origins to legacy source names
  switch (origin) {
    case 'iana':
      return 'iana';
    case 'rdap':
      return 'iana-scraped'; // RDAP bootstrap is IANA-derived
    case 'community':
      return 'community';
    case 'manual':
      return 'manual-overrides';
    case 'heuristic':
      return 'scraped';
    default:
      return 'manual';
  }
}

/**
 * @deprecated This entire module will be removed in v2.0.0
 * 
 * Migration guide:
 * 
 * Instead of:
 *   import { getBestWhoisHost } from './tlds/compat.js';
 *   const whois = getBestWhoisHost('com');
 * 
 * Use:
 *   import { getTldServer } from './data/tld-servers.js';
 *   const server = getTldServer('com');
 *   const whoisService = server?.services.find(s => s.protocol === 'whois');
 *   const whois = whoisService ? { host: whoisService.host, port: whoisService.port || 43 } : null;
 * 
 * Instead of:
 *   import { toLegacyWhoisConfig } from './tlds/compat.js';
 *   const config = toLegacyWhoisConfig('org');
 * 
 * Use:
 *   import { getTldServer } from './data/tld-servers.js';
 *   const server = getTldServer('org');
 *   const service = server?.services.find(s => s.protocol === 'whois');
 *   // Access service properties directly: service.host, service.timeoutMs, etc.
 */