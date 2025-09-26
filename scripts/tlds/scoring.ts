/**
 * TLD Source Classification and Reliability Scoring
 * 
 * This module implements the priority and reliability scoring system for TLD sources,
 * following the explicit priority ordering: manual > IANA > RDAP > community.
 */

import { clamp01, daysSince } from '../../src/tlds/utils.js';

/**
 * Supported source origins for TLD data
 */
export type SourceOrigin = 'manual' | 'iana' | 'rdap' | 'community';

/**
 * Raw TLD entry from a data source before processing
 */
export interface RawTldEntry {
  /** Original data from the source file */
  raw: unknown;
  /** Source type */
  source: SourceOrigin;
  /** When this entry was observed/retrieved */
  observedAt: string;
  /** Source file path or URL */
  sourceRef: string;
}

/**
 * TLD service candidate with scoring information
 */
export interface TldServiceCandidate {
  /** Service endpoint (normalized) */
  endpoint: { host: string; port?: number } | string;
  /** Source origin */
  source: SourceOrigin;
  /** Source priority score (1.0 = highest) */
  sourcePriority: number;
  /** Reliability score (0.0 - 1.0) */
  reliability: number;
  /** Whether this endpoint has been verified as working */
  verified?: boolean;
  /** When this endpoint was last verified (ISO 8601) */
  lastVerified?: string;
  /** Original raw data from source */
  raw?: unknown;
  /** Additional metadata */
  meta?: {
    /** When this data was observed */
    observedAt?: string;
    /** Additional comments or notes */
    comments?: string;
    /** Reference to source file/URL */
    sourceRef?: string;
  };
}

/**
 * Get source priority score for a given source origin
 * 
 * Priority hierarchy (higher = more trusted):
 * - Manual: 1.0 (highest - human-curated overrides)
 * - IANA: 0.95 (official registry data)
 * - RDAP: 0.9 (RDAP bootstrap from IANA)
 * - Community: 0.7 (community-maintained lists)
 * 
 * @param source - Source origin
 * @returns Priority score between 0.0 and 1.0
 */
export function getSourcePriority(source: SourceOrigin): number {
  const priorities: Record<SourceOrigin, number> = {
    manual: 1.0,
    iana: 0.95,
    rdap: 0.9,
    community: 0.7,
  };
  
  return priorities[source];
}

/**
 * Get base reliability score for a source origin
 * 
 * Base reliability reflects the general trustworthiness of each source type
 * before considering verification status and age.
 * 
 * @param source - Source origin  
 * @returns Base reliability score between 0.0 and 1.0
 */
export function getBaseReliability(source: SourceOrigin): number {
  const baseReliability: Record<SourceOrigin, number> = {
    manual: 0.95,   // High - human-verified
    iana: 0.9,      // High - official source
    rdap: 0.85,     // Good - derived from IANA
    community: 0.7, // Moderate - varies in quality
  };
  
  return baseReliability[source];
}

/**
 * Calculate adjusted reliability score for a TLD service candidate
 * 
 * Adjustments based on verification status and age:
 * - +0.05 if verified === true
 * - +0.02 if lastVerified within 180 days
 * - -0.03 if lastVerified older than 365 days
 * - Final score clamped to [0, 1]
 * 
 * @param candidate - TLD service candidate
 * @param now - Current date (for testing)
 * @returns Adjusted reliability score
 */
export function calculateReliability(candidate: TldServiceCandidate, now: Date = new Date()): number {
  let reliability = getBaseReliability(candidate.source);
  
  // Boost for verified endpoints
  if (candidate.verified === true) {
    reliability += 0.05;
  }
  
  // Adjust based on verification age
  if (candidate.lastVerified) {
    try {
      const daysSinceVerification = daysSince(candidate.lastVerified, now);
      
      if (daysSinceVerification <= 180) {
        // Recent verification is good
        reliability += 0.02;
      } else if (daysSinceVerification > 365) {
        // Old verification reduces confidence
        reliability -= 0.03;
      }
      // No adjustment for 180-365 day range
    } catch (error) {
      // Invalid date format - no adjustment
      console.warn(`Invalid lastVerified date: ${candidate.lastVerified}`);
    }
  }
  
  return clamp01(reliability);
}

/**
 * Create a TLD service candidate from raw entry data
 * 
 * @param entry - Raw TLD entry from source
 * @param endpoint - Normalized endpoint  
 * @param verified - Whether endpoint is verified (optional)
 * @param lastVerified - When endpoint was last verified (optional)
 * @param now - Current date (for reliability calculation)
 * @returns TLD service candidate with calculated scores
 */
export function createCandidate(
  entry: RawTldEntry,
  endpoint: { host: string; port?: number } | string,
  verified?: boolean,
  lastVerified?: string,
  now: Date = new Date()
): TldServiceCandidate {
  const candidate: TldServiceCandidate = {
    endpoint,
    source: entry.source,
    sourcePriority: getSourcePriority(entry.source),
    reliability: 0, // Will be calculated below
    verified,
    lastVerified,
    raw: entry.raw,
    meta: {
      observedAt: entry.observedAt,
      sourceRef: entry.sourceRef,
    },
  };
  
  // Calculate reliability score
  candidate.reliability = calculateReliability(candidate, now);
  
  return candidate;
}

/**
 * Sort TLD service candidates using the defined priority system
 * 
 * Sort order (descending precedence):
 * 1. Source priority (higher is better)
 * 2. Reliability score (higher is better)  
 * 3. Source name (ascending, for deterministic output)
 * 4. Endpoint string (ascending, for deterministic output)
 * 
 * @param candidates - Array of candidates to sort
 * @returns Sorted array (does not mutate original)
 */
export function sortCandidatesByPriority(candidates: TldServiceCandidate[]): TldServiceCandidate[] {
  return [...candidates].sort((a, b) => {
    // 1. Source priority (higher is better)
    if (a.sourcePriority !== b.sourcePriority) {
      return b.sourcePriority - a.sourcePriority;
    }
    
    // 2. Reliability score (higher is better)
    if (a.reliability !== b.reliability) {
      return b.reliability - a.reliability;
    }
    
    // 3. Source name (ascending, for deterministic output)
    if (a.source !== b.source) {
      return a.source.localeCompare(b.source);
    }
    
    // 4. Endpoint string (ascending, for deterministic output)
    const endpointA = typeof a.endpoint === 'string'
      ? a.endpoint
      : `${a.endpoint.host}:${a.endpoint.port || 43}`;
    const endpointB = typeof b.endpoint === 'string'
      ? b.endpoint
      : `${b.endpoint.host}:${b.endpoint.port || 43}`;
    
    return endpointA.localeCompare(endpointB);
  });
}

/**
 * Select the best candidate from a sorted list
 * 
 * The best candidate is simply the first one after sorting by priority.
 * This implements the explicit priority ordering defined in the design.
 * 
 * @param candidates - Sorted array of candidates
 * @returns Best candidate or null if array is empty
 */
export function selectBestCandidate(candidates: TldServiceCandidate[]): TldServiceCandidate | null {
  if (candidates.length === 0) {
    return null;
  }
  
  // Ensure candidates are sorted
  const sorted = sortCandidatesByPriority(candidates);
  return sorted[0];
}

/**
 * Generate rationale for why a particular candidate was chosen
 * 
 * @param chosen - The selected candidate
 * @param allCandidates - All candidates that were considered  
 * @returns Human-readable explanation of the selection
 */
export function generateSelectionRationale(
  chosen: TldServiceCandidate,
  allCandidates: TldServiceCandidate[]
): string {
  if (allCandidates.length === 1) {
    return 'Only candidate available';
  }
  
  const sorted = sortCandidatesByPriority(allCandidates);
  const alternatives = sorted.slice(1);
  
  if (alternatives.length === 0) {
    return 'Only candidate available after filtering';
  }
  
  const reasons: string[] = [];
  
  // Check if source priority was decisive
  const higherPrioritySources = alternatives.filter(c => c.sourcePriority > chosen.sourcePriority);
  if (higherPrioritySources.length === 0 && alternatives.some(c => c.sourcePriority < chosen.sourcePriority)) {
    reasons.push(`source priority (${chosen.source}: ${chosen.sourcePriority})`);
  }
  
  // Check if reliability was decisive
  const equalPriority = alternatives.filter(c => c.sourcePriority === chosen.sourcePriority);
  if (equalPriority.length > 0 && equalPriority.some(c => c.reliability < chosen.reliability)) {
    reasons.push(`reliability score (${chosen.reliability.toFixed(3)})`);
  }
  
  // Check if verification status helped
  if (chosen.verified === true && alternatives.some(c => c.verified !== true)) {
    reasons.push('verified endpoint');
  }
  
  if (reasons.length === 0) {
    reasons.push('tie-breaker (deterministic ordering)');
  }
  
  return `Selected based on: ${reasons.join(', ')}`;
}

/**
 * Detect conflicts between candidates
 * 
 * A conflict occurs when multiple candidates have different endpoints
 * but similar priority/reliability scores, or when a lower-priority
 * source is chosen due to verification/reliability factors.
 * 
 * @param chosen - The selected candidate
 * @param allCandidates - All candidates that were considered
 * @returns Conflict information or null if no conflict
 */
export function detectConflict(
  chosen: TldServiceCandidate,
  allCandidates: TldServiceCandidate[]
): {
  hasConflict: boolean;
  conflictType: 'endpoint' | 'priority_override' | 'none';
  overriddenCandidates: TldServiceCandidate[];
  rationale: string;
} | null {
  if (allCandidates.length <= 1) {
    return {
      hasConflict: false,
      conflictType: 'none',
      overriddenCandidates: [],
      rationale: 'No alternatives to conflict with',
    };
  }
  
  const sorted = sortCandidatesByPriority(allCandidates);
  const alternatives = sorted.slice(1);
  
  // Check for endpoint conflicts (different endpoints at same priority level)
  const samePriority = alternatives.filter(c => c.sourcePriority === chosen.sourcePriority);
  if (samePriority.length > 0) {
    const differentEndpoints = samePriority.filter(c => {
      if (typeof c.endpoint === 'string' && typeof chosen.endpoint === 'string') {
        return c.endpoint !== chosen.endpoint;
      }
      if (typeof c.endpoint === 'object' && typeof chosen.endpoint === 'object') {
        return c.endpoint.host !== chosen.endpoint.host || 
               (c.endpoint.port || 43) !== (chosen.endpoint.port || 43);
      }
      return true; // Different types
    });
    
    if (differentEndpoints.length > 0) {
      return {
        hasConflict: true,
        conflictType: 'endpoint',
        overriddenCandidates: differentEndpoints,
        rationale: `Multiple different endpoints at same priority level (${chosen.sourcePriority})`,
      };
    }
  }
  
  // Check for priority overrides (higher priority source was available)
  const higherPriority = alternatives.filter(c => c.sourcePriority > chosen.sourcePriority);
  if (higherPriority.length > 0) {
    return {
      hasConflict: true,
      conflictType: 'priority_override',
      overriddenCandidates: higherPriority,
      rationale: `Higher priority source overridden due to reliability/verification factors`,
    };
  }
  
  return {
    hasConflict: false,
    conflictType: 'none',
    overriddenCandidates: [],
    rationale: 'Clean priority-based selection',
  };
}