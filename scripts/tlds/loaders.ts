/**
 * TLD Data Source Loaders
 * 
 * This module provides loaders for different TLD data sources:
 * - Manual overrides (highest priority)
 * - IANA scraped data 
 * - RDAP bootstrap data
 * - Community data sources
 */

import * as fs from 'fs/promises';
import * as path from 'path';

import { RawTldEntry, SourceOrigin } from './scoring.js';

/**
 * Error thrown when a data source cannot be loaded
 */
export class SourceLoadError extends Error {
  constructor(
    message: string,
    public readonly source: SourceOrigin,
    public readonly filePath?: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'SourceLoadError';
  }
}

/**
 * Configuration for data source loading
 */
export interface LoaderConfig {
  /** Base directory for data files (default: 'data') */
  dataDir?: string;
  /** Whether to fail on missing optional sources (default: false) */
  strict?: boolean;
  /** Logger function (default: console.log) */
  log?: (message: string) => void;
}

/**
 * Result from loading a data source
 */
export interface LoadResult {
  /** Source origin type */
  source: SourceOrigin;
  /** Number of TLD entries loaded */
  entryCount: number;
  /** File paths that were loaded */
  filePaths: string[];
  /** When the data was loaded */
  loadedAt: string;
  /** Any warnings encountered during loading */
  warnings: string[];
}

/**
 * Loads manual override files
 * 
 * Expected files:
 * - data/manual-overrides.json
 * - data/whoisx-manual-overrides.json
 * 
 * @param config - Loader configuration
 * @returns Map of TLD -> raw entries
 */
export async function loadManualOverrides(config: LoaderConfig = {}): Promise<{
  data: Map<string, RawTldEntry[]>;
  result: LoadResult;
}> {
  const dataDir = config.dataDir || 'data';
  const log = config.log || (() => {});
  const now = new Date().toISOString();
  
  const filePaths = [
    path.join(dataDir, 'manual-overrides.json'),
    path.join(dataDir, 'whoisx-manual-overrides.json'),
  ];
  
  const data = new Map<string, RawTldEntry[]>();
  const loadedPaths: string[] = [];
  const warnings: string[] = [];
  let totalEntries = 0;
  
  for (const filePath of filePaths) {
    try {
      log(`📂 Loading manual overrides from ${filePath}...`);
      const content = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(content);
      
      if (!parsed || typeof parsed !== 'object') {
        warnings.push(`Invalid format in ${filePath}: expected object`);
        continue;
      }
      
      for (const [tld, rawData] of Object.entries(parsed)) {
        if (!tld || typeof rawData !== 'object') {
          warnings.push(`Invalid TLD entry in ${filePath}: ${tld}`);
          continue;
        }
        
        const entry: RawTldEntry = {
          raw: rawData,
          source: 'manual',
          observedAt: now,
          sourceRef: filePath,
        };
        
        if (!data.has(tld)) {
          data.set(tld, []);
        }
        data.get(tld)!.push(entry);
        totalEntries++;
      }
      
      loadedPaths.push(filePath);
      log(`✅ Loaded ${Object.keys(parsed).length} entries from ${filePath}`);
      
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      
      if (config.strict) {
        throw new SourceLoadError(
          `Failed to load manual overrides from ${filePath}: ${message}`,
          'manual',
          filePath,
          error
        );
      }
      
      warnings.push(`Could not load ${filePath}: ${message}`);
      log(`⚠️  Could not load ${filePath}: ${message}`);
    }
  }
  
  return {
    data,
    result: {
      source: 'manual',
      entryCount: totalEntries,
      filePaths: loadedPaths,
      loadedAt: now,
      warnings,
    },
  };
}

/**
 * Loads IANA scraped data
 * 
 * Expected file:
 * - data/iana-scraped.json
 * 
 * @param config - Loader configuration
 * @returns Map of TLD -> raw entries
 */
export async function loadIanaScrape(config: LoaderConfig = {}): Promise<{
  data: Map<string, RawTldEntry[]>;
  result: LoadResult;
}> {
  const dataDir = config.dataDir || 'data';
  const log = config.log || (() => {});
  const now = new Date().toISOString();
  
  const filePath = path.join(dataDir, 'iana-scraped.json');
  const data = new Map<string, RawTldEntry[]>();
  const warnings: string[] = [];
  
  try {
    log(`📂 Loading IANA scraped data from ${filePath}...`);
    const content = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(content);
    
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Expected object format');
    }
    
    let entryCount = 0;
    for (const [tld, rawData] of Object.entries(parsed)) {
      if (!tld || typeof rawData !== 'object') {
        warnings.push(`Invalid TLD entry: ${tld}`);
        continue;
      }
      
      const entry: RawTldEntry = {
        raw: rawData,
        source: 'iana',
        observedAt: now,
        sourceRef: filePath,
      };
      
      data.set(tld, [entry]);
      entryCount++;
    }
    
    log(`✅ Loaded ${entryCount} IANA entries`);
    
    return {
      data,
      result: {
        source: 'iana',
        entryCount,
        filePaths: [filePath],
        loadedAt: now,
        warnings,
      },
    };
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    
    if (config.strict) {
      throw new SourceLoadError(
        `Failed to load IANA data from ${filePath}: ${message}`,
        'iana',
        filePath,
        error
      );
    }
    
    warnings.push(`Could not load IANA data: ${message}`);
    log(`⚠️  Could not load IANA data from ${filePath}: ${message}`);
    
    return {
      data,
      result: {
        source: 'iana',
        entryCount: 0,
        filePaths: [],
        loadedAt: now,
        warnings,
      },
    };
  }
}

/**
 * Loads RDAP bootstrap data
 * 
 * Expected file:
 * - data/rdap-bootstrap.json
 * 
 * @param config - Loader configuration
 * @returns Map of TLD -> raw entries
 */
export async function loadRdapBootstrap(config: LoaderConfig = {}): Promise<{
  data: Map<string, RawTldEntry[]>;
  result: LoadResult;
}> {
  const dataDir = config.dataDir || 'data';
  const log = config.log || (() => {});
  const now = new Date().toISOString();
  
  const filePath = path.join(dataDir, 'rdap-bootstrap.json');
  const data = new Map<string, RawTldEntry[]>();
  const warnings: string[] = [];
  
  try {
    log(`📂 Loading RDAP bootstrap data from ${filePath}...`);
    const content = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(content);
    
    // RDAP bootstrap format is different - it's a services array
    if (!parsed?.services || !Array.isArray(parsed.services)) {
      throw new Error('Expected RDAP bootstrap format with services array');
    }
    
    let entryCount = 0;
    for (const service of parsed.services) {
      if (!service || !Array.isArray(service) || service.length < 2) {
        warnings.push('Invalid RDAP service entry');
        continue;
      }
      
      const [tldList, urlList] = service;
      if (!Array.isArray(tldList) || !Array.isArray(urlList)) {
        warnings.push('Invalid RDAP service format');
        continue;
      }
      
      for (const tld of tldList) {
        if (typeof tld !== 'string') continue;
        
        const normalizedTld = tld.toLowerCase().replace(/^\./, '');
        const entry: RawTldEntry = {
          raw: {
            tld: normalizedTld,
            rdapUrls: urlList,
            fullService: service,
          },
          source: 'rdap',
          observedAt: now,
          sourceRef: filePath,
        };
        
        if (!data.has(normalizedTld)) {
          data.set(normalizedTld, []);
        }
        data.get(normalizedTld)!.push(entry);
        entryCount++;
      }
    }
    
    log(`✅ Loaded ${entryCount} RDAP entries for ${data.size} TLDs`);
    
    return {
      data,
      result: {
        source: 'rdap',
        entryCount,
        filePaths: [filePath],
        loadedAt: now,
        warnings,
      },
    };
    
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    
    // RDAP data is often not available, so don't fail by default
    warnings.push(`Could not load RDAP bootstrap: ${message}`);
    log(`ℹ️  RDAP bootstrap not available: ${message}`);
    
    return {
      data,
      result: {
        source: 'rdap',
        entryCount: 0,
        filePaths: [],
        loadedAt: now,
        warnings,
      },
    };
  }
}

/**
 * Loads community data sources
 * 
 * Expected files:
 * - data/whoiser-servers.json
 * - data/github-tld-list.json
 * - data/whmcs-servers.json
 * - data/weppos-whois-servers.json
 * 
 * @param config - Loader configuration
 * @returns Map of TLD -> raw entries
 */
export async function loadCommunityData(config: LoaderConfig = {}): Promise<{
  data: Map<string, RawTldEntry[]>;
  result: LoadResult;
}> {
  const dataDir = config.dataDir || 'data';
  const log = config.log || (() => {});
  const now = new Date().toISOString();
  
  const filePaths = [
    path.join(dataDir, 'whoiser-servers.json'),
    path.join(dataDir, 'github-tld-list.json'),
    path.join(dataDir, 'whmcs-servers.json'),
    path.join(dataDir, 'weppos-whois-servers.json'),
  ];
  
  const data = new Map<string, RawTldEntry[]>();
  const loadedPaths: string[] = [];
  const warnings: string[] = [];
  let totalEntries = 0;
  
  for (const filePath of filePaths) {
    try {
      log(`📂 Loading community data from ${filePath}...`);
      const content = await fs.readFile(filePath, 'utf-8');
      const parsed = JSON.parse(content);
      
      if (!parsed || typeof parsed !== 'object') {
        warnings.push(`Invalid format in ${filePath}: expected object`);
        continue;
      }
      
      let fileEntries = 0;
      for (const [tld, rawData] of Object.entries(parsed)) {
        if (!tld || typeof rawData !== 'object') {
          warnings.push(`Invalid TLD entry in ${filePath}: ${tld}`);
          continue;
        }
        
        const entry: RawTldEntry = {
          raw: rawData,
          source: 'community',
          observedAt: now,
          sourceRef: filePath,
        };
        
        if (!data.has(tld)) {
          data.set(tld, []);
        }
        data.get(tld)!.push(entry);
        totalEntries++;
        fileEntries++;
      }
      
      loadedPaths.push(filePath);
      log(`✅ Loaded ${fileEntries} entries from ${path.basename(filePath)}`);
      
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      warnings.push(`Could not load ${filePath}: ${message}`);
      log(`⚠️  Could not load ${filePath}: ${message}`);
    }
  }
  
  if (totalEntries === 0 && config.strict) {
    throw new SourceLoadError(
      'No community data sources could be loaded',
      'community'
    );
  }
  
  log(`📊 Total community entries: ${totalEntries} from ${loadedPaths.length} files`);
  
  return {
    data,
    result: {
      source: 'community',
      entryCount: totalEntries,
      filePaths: loadedPaths,
      loadedAt: now,
      warnings,
    },
  };
}

/**
 * Loads all TLD data sources
 * 
 * @param config - Loader configuration
 * @returns Combined data from all sources with load results
 */
export async function loadAllSources(config: LoaderConfig = {}): Promise<{
  data: Map<string, RawTldEntry[]>;
  results: LoadResult[];
}> {
  const log = config.log || (() => {});
  
  log('🚀 Loading all TLD data sources...');
  
  // Load all sources in parallel
  const [manualResult, ianaResult, rdapResult, communityResult] = await Promise.all([
    loadManualOverrides(config),
    loadIanaScrape(config),
    loadRdapBootstrap(config),
    loadCommunityData(config),
  ]);
  
  // Combine all data
  const combinedData = new Map<string, RawTldEntry[]>();
  const results = [
    manualResult.result,
    ianaResult.result,
    rdapResult.result,
    communityResult.result,
  ];
  
  // Merge data from all sources
  for (const { data } of [manualResult, ianaResult, rdapResult, communityResult]) {
    for (const [tld, entries] of data) {
      if (!combinedData.has(tld)) {
        combinedData.set(tld, []);
      }
      combinedData.get(tld)!.push(...entries);
    }
  }
  
  const totalTlds = combinedData.size;
  const totalEntries = Array.from(combinedData.values()).reduce(
    (sum, entries) => sum + entries.length,
    0
  );
  
  log(`📊 Combined ${totalEntries} entries for ${totalTlds} TLDs from ${results.length} sources`);
  
  // Log summary
  for (const result of results) {
    if (result.entryCount > 0) {
      log(`  ✓ ${result.source}: ${result.entryCount} entries from ${result.filePaths.length} files`);
    } else {
      log(`  ⚠ ${result.source}: no data loaded`);
    }
    
    if (result.warnings.length > 0) {
      log(`    Warnings: ${result.warnings.length}`);
    }
  }
  
  return {
    data: combinedData,
    results,
  };
}