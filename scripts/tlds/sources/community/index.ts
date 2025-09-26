/**
 * Community Sources Registry
 * 
 * Central registry for all community WHOIS server sources.
 * Provides a unified interface for fetching and parsing community data.
 */

import type { CommunitySource } from './types.js';
import { createWepposSource } from './weppos.js';

/**
 * Registry of all available community sources
 */
export const COMMUNITY_SOURCES = new Map<string, CommunitySource>([
  ['weppos', createWepposSource()],
  // Future sources can be added here:
  // ['whois-server-list', createWhoisServerListSource()],
  // ['custom-source', createCustomSource()],
]);

/**
 * Get a community source by ID
 */
export function getCommunitySource(id: string): CommunitySource | undefined {
  return COMMUNITY_SOURCES.get(id);
}

/**
 * Get all available community sources
 */
export function getAllCommunitySources(): CommunitySource[] {
  return Array.from(COMMUNITY_SOURCES.values());
}

/**
 * Get community source IDs
 */
export function getCommunitySourceIds(): string[] {
  return Array.from(COMMUNITY_SOURCES.keys());
}

/**
 * Check if a community source exists
 */
export function hasCommunitySource(id: string): boolean {
  return COMMUNITY_SOURCES.has(id);
}

// Re-export types for convenience
export type { 
  CommunitySource, 
  CommunityRawPayload,
  CommunityFetchOptions,
  ParsedCommunityEntry,
  ParseContext,
  CommunityAggregatedOutput,
  ProcessingStats,
  Warning,
  WarningCategory,
  WarningsCollector,
  WarningsSummary,
  HostnameValidationResult,
  TldValidationResult,
  TldService,
  SourceInfo
} from './types.js';