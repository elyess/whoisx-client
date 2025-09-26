#!/usr/bin/env npx tsx
/**
 * TLD Index Generation Script
 * 
 * Builds the typed TLD_INDEX module by running the existing data pipeline
 * and then transforming the output to the new format with const assertions.
 */

import { performance } from 'perf_hooks';
import { parseArgs } from 'util';

// Import pipeline modules
import { mergeNormalizedTlds } from '../src/tlds/generator/merge.js';
import { normalizeIanaTlds, createCommunityWhoisServices, type NormalizedTld } from '../src/tlds/generator/normalize.js';
import { fetchCommunityWhoisServers } from '../src/tlds/generator/sources/community.js';
import { fetchIanaTldList, fetchRdapBootstrap } from '../src/tlds/generator/sources/iana.js';
import { generateTldIndexFile, type TldIndexCodegenOptions } from '../src/tlds/generator/tld-index-codegen.js';
import { verifyTldServices, batchVerifyByTld, type VerificationStats } from '../src/tlds/generator/verify.js';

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
  'timeout'?: number;
  'concurrency'?: number;
  'include-debug-info'?: boolean;
  help?: boolean;
}

/**
 * Default CLI options
 */
const DEFAULT_OPTIONS: Required<CliOptions> = {
  output: 'src/tlds/index.ts',
  verify: false,
  'verify-rdap': true,
  'verify-whois': true,
  'no-cache': false,
  'clear-cache': false,
  quiet: false,
  verbose: false,
  'dry-run': false,
  'max-tlds': 0, // 0 means no limit
  timeout: 5000,
  concurrency: 10,
  'include-debug-info': false,
  help: false,
};

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const options = parseCliArgs();
  
  if (options.help) {
    showHelp();
    process.exit(0);
  }
  
  const startTime = performance.now();
  
  try {
    await buildTldIndex(options);
    
    const totalTime = performance.now() - startTime;
    
    if (!options.quiet) {
      console.log(`\\n🎉 TLD index generation completed in ${(totalTime / 1000).toFixed(2)}s`);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('\\n❌ TLD index generation failed:');
    console.error(error instanceof Error ? error.message : String(error));
    
    if (options.verbose) {
      console.error('\\nStack trace:');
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
      timeout: { type: 'string' },
      concurrency: { type: 'string' },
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
 * Build the TLD index using the data pipeline
 */
async function buildTldIndex(options: Required<CliOptions>): Promise<void> {
  log(options, '\\n🚀 Building typed TLD index...\\n');
  
  // Phase 1: Fetch source data
  log(options, '📥 Fetching source data...');
  const fetchOptions = options['no-cache'] ? { useCache: false } : {};
  
  const [ianaTlds, ianaRdap, communityWhois] = await Promise.all([
    fetchIanaTldList(fetchOptions),
    fetchRdapBootstrap(fetchOptions),
    fetchCommunityWhoisServers(fetchOptions),
  ]);
  
  log(options, `  ✅ IANA TLDs: ${ianaTlds.length} entries`);
  log(options, `  ✅ IANA RDAP: ${ianaRdap.services.length} services`);
  log(options, `  ✅ Community WHOIS: ${communityWhois.length} sources`);
  
  // Phase 2: Normalize data
  log(options, '🔄 Normalizing source data...');
  const normalizedTlds = new Map<string, NormalizedTld>();
  
  // Normalize IANA TLD list (creates base TLD entries)
  const ianaData = {
    tlds: ianaTlds.map(t => t.tld),
    fetchedAt: new Date().toISOString()
  };
  const ianaNormalized = normalizeIanaTlds(ianaData);
  for (const [tld, normalized] of ianaNormalized) {
    normalizedTlds.set(tld, normalized);
  }
  
  // Add community WHOIS services
  for (const [tldName, tldData] of normalizedTlds) {
    const communityServices = createCommunityWhoisServices(communityWhois, tldName);
    if (communityServices.length > 0) {
      tldData.services.push(...communityServices);
    }
  }
  
  log(options, `  ✅ Normalized ${normalizedTlds.size} TLD entries`);
  
  // Apply TLD limit if specified (for testing/development)
  if (options['max-tlds'] > 0 && normalizedTlds.size > options['max-tlds']) {
    const limitedData = new Map<string, NormalizedTld>();
    let count = 0;
    for (const [tld, data] of normalizedTlds) {
      if (count >= options['max-tlds']) break;
      limitedData.set(tld, data);
      count++;
    }
    normalizedTlds.clear();
    for (const [tld, data] of limitedData) {
      normalizedTlds.set(tld, data);
    }
    log(options, `  ⚠️  Limited to ${options['max-tlds']} TLDs for testing`);
  }
  
  // Phase 3: Merge and resolve conflicts
  log(options, '🔀 Merging services and resolving conflicts...');
  const mergedData = mergeNormalizedTlds(normalizedTlds, {
    allowMultiplePerProtocol: true,
    maxServicesPerTld: 10,
    includeDebugNotes: options['include-debug-info'],
  });
  
  log(options, `  ✅ Merged ${mergedData.size} TLD servers`);
  
  // Phase 4: Optional verification
  let verificationStats: VerificationStats | undefined;
  if (options.verify) {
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
    
    const { verified, stats } = await batchVerifyByTld(
      mergedData,
      50, // batch size
      verificationOptions
    );
    
    // Replace merged data with verified data
    mergedData.clear();
    for (const [tld, tldServer] of verified) {
      mergedData.set(tld, tldServer);
    }
    
    verificationStats = stats;
    
    const verifiedCount = stats.verified;
    const totalCount = stats.totalServices;
    const coverage = totalCount > 0 ? ((verifiedCount / totalCount) * 100).toFixed(1) : '0.0';
    
    log(options, `  ✅ Verified ${verifiedCount}/${totalCount} services (${coverage}%)`);
  }
  
  // Phase 5: Generate TLD index code
  if (!options['dry-run']) {
    log(options, '📝 Generating typed TLD index file...');
    
    const codegenOptions: TldIndexCodegenOptions = {
      outputPath: options.output,
      formatOutput: true,
      includeDebugInfo: options['include-debug-info'],
      validateOutput: true,
      customHeader: options.verify ? 'Includes connectivity verification data' : undefined,
    };
    
    await generateTldIndexFile(mergedData, verificationStats, codegenOptions);
    
    log(options, `  ✅ Generated: ${options.output}`);
  } else {
    log(options, '🏁 Dry run complete - no files generated');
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
 * Show help information
 */
function showHelp(): void {
  console.log(`
TLD Index Generation Script

USAGE:
  npx tsx scripts/build-tld-index.ts [OPTIONS]
  npm run build:tlds [-- OPTIONS]

OPTIONS:
  -o, --output <path>         Output file path (default: src/tlds/index.ts)
  -v, --verify                Enable service verification (slower)
      --verify-rdap           Verify RDAP endpoints (default: true when --verify)
      --verify-whois          Verify WHOIS servers (default: true when --verify)
      --no-cache              Disable HTTP caching
      --clear-cache           Clear cache before running
  -q, --quiet                 Suppress output
      --verbose               Show detailed progress and errors
  -n, --dry-run               Run pipeline without generating output file
      --max-tlds <number>     Limit TLDs processed (for testing)
      --timeout <ms>          Verification timeout (default: 5000)
      --concurrency <number>  Max concurrent verifications (default: 10)
      --include-debug-info    Include debug info in generated code
  -h, --help                  Show this help

EXAMPLES:
  # Generate basic TLD index
  npx tsx scripts/build-tld-index.ts

  # Generate with verification
  npx tsx scripts/build-tld-index.ts --verify

  # Generate limited set for testing
  npx tsx scripts/build-tld-index.ts --max-tlds 100 --dry-run

  # Generate to custom location
  npx tsx scripts/build-tld-index.ts -o src/data/tld-index.ts

For more information, see docs/tlds-refactor.md
`);
}

// Run the CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}