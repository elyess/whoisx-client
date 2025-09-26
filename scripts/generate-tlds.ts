#!/usr/bin/env tsx
/**
 * TLD Data Generation Pipeline
 * 
 * Orchestrates the complete pipeline for generating TLD server configuration data
 * from multiple authoritative sources with optional verification and caching.
 */

import { existsSync } from 'fs';
import { mkdir } from 'fs/promises';
import { performance } from 'perf_hooks';
import { parseArgs } from 'util';

// Import pipeline modules
import { generateTldDataFile, computeGenerationStats, type GenerationStats, type SourceRefreshInfo } from '../src/tlds/generator/codegen.js';
import { clearCache, getCacheStats } from '../src/tlds/generator/fetch.js';
import { mergeNormalizedTlds, getMergeStats, validateMergedTld } from '../src/tlds/generator/merge.js';
import { normalizeIanaTlds, createCommunityWhoisServices, type NormalizedTld } from '../src/tlds/generator/normalize.js';
import { fetchCommunityWhoisServers } from '../src/tlds/generator/sources/community.js';
import { fetchIanaTldList, fetchRdapBootstrap } from '../src/tlds/generator/sources/iana.js';
import { verifyTldServices, batchVerifyByTld, getVerificationSummary, type VerificationStats } from '../src/tlds/generator/verify.js';

/**
 * CLI options interface
 */
interface CliOptions {
  output?: string;
  verify?: boolean;
  'verify-rdap'?: boolean;
  'verify-whois'?: boolean;
  'no-cache'?: boolean;
  'clear-cache'?: boolean;
  quiet?: boolean;
  verbose?: boolean;
  'dry-run'?: boolean;
  'max-tlds'?: number;
  'batch-size'?: number;
  'timeout'?: number;
  'concurrency'?: number;
  'debug'?: boolean;
  'include-debug-info'?: boolean;
  help?: boolean;
}

/**
 * Default CLI options
 */
const DEFAULT_OPTIONS: Required<CliOptions> = {
  output: 'src/data/tld-servers.ts',
  verify: false,
  'verify-rdap': true,
  'verify-whois': true,
  'no-cache': false,
  'clear-cache': false,
  quiet: false,
  verbose: false,
  'dry-run': false,
  'max-tlds': 0, // 0 means no limit
  'batch-size': 50,
  timeout: 5000,
  concurrency: 10,
  debug: false,
  'include-debug-info': false,
  help: false,
};

/**
 * Pipeline statistics
 */
interface PipelineStats {
  startTime: number;
  totalTime?: number;
  phases: {
    [phase: string]: {
      startTime: number;
      endTime?: number;
      duration?: number;
    };
  };
  counts: {
    ianaTlds: number;
    rdapServices: number;
    communityServices: number;
    totalServices: number;
    mergedTlds: number;
    validationErrors: number;
  };
  verificationStats?: VerificationStats;
  warnings: string[];
  sourceRefreshTimes: SourceRefreshInfo;
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const options = parseCliArgs();
  
  if (options.help) {
    showHelp();
    process.exit(0);
  }
  
  const stats: PipelineStats = {
    startTime: performance.now(),
    phases: {},
    counts: {
      ianaTlds: 0,
      rdapServices: 0,
      communityServices: 0,
      totalServices: 0,
      mergedTlds: 0,
      validationErrors: 0,
    },
    warnings: [],
    sourceRefreshTimes: {},
  };
  
  try {
    await runPipeline(options, stats);
    
    stats.totalTime = performance.now() - stats.startTime;
    
    if (!options.quiet) {
      showPipelineSummary(stats, options);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Pipeline failed:');
    console.error(error instanceof Error ? error.message : String(error));
    
    if (options.verbose || options.debug) {
      console.error('\nStack trace:');
      console.error(error);
    }
    
    process.exit(1);
  }
}

/**
 * Parse command line arguments
 */
function parseCliArgs(): Required<CliOptions> {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      output: { type: 'string', short: 'o' },
      verify: { type: 'boolean', short: 'v' },
      'verify-rdap': { type: 'boolean' },
      'verify-whois': { type: 'boolean' },
      'no-cache': { type: 'boolean' },
      'clear-cache': { type: 'boolean' },
      quiet: { type: 'boolean', short: 'q' },
      verbose: { type: 'boolean' },
      'dry-run': { type: 'boolean', short: 'n' },
      'max-tlds': { type: 'string' },
      'batch-size': { type: 'string' },
      timeout: { type: 'string' },
      concurrency: { type: 'string' },
      debug: { type: 'boolean' },
      'include-debug-info': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: false,
  });
  
  const options = { ...DEFAULT_OPTIONS, ...values } as any;
  
  // Parse numeric options
  if (values['max-tlds']) {
    options['max-tlds'] = parseInt(values['max-tlds'], 10);
    if (isNaN(options['max-tlds']) || options['max-tlds'] < 0) {
      throw new Error('--max-tlds must be a non-negative integer');
    }
  }
  
  if (values['batch-size']) {
    options['batch-size'] = parseInt(values['batch-size'], 10);
    if (isNaN(options['batch-size']) || options['batch-size'] < 1) {
      throw new Error('--batch-size must be a positive integer');
    }
  }
  
  if (values.timeout) {
    options.timeout = parseInt(values.timeout, 10);
    if (isNaN(options.timeout) || options.timeout < 1000) {
      throw new Error('--timeout must be at least 1000ms');
    }
  }
  
  if (values.concurrency) {
    options.concurrency = parseInt(values.concurrency, 10);
    if (isNaN(options.concurrency) || options.concurrency < 1) {
      throw new Error('--concurrency must be a positive integer');
    }
  }
  
  return options;
}

/**
 * Run the complete data generation pipeline
 */
async function runPipeline(options: Required<CliOptions>, stats: PipelineStats): Promise<void> {
  log(options, '\n🚀 Starting TLD data generation pipeline...\n');
  
  // Handle cache clearing
  if (options['clear-cache']) {
    await runPhase('clear-cache', options, stats, async () => {
      await clearCache();
      log(options, '🗑️  Cleared fetch cache');
    });
  }
  
  // Phase 1: Fetch source data
  const sourceData = await runPhase('fetch', options, stats, async () => {
    log(options, '📥 Fetching source data...');
    
    const fetchOptions = options['no-cache'] ? { useCache: false } : {};
    const [ianaTlds, ianaRdap, communityWhois] = await Promise.all([
      fetchIanaTldList(fetchOptions),
      fetchRdapBootstrap(fetchOptions),
      fetchCommunityWhoisServers(fetchOptions),
    ]);
    
    // Record source refresh times
    const now = new Date().toISOString();
    stats.sourceRefreshTimes = {
      'iana-tlds': now, // ianaTlds is now just an array
      'iana-rdap': now, // ianaRdap is now just data
      'community-whois': now, // Approximate since it's aggregated
    };
    
    log(options, `  ✅ IANA TLDs: ${ianaTlds.length} entries`);
    log(options, `  ✅ IANA RDAP: ${ianaRdap.services.length} services`);
    log(options, `  ✅ Community WHOIS: ${communityWhois.length} sources`);
    
    return { ianaTlds, ianaRdap, communityWhois };
  });
  
  // Phase 2: Normalize data
  const normalizedData = await runPhase('normalize', options, stats, async () => {
    log(options, '🔄 Normalizing source data...');
    
    const normalizedTlds = new Map<string, NormalizedTld>();
    
    // Normalize IANA TLD list (creates base TLD entries)
    const ianaData = {
      tlds: sourceData.ianaTlds.map(t => t.tld),
      fetchedAt: new Date().toISOString()
    };
    const ianaNormalized = normalizeIanaTlds(ianaData);
    for (const [tld, normalized] of ianaNormalized) {
      normalizedTlds.set(tld, normalized);
    }
    stats.counts.ianaTlds = ianaNormalized.size;
    
    // Add RDAP services (these are already normalized as part of IANA normalization)
    // RDAP services are now included in the IANA normalization step
    stats.counts.rdapServices = 0; // Count RDAP services from the normalized data
    for (const normalized of normalizedTlds.values()) {
      stats.counts.rdapServices += normalized.services.filter(s => s.protocol === 'rdap').length;
    }
    
    // Add community WHOIS services
    for (const [tldName, tldData] of normalizedTlds) {
      const communityServices = createCommunityWhoisServices(sourceData.communityWhois, tldName);
      if (communityServices.length > 0) {
        tldData.services.push(...communityServices);
        stats.counts.communityServices += communityServices.length;
      }
    }
    
    log(options, `  ✅ Normalized ${normalizedTlds.size} TLD entries`);
    log(options, `  ✅ Total services: RDAP(${stats.counts.rdapServices}) + WHOIS(${stats.counts.communityServices})`);
    
    return normalizedTlds;
  });
  
  // Apply TLD limit if specified (for testing/development)
  if (options['max-tlds'] > 0 && normalizedData.size > options['max-tlds']) {
    const limitedData = new Map<string, NormalizedTld>();
    let count = 0;
    for (const [tld, data] of normalizedData) {
      if (count >= options['max-tlds']) break;
      limitedData.set(tld, data);
      count++;
    }
    normalizedData.clear();
    for (const [tld, data] of limitedData) {
      normalizedData.set(tld, data);
    }
    log(options, `  ⚠️  Limited to ${options['max-tlds']} TLDs for testing`);
  }
  
  // Phase 3: Merge and resolve conflicts
  const mergedData = await runPhase('merge', options, stats, async () => {
    log(options, '🔀 Merging services and resolving conflicts...');
    
    const merged = mergeNormalizedTlds(normalizedData, {
      allowMultiplePerProtocol: true,
      maxServicesPerTld: 10,
      includeDebugNotes: options['include-debug-info'],
    });
    
    // Validate merged data
    let validationErrors = 0;
    for (const [tld, tldServer] of merged) {
      const validation = validateMergedTld(tldServer);
      if (!validation.isValid) {
        validationErrors += validation.errors.length;
        stats.warnings.push(`${tld}: ${validation.errors.join(', ')}`);
      }
    }
    
    const mergeStats = getMergeStats(merged);
    stats.counts.mergedTlds = merged.size;
    stats.counts.totalServices = mergeStats.totalServices;
    stats.counts.validationErrors = validationErrors;
    
    log(options, `  ✅ Merged ${merged.size} TLD servers`);
    log(options, `  ✅ Total services: ${mergeStats.totalServices}`);
    log(options, `  ✅ Protocols: ${Object.keys(mergeStats.servicesByProtocol).join(', ')}`);
    
    if (validationErrors > 0) {
      log(options, `  ⚠️  Validation errors: ${validationErrors}`);
    }
    
    return merged;
  });
  
  // Phase 4: Optional verification
  if (options.verify) {
    stats.verificationStats = await runPhase('verify', options, stats, async () => {
      log(options, '🔍 Verifying service connectivity...');
      
      const verificationOptions = {
        verifyRdap: options['verify-rdap'],
        verifyWhois: options['verify-whois'],
        maxConcurrency: options.concurrency,
        timeoutMs: options.timeout,
        maxRetries: 2,
        enrichMetadata: true,
        includeVerificationNotes: options['include-debug-info'],
      };
      
      const { verified, stats: verifyStats } = await batchVerifyByTld(
        mergedData,
        options['batch-size'],
        verificationOptions
      );
      
      // Replace merged data with verified data
      mergedData.clear();
      for (const [tld, tldServer] of verified) {
        mergedData.set(tld, tldServer);
      }
      
      log(options, getVerificationSummary(verifyStats));
      
      return verifyStats;
    });
  }
  
  // Phase 5: Generate code
  if (!options['dry-run']) {
    await runPhase('generate', options, stats, async () => {
      log(options, '📝 Generating TypeScript data file...');
      
      const generationStats = computeGenerationStats(
        mergedData,
        stats.sourceRefreshTimes,
        stats.warnings,
        stats.verificationStats
      );
      
      const codegenOptions = {
        outputPath: options.output,
        formatOutput: true,
        includeDebugInfo: options['include-debug-info'],
        validateOutput: true,
        ...(options.verify && { customHeader: 'Includes connectivity verification data' }),
      };
      
      await generateTldDataFile(mergedData, generationStats, codegenOptions);
      
      log(options, `  ✅ Generated: ${options.output}`);
    });
  } else {
    log(options, '🏁 Dry run complete - no files generated');
  }
  
  // Show cache stats if verbose
  if (options.verbose && !options['no-cache']) {
    const cacheStats = await getCacheStats();
    log(options, `\n📊 Cache statistics:`);
    log(options, `  - Cached files: ${cacheStats.totalFiles}`);
    log(options, `  - Total cache size: ${Math.round(cacheStats.totalSize / 1024)}KB`);
    if (cacheStats.oldestEntry) {
      log(options, `  - Oldest entry: ${cacheStats.oldestEntry}`);
    }
    if (cacheStats.newestEntry) {
      log(options, `  - Newest entry: ${cacheStats.newestEntry}`);
    }
  }
}

/**
 * Run a pipeline phase with timing and error handling
 */
async function runPhase<T>(
  name: string,
  options: Required<CliOptions>,
  stats: PipelineStats,
  fn: () => Promise<T>
): Promise<T> {
  stats.phases[name] = { startTime: performance.now() };
  
  try {
    const result = await fn();
    
    stats.phases[name].endTime = performance.now();
    stats.phases[name].duration = stats.phases[name].endTime - stats.phases[name].startTime;
    
    if (options.verbose) {
      log(options, `⏱️  Phase '${name}' completed in ${(stats.phases[name].duration / 1000).toFixed(2)}s`);
    }
    
    return result;
    
  } catch (error) {
    stats.phases[name].endTime = performance.now();
    stats.phases[name].duration = stats.phases[name].endTime - stats.phases[name].startTime;
    
    throw new Error(`Phase '${name}' failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Log message if not in quiet mode
 */
function log(options: Required<CliOptions>, message: string): void {
  if (!options.quiet) {
    console.log(message);
  }
}

/**
 * Show pipeline summary
 */
function showPipelineSummary(stats: PipelineStats, options: Required<CliOptions>): void {
  console.log('\n🎉 Pipeline completed successfully!\n');
  
  console.log('📊 Summary:');
  console.log(`  - Total time: ${(stats.totalTime! / 1000).toFixed(2)}s`);
  console.log(`  - TLDs processed: ${stats.counts.mergedTlds.toLocaleString()}`);
  console.log(`  - Services processed: ${stats.counts.totalServices.toLocaleString()}`);
  
  if (stats.verificationStats) {
    const verifyRate = stats.verificationStats.totalServices > 0 
      ? ((stats.verificationStats.verified / stats.verificationStats.totalServices) * 100).toFixed(1)
      : '0.0';
    console.log(`  - Services verified: ${stats.verificationStats.verified}/${stats.verificationStats.totalServices} (${verifyRate}%)`);
  }
  
  if (stats.warnings.length > 0) {
    console.log(`  - Warnings: ${stats.warnings.length}`);
    if (options.verbose) {
      stats.warnings.slice(0, 5).forEach(warning => console.log(`    ⚠️  ${warning}`));
      if (stats.warnings.length > 5) {
        console.log(`    ... and ${stats.warnings.length - 5} more`);
      }
    }
  }
  
  if (options.verbose) {
    console.log('\n⏱️  Phase timings:');
    for (const [phase, timing] of Object.entries(stats.phases)) {
      if (timing.duration) {
        console.log(`  - ${phase}: ${(timing.duration / 1000).toFixed(2)}s`);
      }
    }
  }
}

/**
 * Show help information
 */
function showHelp(): void {
  console.log(`
TLD Data Generation Pipeline

USAGE:
  tsx scripts/generate-tlds.ts [OPTIONS]
  npm run generate:tlds [-- OPTIONS]

OPTIONS:
  -o, --output <path>         Output file path (default: src/data/tld-servers.ts)
  -v, --verify                Enable service verification (slower)
      --verify-rdap           Verify RDAP endpoints (default: true when --verify)
      --verify-whois          Verify WHOIS servers (default: true when --verify)
      --no-cache              Disable HTTP caching
      --clear-cache           Clear cache before running
  -q, --quiet                 Suppress output
      --verbose               Show detailed progress
  -n, --dry-run               Run pipeline without generating output file
      --max-tlds <number>     Limit TLDs processed (for testing)
      --batch-size <number>   Verification batch size (default: 50)
      --timeout <ms>          Verification timeout (default: 5000)
      --concurrency <number>  Max concurrent verifications (default: 10)
      --debug                 Show debug information
      --include-debug-info    Include debug info in generated code
  -h, --help                  Show this help

EXAMPLES:
  # Generate basic TLD data
  tsx scripts/generate-tlds.ts

  # Generate with verification
  tsx scripts/generate-tlds.ts --verify

  # Generate limited set for testing
  tsx scripts/generate-tlds.ts --max-tlds 100 --dry-run

  # Clear cache and regenerate
  tsx scripts/generate-tlds.ts --clear-cache --verify --verbose

For more information, see docs/tlds/generator.md
`);
}

/**
 * Ensure output directory exists
 */
async function ensureOutputDir(outputPath: string): Promise<void> {
  const dir = outputPath.substring(0, outputPath.lastIndexOf('/'));
  if (dir && !existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
}

// Run the CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}