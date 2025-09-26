/**
 * Statistics Computation for TLD Data Generation
 * 
 * Utilities for computing comprehensive statistics and metadata
 * about the generated TLD data for quality assurance and monitoring.
 */

import type { TldServer, TldService, GenerationMetadata, SourceOrigin, VerificationStatus } from '../schema.js';

import type { VerificationStats } from './verify.js';

/**
 * Detailed coverage statistics
 */
export interface CoverageStats {
  /** Total number of TLDs */
  totalTlds: number;
  
  /** TLDs with at least one service */
  tldsWithServices: number;
  
  /** TLDs with no services */
  tldsWithoutServices: number;
  
  /** TLDs with RDAP services */
  tldsWithRdap: number;
  
  /** TLDs with WHOIS services */
  tldsWithWhois: number;
  
  /** TLDs with both RDAP and WHOIS */
  tldsWithBoth: number;
  
  /** Coverage percentages */
  coverage: {
    withServices: number;
    rdap: number;
    whois: number;
    both: number;
  };
}

/**
 * Service quality statistics
 */
export interface QualityStats {
  /** Services by verification status */
  verificationStatus: Record<VerificationStatus, number>;
  
  /** Services by reliability score ranges */
  reliabilityRanges: {
    high: number; // 0.8-1.0
    medium: number; // 0.5-0.79
    low: number; // 0.0-0.49
  };
  
  /** Services with metadata enrichment */
  enriched: {
    rdapWithConformance: number;
    rdapWithNotices: number;
    rdapWithTerms: number;
    rdapWithHelp: number;
  };
  
  /** Average reliability score */
  avgReliabilityScore: number;
  
  /** Services with timeout overrides */
  customTimeouts: number;
  
  /** Services with retry policy overrides */
  customRetryPolicies: number;
}

/**
 * Source distribution statistics
 */
export interface SourceStats {
  /** Services by origin */
  byOrigin: Record<SourceOrigin, number>;
  
  /** Services by priority level */
  byPriority: Record<number, number>;
  
  /** Most recent refresh times by origin */
  lastRefresh: Record<SourceOrigin, string | null>;
  
  /** Services with source URLs */
  withSourceUrls: number;
  
  /** Services with verification timestamps */
  withVerification: number;
  
  /** Services with source notes */
  withNotes: number;
}

/**
 * Top-level TLD statistics
 */
export interface TopLevelStats {
  /** Generic TLDs (.com, .org, etc.) */
  generic: number;
  
  /** Country code TLDs (.us, .uk, etc.) */
  countryCode: number;
  
  /** Internationalized domain names */
  internationalized: number;
  
  /** Most popular TLD categories */
  topCategories: Array<{ category: string; count: number }>;
  
  /** TLDs by length */
  lengthDistribution: Record<number, number>;
}

/**
 * Compute comprehensive statistics from TLD data
 */
export function computeComprehensiveStats(
  tlds: Map<string, TldServer>,
  verificationStats?: VerificationStats
): {
  coverage: CoverageStats;
  quality: QualityStats;
  sources: SourceStats;
  topLevel: TopLevelStats;
} {
  const coverage = computeCoverageStats(tlds);
  const quality = computeQualityStats(tlds, verificationStats);
  const sources = computeSourceStats(tlds);
  const topLevel = computeTopLevelStats(tlds);
  
  return { coverage, quality, sources, topLevel };
}

/**
 * Compute coverage statistics
 */
function computeCoverageStats(tlds: Map<string, TldServer>): CoverageStats {
  let tldsWithServices = 0;
  let tldsWithRdap = 0;
  let tldsWithWhois = 0;
  let tldsWithBoth = 0;
  
  for (const tldServer of tlds.values()) {
    const hasServices = tldServer.services.length > 0;
    const hasRdap = tldServer.services.some(s => s.protocol === 'rdap');
    const hasWhois = tldServer.services.some(s => s.protocol === 'whois');
    
    if (hasServices) tldsWithServices++;
    if (hasRdap) tldsWithRdap++;
    if (hasWhois) tldsWithWhois++;
    if (hasRdap && hasWhois) tldsWithBoth++;
  }
  
  const total = tlds.size;
  const tldsWithoutServices = total - tldsWithServices;
  
  return {
    totalTlds: total,
    tldsWithServices,
    tldsWithoutServices,
    tldsWithRdap,
    tldsWithWhois,
    tldsWithBoth,
    coverage: {
      withServices: total > 0 ? (tldsWithServices / total) * 100 : 0,
      rdap: total > 0 ? (tldsWithRdap / total) * 100 : 0,
      whois: total > 0 ? (tldsWithWhois / total) * 100 : 0,
      both: total > 0 ? (tldsWithBoth / total) * 100 : 0,
    },
  };
}

/**
 * Compute quality statistics
 */
function computeQualityStats(tlds: Map<string, TldServer>, verificationStats?: VerificationStats): QualityStats {
  const verificationStatus: Record<string, number> = {};
  const reliabilityRanges = { high: 0, medium: 0, low: 0 };
  const enriched = {
    rdapWithConformance: 0,
    rdapWithNotices: 0,
    rdapWithTerms: 0,
    rdapWithHelp: 0,
  };
  
  let totalReliabilityScore = 0;
  let serviceCount = 0;
  let customTimeouts = 0;
  let customRetryPolicies = 0;
  
  for (const tldServer of tlds.values()) {
    for (const service of tldServer.services) {
      serviceCount++;
      
      // Verification status
      const status = service.status;
      verificationStatus[status] = (verificationStatus[status] || 0) + 1;
      
      // Reliability score ranges
      const score = service.source.reliabilityScore;
      totalReliabilityScore += score;
      
      if (score >= 0.8) {
        reliabilityRanges.high++;
      } else if (score >= 0.5) {
        reliabilityRanges.medium++;
      } else {
        reliabilityRanges.low++;
      }
      
      // RDAP enrichment
      if (service.protocol === 'rdap' && service.rdap) {
        if (service.rdap.rdapConformance.length > 0) enriched.rdapWithConformance++;
        if (service.rdap.notices.length > 0) enriched.rdapWithNotices++;
        if (service.rdap.termsOfServiceUrl) enriched.rdapWithTerms++;
        if (service.rdap.helpUrls.length > 0) enriched.rdapWithHelp++;
      }
      
      // Custom configurations
      if (service.timeoutMs !== 8000) customTimeouts++; // Default is 8000ms
      if (service.retry.maxAttempts !== 3) customRetryPolicies++; // Default is 3
    }
  }
  
  return {
    verificationStatus: verificationStatus as Record<VerificationStatus, number>,
    reliabilityRanges,
    enriched,
    avgReliabilityScore: serviceCount > 0 ? totalReliabilityScore / serviceCount : 0,
    customTimeouts,
    customRetryPolicies,
  };
}

/**
 * Compute source statistics
 */
function computeSourceStats(tlds: Map<string, TldServer>): SourceStats {
  const byOrigin: Record<string, number> = {};
  const byPriority: Record<number, number> = {};
  const lastRefresh: Record<string, string | null> = {};
  
  let withSourceUrls = 0;
  let withVerification = 0;
  let withNotes = 0;
  
  for (const tldServer of tlds.values()) {
    for (const service of tldServer.services) {
      const origin = service.source.origin;
      const priority = service.source.priority;
      
      // Count by origin
      byOrigin[origin] = (byOrigin[origin] || 0) + 1;
      
      // Count by priority
      byPriority[priority] = (byPriority[priority] || 0) + 1;
      
      // Track last refresh times
      const refreshTime = service.source.retrievedAt;
      if (!lastRefresh[origin] || refreshTime > lastRefresh[origin]) {
        lastRefresh[origin] = refreshTime;
      }
      
      // Count enriched sources
      if (service.source.sourceUrl) withSourceUrls++;
      if (service.source.verifiedAt) withVerification++;
      if (service.source.notes) withNotes++;
    }
  }
  
  return {
    byOrigin: byOrigin as Record<SourceOrigin, number>,
    byPriority,
    lastRefresh: lastRefresh as Record<SourceOrigin, string | null>,
    withSourceUrls,
    withVerification,
    withNotes,
  };
}

/**
 * Compute top-level domain statistics
 */
function computeTopLevelStats(tlds: Map<string, TldServer>): TopLevelStats {
  let generic = 0;
  let countryCode = 0;
  let internationalized = 0;
  const lengthDistribution: Record<number, number> = {};
  const categoryCount: Record<string, number> = {};
  
  for (const [tld] of tlds) {
    const length = tld.length;
    lengthDistribution[length] = (lengthDistribution[length] || 0) + 1;
    
    // Detect internationalized domains (contains non-ASCII)
    if (/[^\x00-\x7F]/.test(tld) || tld.startsWith('xn--')) {
      internationalized++;
    }
    // Detect country code TLDs (2-letter)
    else if (length === 2) {
      countryCode++;
    }
    // Everything else is generic
    else {
      generic++;
      
      // Categorize generic TLDs
      const category = categorizeGenericTld(tld);
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    }
  }
  
  // Sort categories by count
  const topCategories = Object.entries(categoryCount)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
  
  return {
    generic,
    countryCode,
    internationalized,
    topCategories,
    lengthDistribution,
  };
}

/**
 * Categorize generic TLD by common patterns
 */
function categorizeGenericTld(tld: string): string {
  // Business/Commercial
  if (['com', 'biz', 'business', 'company', 'corp', 'inc', 'llc', 'ltd'].includes(tld)) {
    return 'business';
  }
  
  // Organizations
  if (['org', 'ngo', 'ong', 'foundation', 'charity'].includes(tld)) {
    return 'organization';
  }
  
  // Technology
  if (['tech', 'technology', 'app', 'dev', 'digital', 'online', 'web', 'website', 'cloud', 'ai', 'io'].includes(tld)) {
    return 'technology';
  }
  
  // Media/Creative
  if (['media', 'news', 'blog', 'art', 'design', 'photo', 'music', 'video', 'tv', 'radio'].includes(tld)) {
    return 'media';
  }
  
  // Geographic
  if (['city', 'town', 'country', 'place', 'world', 'global', 'international'].includes(tld)) {
    return 'geographic';
  }
  
  // Education
  if (['edu', 'education', 'school', 'university', 'academy', 'college'].includes(tld)) {
    return 'education';
  }
  
  // Government
  if (['gov', 'government', 'mil', 'military'].includes(tld)) {
    return 'government';
  }
  
  // Generic catch-all
  return 'generic';
}

/**
 * Generate a textual summary of statistics
 */
export function generateStatsSummary(
  coverage: CoverageStats,
  quality: QualityStats,
  sources: SourceStats,
  topLevel: TopLevelStats
): string {
  const lines = [
    '📊 TLD Data Statistics Summary',
    '═══════════════════════════════',
    '',
    '📈 Coverage Statistics:',
    `  • Total TLDs: ${coverage.totalTlds.toLocaleString()}`,
    `  • TLDs with services: ${coverage.tldsWithServices.toLocaleString()} (${coverage.coverage.withServices.toFixed(1)}%)`,
    `  • RDAP coverage: ${coverage.tldsWithRdap.toLocaleString()} (${coverage.coverage.rdap.toFixed(1)}%)`,
    `  • WHOIS coverage: ${coverage.tldsWithWhois.toLocaleString()} (${coverage.coverage.whois.toFixed(1)}%)`,
    `  • Dual protocol: ${coverage.tldsWithBoth.toLocaleString()} (${coverage.coverage.both.toFixed(1)}%)`,
    '',
    '🎯 Quality Statistics:',
    `  • Avg reliability score: ${quality.avgReliabilityScore.toFixed(3)}`,
    `  • High reliability (≥0.8): ${quality.reliabilityRanges.high.toLocaleString()}`,
    `  • Medium reliability (0.5-0.79): ${quality.reliabilityRanges.medium.toLocaleString()}`,
    `  • Low reliability (<0.5): ${quality.reliabilityRanges.low.toLocaleString()}`,
    `  • Verified services: ${(quality.verificationStatus.verified || 0).toLocaleString()}`,
    `  • RDAP with conformance: ${quality.enriched.rdapWithConformance.toLocaleString()}`,
    '',
    '📚 Source Distribution:',
    ...Object.entries(sources.byOrigin).map(([origin, count]) => 
      `  • ${origin}: ${count.toLocaleString()}`
    ),
    '',
    '🌍 TLD Categories:',
    `  • Generic TLDs: ${topLevel.generic.toLocaleString()}`,
    `  • Country code TLDs: ${topLevel.countryCode.toLocaleString()}`,
    `  • Internationalized TLDs: ${topLevel.internationalized.toLocaleString()}`,
    '',
    '📊 Length Distribution:',
    ...Object.entries(topLevel.lengthDistribution)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .map(([length, count]) => `  • ${length} chars: ${count.toLocaleString()}`),
  ];
  
  return lines.join('\n');
}

/**
 * Export statistics to JSON format
 */
export function exportStatsAsJson(
  coverage: CoverageStats,
  quality: QualityStats,
  sources: SourceStats,
  topLevel: TopLevelStats,
  metadata: GenerationMetadata
): string {
  const stats = {
    timestamp: new Date().toISOString(),
    metadata: {
      schemaVersion: metadata.schemaVersion,
      generatedAt: metadata.generatedAt,
      totalTlds: metadata.totalTlds,
      totalServices: metadata.totalServices,
      warnings: metadata.warnings.length,
    },
    coverage,
    quality,
    sources,
    topLevel,
  };
  
  return JSON.stringify(stats, null, 2);
}

/**
 * Validate statistics for consistency
 */
export function validateStats(
  coverage: CoverageStats,
  quality: QualityStats,
  sources: SourceStats,
  metadata: GenerationMetadata
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Coverage consistency
  if (coverage.totalTlds !== metadata.totalTlds) {
    errors.push(`Coverage TLD count (${coverage.totalTlds}) doesn't match metadata (${metadata.totalTlds})`);
  }
  
  if (coverage.tldsWithServices + coverage.tldsWithoutServices !== coverage.totalTlds) {
    errors.push('Coverage counts don\'t sum to total TLDs');
  }
  
  // Quality consistency
  const totalVerificationStatuses = Object.values(quality.verificationStatus).reduce((sum, count) => sum + count, 0);
  if (totalVerificationStatuses !== metadata.totalServices) {
    errors.push(`Verification status counts (${totalVerificationStatuses}) don't match total services (${metadata.totalServices})`);
  }
  
  const totalReliabilityRanges = quality.reliabilityRanges.high + quality.reliabilityRanges.medium + quality.reliabilityRanges.low;
  if (totalReliabilityRanges !== metadata.totalServices) {
    errors.push(`Reliability range counts (${totalReliabilityRanges}) don't match total services (${metadata.totalServices})`);
  }
  
  // Source consistency
  const totalSourceServices = Object.values(sources.byOrigin).reduce((sum, count) => sum + count, 0);
  if (totalSourceServices !== metadata.totalServices) {
    errors.push(`Source service counts (${totalSourceServices}) don't match total services (${metadata.totalServices})`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}