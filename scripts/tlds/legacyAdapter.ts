/**
 * Legacy Schema Adapter
 * 
 * This module provides conversion functions to map legacy data formats
 * to the new TLD service candidate system.
 */

import { normalizeWhoisEndpoint, normalizeRdapEndpoint } from '../../src/tlds/utils.js';

import { RawTldEntry, TldServiceCandidate, createCandidate } from './scoring.js';

/**
 * Legacy WHOIS server configuration format
 */
export interface LegacyWhoisServerConfig {
  whois_server: string;
  port?: number;
  rate_limit?: number;
  timeout?: number;
  referrals_supported?: boolean;
  encoding?: string;
  last_verified?: string;
  source?: string;
  notes?: string;
  // Additional legacy fields that might exist
  [key: string]: unknown;
}

/**
 * RDAP bootstrap service entry format
 */
export interface RdapBootstrapEntry {
  tld: string;
  rdapUrls: string[];
  fullService: unknown;
}

/**
 * Convert legacy WHOIS server config to TLD service candidates
 * 
 * @param rawData - Legacy WHOIS server configuration
 * @param entry - Raw TLD entry metadata
 * @param now - Current date (for reliability calculation)
 * @returns Array of WHOIS service candidates
 */
export function convertWhoisServerConfigToTldServiceCandidates(
  rawData: LegacyWhoisServerConfig,
  entry: RawTldEntry,
  now: Date = new Date()
): TldServiceCandidate[] {
  const candidates: TldServiceCandidate[] = [];
  
  try {
    // Normalize the WHOIS endpoint
    const endpoint = normalizeWhoisEndpoint(
      rawData.port && rawData.port !== 43
        ? `${rawData.whois_server}:${rawData.port}`
        : rawData.whois_server
    );
    
    // Determine verification status
    const verified = determineVerificationStatus(rawData);
    const lastVerified = rawData.last_verified || undefined;
    
    // Create the candidate
    const candidate = createCandidate(
      entry,
      endpoint,
      verified,
      lastVerified,
      now
    );
    
    // Add additional metadata from legacy format
    if (candidate.meta) {
      candidate.meta.comments = buildLegacyComments(rawData);
    }
    
    candidates.push(candidate);
    
  } catch (error) {
    // If endpoint normalization fails, log but don't throw
    console.warn(`Failed to convert WHOIS config for ${entry.sourceRef}: ${error instanceof Error ? error.message : error}`);
  }
  
  return candidates;
}

/**
 * Convert RDAP bootstrap entries to TLD service candidates
 * 
 * @param rawData - RDAP bootstrap entry
 * @param entry - Raw TLD entry metadata
 * @param now - Current date (for reliability calculation)
 * @returns Array of RDAP service candidates
 */
export function convertRdapEntriesToCandidates(
  rawData: RdapBootstrapEntry,
  entry: RawTldEntry,
  now: Date = new Date()
): TldServiceCandidate[] {
  const candidates: TldServiceCandidate[] = [];
  
  if (!rawData.rdapUrls || !Array.isArray(rawData.rdapUrls)) {
    return candidates;
  }
  
  for (const url of rawData.rdapUrls) {
    if (typeof url !== 'string') continue;
    
    try {
      // Normalize the RDAP URL
      const normalizedUrl = normalizeRdapEndpoint(url);
      
      // Create candidate (RDAP endpoints are generally considered verified by IANA)
      const candidate = createCandidate(
        entry,
        normalizedUrl,
        true, // RDAP bootstrap entries are implicitly verified
        entry.observedAt,
        now
      );
      
      // Add RDAP-specific metadata
      if (candidate.meta) {
        candidate.meta.comments = 'RDAP bootstrap entry';
      }
      
      candidates.push(candidate);
      
    } catch (error) {
      console.warn(`Failed to convert RDAP URL ${url} for ${entry.sourceRef}: ${error instanceof Error ? error.message : error}`);
    }
  }
  
  return candidates;
}

/**
 * Convert generic raw TLD entry to service candidates
 * 
 * This is the main entry point that handles different legacy formats
 * and routes them to the appropriate converter.
 * 
 * @param tld - TLD name
 * @param entry - Raw TLD entry
 * @param now - Current date (for reliability calculation)
 * @returns Array of service candidates (WHOIS and/or RDAP)
 */
export function convertRawEntryToCandidates(
  tld: string,
  entry: RawTldEntry,
  now: Date = new Date()
): {
  whoisCandidates: TldServiceCandidate[];
  rdapCandidates: TldServiceCandidate[];
} {
  const whoisCandidates: TldServiceCandidate[] = [];
  const rdapCandidates: TldServiceCandidate[] = [];
  
  if (!entry.raw || typeof entry.raw !== 'object') {
    return { whoisCandidates, rdapCandidates };
  }
  
  const rawData = entry.raw as Record<string, unknown>;
  
  // Check if this looks like a legacy WHOIS server config
  if (rawData.whois_server && typeof rawData.whois_server === 'string') {
    const legacyConfig = rawData as LegacyWhoisServerConfig;
    whoisCandidates.push(...convertWhoisServerConfigToTldServiceCandidates(legacyConfig, entry, now));
  }
  
  // Check if this looks like RDAP bootstrap data
  if (rawData.rdapUrls && Array.isArray(rawData.rdapUrls)) {
    const rdapData = rawData as RdapBootstrapEntry;
    rdapCandidates.push(...convertRdapEntriesToCandidates(rdapData, entry, now));
  }
  
  // Check for other possible formats...
  // This is where we could add support for additional legacy formats
  
  return { whoisCandidates, rdapCandidates };
}

/**
 * Determine verification status from legacy config
 */
function determineVerificationStatus(config: LegacyWhoisServerConfig): boolean | undefined {
  // If there's a last_verified date, consider it verified
  if (config.last_verified) {
    return true;
  }
  
  // High-confidence sources are considered implicitly verified
  if (config.source === 'iana' || config.source === 'manual') {
    return true;
  }
  
  // Manual overrides with notes might indicate verification
  if (config.source === 'manual-overrides' && config.notes) {
    return true;
  }
  
  // Community sources are not assumed to be verified
  return undefined;
}

/**
 * Build comments from legacy config fields
 */
function buildLegacyComments(config: LegacyWhoisServerConfig): string | undefined {
  const parts: string[] = [];
  
  if (config.notes) {
    parts.push(config.notes);
  }
  
  if (config.encoding && config.encoding !== 'utf-8') {
    parts.push(`Encoding: ${config.encoding}`);
  }
  
  if (config.referrals_supported !== undefined) {
    parts.push(`Referrals: ${config.referrals_supported ? 'supported' : 'not supported'}`);
  }
  
  if (config.rate_limit && config.rate_limit !== 1000) {
    parts.push(`Rate limit: ${config.rate_limit}ms`);
  }
  
  if (config.timeout && config.timeout !== 10000) {
    parts.push(`Timeout: ${config.timeout}ms`);
  }
  
  return parts.length > 0 ? parts.join('; ') : undefined;
}

/**
 * Estimate whether a legacy source supports thin/thick WHOIS
 * 
 * This is a heuristic based on known server behavior.
 */
export function estimateWhoisThickness(config: LegacyWhoisServerConfig): 'thin' | 'thick' | 'unknown' {
  const server = config.whois_server?.toLowerCase() || '';
  
  // Known thin servers
  const thinServers = [
    'whois.verisign-grs.com',
    'whois.afilias.net',
    'whois.centralnic.com',
  ];
  
  // Known thick servers
  const thickServers = [
    'whois.pir.org',
    'whois.nic.me',
    'whois.registry.google',
  ];
  
  for (const thin of thinServers) {
    if (server.includes(thin) || thin.includes(server)) {
      return 'thin';
    }
  }
  
  for (const thick of thickServers) {
    if (server.includes(thick) || thick.includes(server)) {
      return 'thick';
    }
  }
  
  return 'unknown';
}

/**
 * Extract additional metadata from legacy config
 */
export function extractLegacyMetadata(config: LegacyWhoisServerConfig): Record<string, unknown> {
  const metadata: Record<string, unknown> = {};
  
  // Preserve important legacy fields
  if (config.rate_limit !== undefined) {
    metadata.rateLimitMs = config.rate_limit;
  }
  
  if (config.timeout !== undefined) {
    metadata.timeoutMs = config.timeout;
  }
  
  if (config.referrals_supported !== undefined) {
    metadata.referralsSupported = config.referrals_supported;
  }
  
  if (config.encoding) {
    metadata.encoding = config.encoding;
  }
  
  // Estimate thickness
  const thickness = estimateWhoisThickness(config);
  if (thickness !== 'unknown') {
    metadata.whoisThickness = thickness;
  }
  
  return metadata;
}