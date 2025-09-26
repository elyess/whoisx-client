/**
 * TLD Classifier and Merger
 * 
 * This is the main orchestration class that implements the TLD merge logic
 * extracted from scripts/build/build-database.ts with enhanced conflict detection,
 * candidate preservation, and stable output generation.
 */

import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

import type { TldServer, TldService, GenerationMetadata } from '../../src/tlds/schema.js';
import { normalizeTld, generateServiceId, stableStringify, isSameEndpoint } from '../../src/tlds/utils.js';

import { convertRawEntryToCandidates } from './legacyAdapter.js';
import { loadAllSources, LoaderConfig, LoadResult } from './loaders.js';
import { 
  TldServiceCandidate, 
  RawTldEntry, 
  SourceOrigin,
  sortCandidatesByPriority,
  selectBestCandidate,
  generateSelectionRationale,
  detectConflict
} from './scoring.js';
import { validateTldDatabase, ValidationResult } from './validator.js';


/**
 * Enriched TLD record with candidate information
 */
export interface EnrichedTldRecord {
  tld: string;
  services: EnrichedTldService[];
  sources: string[];
  lastUpdated: string;
  notes?: string;
}

/**
 * TLD service with candidate information preserved
 */
export interface EnrichedTldService {
  id: string;
  protocol: 'whois' | 'rdap';
  selected: TldServiceCandidate;
  candidates: TldServiceCandidate[];
  selectionRationale: string;
  conflictInfo?: {
    hasConflict: boolean;
    conflictType: 'endpoint' | 'priority_override' | 'none';
    overriddenCandidates: TldServiceCandidate[];
    rationale: string;
  };
}

/**
 * Merged TLD database with metadata
 */
export interface MergedTldDatabase {
  meta: GenerationMetadata & {
    runId: string;
    mergedAt: string;
    sourceFingerprints: Record<string, string>;
  };
  tlds: Record<string, EnrichedTldRecord>;
}

/**
 * Conflict report entry
 */
export interface ConflictReportEntry {
  tld: string;
  serviceType: 'whois' | 'rdap';
  sourcesInvolved: string[];
  chosenCandidate: {
    endpoint: string;
    source: SourceOrigin;
    sourcePriority: number;
    reliability: number;
    rationale: string;
  };
  overriddenData: Array<{
    endpoint: string;
    source: SourceOrigin;
    sourcePriority: number;
    reliability: number;
    reason: string;
  }>;
}

/**
 * Conflict report structure
 */
export interface ConflictReport {
  reportId: string;
  generatedAt: string;
  schemaVersion: number;
  runId: string;
  summary: {
    totalTlds: number;
    conflictingTlds: number;
    totalConflicts: number;
    overriddenSources: string[];
  };
  conflicts: ConflictReportEntry[];
}

/**
 * Configuration for TLD Classifier/Merger
 */
export interface ClassifierConfig {
  /** Data directory (default: 'data') */
  dataDir?: string;
  /** Output directory (default: 'build/out') */
  outputDir?: string;
  /** Report directory (default: 'build/reports') */
  reportDir?: string;
  /** Logger function */
  log?: (message: string) => void;
  /** Clock function (for testing) */
  now?: () => Date;
  /** Whether to fail fast on errors */
  strict?: boolean;
  /** Custom loader configuration */
  loaderConfig?: Partial<LoaderConfig>;
}

/**
 * Main TLD Classifier and Merger class
 */
export class TldClassifierMerger {
  private config: Required<ClassifierConfig>;
  private runId: string;
  private sourceData?: Map<string, RawTldEntry[]>;
  private loadResults?: LoadResult[];

  constructor(config: ClassifierConfig = {}) {
    this.config = {
      dataDir: config.dataDir || 'data',
      outputDir: config.outputDir || 'build/out',
      reportDir: config.reportDir || 'build/reports',
      log: config.log || console.log,
      now: config.now || (() => new Date()),
      strict: config.strict || false,
      loaderConfig: config.loaderConfig || {},
    };
    
    this.runId = this.generateRunId();
    this.config.log(`🔄 TLD Classifier/Merger initialized (runId: ${this.runId})`);
  }

  /**
   * Load all TLD data sources
   */
  async loadAllSources(): Promise<void> {
    const loaderConfig = {
      ...this.config.loaderConfig,
      dataDir: this.config.dataDir,
      log: this.config.log,
      strict: this.config.strict,
    };

    this.config.log('📚 Loading all TLD data sources...');
    const { data, results } = await loadAllSources(loaderConfig);
    
    this.sourceData = data;
    this.loadResults = results;

    this.config.log(`✅ Loaded ${data.size} unique TLDs from ${results.length} sources`);
  }

  /**
   * Classify and merge TLD data
   */
  classifyAndMerge(): MergedTldDatabase {
    if (!this.sourceData || !this.loadResults) {
      throw new Error('Must call loadAllSources() before classifyAndMerge()');
    }

    this.config.log('🔄 Starting TLD classification and merge process...');
    const now = this.config.now();
    const tlds: Record<string, EnrichedTldRecord> = {};
    let totalServices = 0;
    let conflictCount = 0;

    // Sort TLDs alphabetically for deterministic processing
    const sortedTlds = Array.from(this.sourceData.keys()).sort();

    for (const tld of sortedTlds) {
      try {
        const normalizedTld = normalizeTld(tld);
        const entries = this.sourceData.get(tld) || [];
        
        // Convert raw entries to candidates by service type
        const whoisCandidates: TldServiceCandidate[] = [];
        const rdapCandidates: TldServiceCandidate[] = [];
        
        for (const entry of entries) {
          const converted = convertRawEntryToCandidates(normalizedTld, entry, now);
          whoisCandidates.push(...converted.whoisCandidates);
          rdapCandidates.push(...converted.rdapCandidates);
        }

        // Deduplicate candidates by endpoint
        const uniqueWhoisCandidates = this.deduplicateCandidates(whoisCandidates);
        const uniqueRdapCandidates = this.deduplicateCandidates(rdapCandidates);

        // Build services
        const services: EnrichedTldService[] = [];
        
        // Process WHOIS candidates
        if (uniqueWhoisCandidates.length > 0) {
          const service = this.buildService(normalizedTld, 'whois', uniqueWhoisCandidates);
          if (service) {
            services.push(service);
            totalServices++;
            if (service.conflictInfo?.hasConflict) {
              conflictCount++;
            }
          }
        }

        // Process RDAP candidates  
        if (uniqueRdapCandidates.length > 0) {
          const service = this.buildService(normalizedTld, 'rdap', uniqueRdapCandidates);
          if (service) {
            services.push(service);
            totalServices++;
            if (service.conflictInfo?.hasConflict) {
              conflictCount++;
            }
          }
        }

        // Only include TLDs that have at least one service
        if (services.length > 0) {
          const sources = [...new Set(entries.map(e => e.source))];
          
          tlds[normalizedTld] = {
            tld: normalizedTld,
            services,
            sources,
            lastUpdated: now.toISOString(),
          };
        }

      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.config.log(`⚠️  Failed to process TLD ${tld}: ${message}`);
        
        if (this.config.strict) {
          throw error;
        }
      }
    }

    // Generate metadata
    const sourceFingerprints = this.generateSourceFingerprints();
    const meta: MergedTldDatabase['meta'] = {
      schemaVersion: 1,
      generatedAt: now.toISOString(),
      runId: this.runId,
      mergedAt: now.toISOString(),
      totalTlds: Object.keys(tlds).length,
      totalServices,
      perProtocolCoverage: this.calculateProtocolCoverage(tlds),
      perOriginCounts: this.calculateOriginCounts(tlds),
      verifiedCounts: this.calculateVerifiedCounts(tlds),
      lastSourceRefresh: this.getLastSourceRefresh(),
      warnings: this.collectWarnings(),
      sourceFingerprints,
    };

    this.config.log(`✅ Merged ${meta.totalTlds} TLDs with ${totalServices} services (${conflictCount} conflicts)`);

    return { meta, tlds };
  }

  /**
   * Generate comprehensive conflict report
   */
  generateConflictReport(merged: MergedTldDatabase): ConflictReport {
    const conflicts: ConflictReportEntry[] = [];
    const overriddenSources = new Set<string>();
    
    for (const [tld, record] of Object.entries(merged.tlds)) {
      for (const service of record.services) {
        if (service.conflictInfo?.hasConflict) {
          const entry: ConflictReportEntry = {
            tld,
            serviceType: service.protocol,
            sourcesInvolved: [...new Set(service.candidates.map(c => c.source))],
            chosenCandidate: {
              endpoint: this.formatEndpointString(service.selected.endpoint),
              source: service.selected.source,
              sourcePriority: service.selected.sourcePriority,
              reliability: service.selected.reliability,
              rationale: service.selectionRationale,
            },
            overriddenData: service.conflictInfo.overriddenCandidates.map(candidate => {
              overriddenSources.add(candidate.source);
              return {
                endpoint: this.formatEndpointString(candidate.endpoint),
                source: candidate.source,
                sourcePriority: candidate.sourcePriority,
                reliability: candidate.reliability,
                reason: `${service.conflictInfo!.conflictType}: ${service.conflictInfo!.rationale}`,
              };
            }),
          };
          
          conflicts.push(entry);
        }
      }
    }

    return {
      reportId: `conflicts-${this.formatTimestamp(merged.meta.generatedAt)}`,
      generatedAt: merged.meta.generatedAt,
      schemaVersion: 1,
      runId: this.runId,
      summary: {
        totalTlds: merged.meta.totalTlds,
        conflictingTlds: new Set(conflicts.map(c => c.tld)).size,
        totalConflicts: conflicts.length,
        overriddenSources: Array.from(overriddenSources).sort(),
      },
      conflicts,
    };
  }

  /**
   * Validate merged TLD database
   */
  validate(merged: MergedTldDatabase): ValidationResult {
    this.config.log('🔍 Validating merged TLD database...');
    const result = validateTldDatabase(merged);
    
    if (result.valid) {
      this.config.log(`✅ Validation passed - ${result.summary.validTlds} TLDs validated`);
    } else {
      this.config.log(`❌ Validation failed - ${result.summary.totalErrors} errors, ${result.summary.totalWarnings} warnings`);
      
      // Log first few errors for immediate feedback
      const errorSample = result.errors.slice(0, 3);
      for (const error of errorSample) {
        this.config.log(`  ❌ ${error.path}: ${error.message}`);
      }
      
      if (result.errors.length > 3) {
        this.config.log(`  ... and ${result.errors.length - 3} more errors`);
      }
    }
    
    return result;
  }

  /**
   * Write all outputs to files
   */
  async writeOutputs(options: {
    mergedJsonPath?: string;
    legacyJsonPath?: string;
    conflictReportPath?: string;
    skipValidation?: boolean;
  } = {}): Promise<void> {
    // Ensure output directories exist
    await fs.mkdir(this.config.outputDir, { recursive: true });
    await fs.mkdir(this.config.reportDir, { recursive: true });

    // Perform merge if not done already
    const merged = this.classifyAndMerge();
    
    // Validate merged data unless explicitly skipped
    if (!options.skipValidation) {
      const validationResult = this.validate(merged);
      if (!validationResult.valid && this.config.strict) {
        throw new Error(`Validation failed with ${validationResult.summary.totalErrors} errors. Use skipValidation option to override.`);
      }
    }
    
    // Generate paths
    const timestamp = this.formatTimestamp(merged.meta.generatedAt);
    const mergedPath = options.mergedJsonPath || path.join(this.config.outputDir, 'tlds.merged.json');
    const conflictPath = options.conflictReportPath || path.join(this.config.reportDir, `tld-conflicts-${timestamp}.json`);
    const conflictLatestPath = path.join(this.config.reportDir, 'tld-conflicts-latest.json');
    
    // Write merged data
    this.config.log(`📝 Writing merged data to ${mergedPath}...`);
    await fs.writeFile(mergedPath, stableStringify(merged));
    
    // Generate and write conflict report
    const conflictReport = this.generateConflictReport(merged);
    this.config.log(`📝 Writing conflict report to ${conflictPath}...`);
    await fs.writeFile(conflictPath, stableStringify(conflictReport));
    
    // Create/update latest symlink
    try {
      await fs.unlink(conflictLatestPath);
    } catch {
      // Ignore if file doesn't exist
    }
    await fs.writeFile(conflictLatestPath, stableStringify(conflictReport));
    
    // Write legacy format if requested
    if (options.legacyJsonPath) {
      const legacy = this.toLegacy(merged);
      this.config.log(`📝 Writing legacy format to ${options.legacyJsonPath}...`);
      await fs.writeFile(options.legacyJsonPath, stableStringify(legacy));
    }

    this.config.log('✅ All outputs written successfully');
  }

  /**
   * Convert merged data to legacy format
   */
  toLegacy(merged: MergedTldDatabase): Record<string, any> {
    const legacy: Record<string, any> = {};
    
    for (const [tld, record] of Object.entries(merged.tlds)) {
      // Find best WHOIS service for legacy compatibility
      const whoisService = record.services.find(s => s.protocol === 'whois');
      
      if (whoisService && typeof whoisService.selected.endpoint === 'object') {
        const endpoint = whoisService.selected.endpoint;
        const rawData = whoisService.selected.raw as any;
        
        legacy[tld] = {
          whois_server: endpoint.host,
          port: endpoint.port || 43,
          rate_limit: rawData?.rate_limit || 1000,
          timeout: rawData?.timeout || 10000,
          referrals_supported: rawData?.referrals_supported || true,
          encoding: rawData?.encoding || 'utf-8',
          last_verified: whoisService.selected.lastVerified || '',
          source: whoisService.selected.source,
          notes: whoisService.selected.meta?.comments || '',
        };
      }
    }
    
    return legacy;
  }

  // Private helper methods

  private generateRunId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${timestamp}-${random}`;
  }

  private deduplicateCandidates(candidates: TldServiceCandidate[]): TldServiceCandidate[] {
    const seen = new Set<string>();
    const unique: TldServiceCandidate[] = [];
    
    for (const candidate of candidates) {
      const key = this.getCandidateKey(candidate);
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(candidate);
      }
    }
    
    return unique;
  }

  private getCandidateKey(candidate: TldServiceCandidate): string {
    const endpointStr = this.formatEndpointString(candidate.endpoint);
    return `${candidate.source}:${endpointStr}`;
  }

  private formatEndpointString(endpoint: TldServiceCandidate['endpoint']): string {
    return typeof endpoint === 'string' 
      ? endpoint 
      : `${endpoint.host}:${endpoint.port || 43}`;
  }

  private buildService(
    tld: string, 
    protocol: 'whois' | 'rdap', 
    candidates: TldServiceCandidate[]
  ): EnrichedTldService | null {
    if (candidates.length === 0) return null;
    
    // Sort candidates by priority
    const sortedCandidates = sortCandidatesByPriority(candidates);
    const selected = selectBestCandidate(sortedCandidates);
    
    if (!selected) return null;
    
    const id = generateServiceId(tld, protocol, selected.endpoint);
    const rationale = generateSelectionRationale(selected, sortedCandidates);
    const conflictInfo = detectConflict(selected, sortedCandidates);
    
    return {
      id,
      protocol,
      selected,
      candidates: sortedCandidates,
      selectionRationale: rationale,
      conflictInfo: conflictInfo || undefined,
    };
  }

  private formatTimestamp(isoString: string): string {
    const date = new Date(isoString);
    return date.toISOString().slice(0, 19).replace(/[:.]/g, '').replace('T', '-');
  }

  private calculateProtocolCoverage(tlds: Record<string, EnrichedTldRecord>) {
    const coverage = { whois: 0, rdap: 0, http: 0 };
    
    for (const record of Object.values(tlds)) {
      for (const service of record.services) {
        coverage[service.protocol]++;
      }
    }
    
    return coverage;
  }

  private calculateOriginCounts(tlds: Record<string, EnrichedTldRecord>) {
    const counts = { iana: 0, rdap: 0, community: 0, manual: 0, heuristic: 0 };
    
    for (const record of Object.values(tlds)) {
      for (const service of record.services) {
        counts[service.selected.source as keyof typeof counts]++;
      }
    }
    
    return counts;
  }

  private calculateVerifiedCounts(tlds: Record<string, EnrichedTldRecord>) {
    const counts = { verified: 0, unknown: 0, unreachable: 0, deprecated: 0 };
    
    for (const record of Object.values(tlds)) {
      for (const service of record.services) {
        if (service.selected.verified === true) {
          counts.verified++;
        } else {
          counts.unknown++;
        }
      }
    }
    
    return counts;
  }

  private getLastSourceRefresh(): Record<string, string> {
    if (!this.loadResults) return {};
    
    const refresh: Record<string, string> = {};
    for (const result of this.loadResults) {
      refresh[result.source] = result.loadedAt;
    }
    
    return refresh;
  }

  private collectWarnings(): string[] {
    if (!this.loadResults) return [];
    
    const warnings: string[] = [];
    for (const result of this.loadResults) {
      warnings.push(...result.warnings);
    }
    
    return warnings;
  }

  private generateSourceFingerprints(): Record<string, string> {
    if (!this.loadResults) return {};
    
    const fingerprints: Record<string, string> = {};
    
    for (const result of this.loadResults) {
      // Generate a simple fingerprint based on file paths and entry count
      const data = JSON.stringify({
        source: result.source,
        filePaths: result.filePaths.sort(),
        entryCount: result.entryCount,
        loadedAt: result.loadedAt,
      });
      
      fingerprints[result.source] = crypto.createHash('md5').update(data).digest('hex').substring(0, 8);
    }
    
    return fingerprints;
  }
}