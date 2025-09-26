#!/usr/bin/env tsx
/**
 * Community WHOIS Server Data Fetcher
 * 
 * Fetches, validates, and aggregates WHOIS server information from community-maintained sources.
 * Replaces and enhances functionality from scripts/build/parse-community.ts with modern schema
 * support, validation, and caching.
 */

import { promises as fs } from 'fs';
import { join } from 'path';
import { parseArgs } from 'util';

import { SCHEMA_VERSION } from '../../src/tlds/schema.js';

import { 
  getAllCommunitySources, 
  getCommunitySourceIds,
  type CommunityAggregatedOutput,
  type ProcessingStats,
  type TldService,
  type ParsedCommunityEntry,
  type ParseContext
} from './sources/community/index.js';
import { createWarningsCollector, printWarningsSummary } from './utils/warnings.js';

// Constants
const DEFAULT_OUTPUT_PATH = join(process.cwd(), 'scripts/.cache/community/aggregate.json');

/**
 * CLI options
 */
interface CliOptions {
  offline: boolean;
  force: boolean;
  print: boolean;
  out?: string;
  help: boolean;
}

/**
 * Service deduplication key
 */
function getServiceKey(service: TldService): string {
  return `${service.protocol}:${service.host}:${service.port}`;
}

/**
 * Aggregate and deduplicate community entries
 */
function aggregateEntries(allEntries: ParsedCommunityEntry[]): {
  aggregated: Record<string, { services: TldService[] }>;
  stats: ProcessingStats;
} {
  const tldMap = new Map<string, Map<string, TldService>>();
  let totalServices = 0;
  let duplicatesSkipped = 0;

  for (const entry of allEntries) {
    if (!tldMap.has(entry.tld)) {
      tldMap.set(entry.tld, new Map());
    }
    
    const serviceMap = tldMap.get(entry.tld)!;
    
    for (const service of entry.services) {
      const serviceKey = getServiceKey(service);
      
      if (serviceMap.has(serviceKey)) {
        // Duplicate service - keep the first one and log
        duplicatesSkipped++;
        console.warn(`Duplicate service for ${entry.tld}: ${serviceKey}`);
      } else {
        serviceMap.set(serviceKey, service);
        totalServices++;
      }
    }
  }

  // Convert to output format
  const aggregated: Record<string, { services: TldService[] }> = {};
  for (const [tld, serviceMap] of tldMap) {
    aggregated[tld] = {
      services: Array.from(serviceMap.values()),
    };
  }

  return {
    aggregated,
    stats: {
      totalSources: getAllCommunitySources().length,
      totalTlds: tldMap.size,
      totalServices,
      invalidSkipped: 0, // This is tracked in warnings
      duplicatesSkipped,
      warningsTotal: 0, // Will be filled in by caller
    },
  };
}

/**
 * Fetch and parse all community sources
 */
async function fetchAllCommunitySources(options: {
  offline?: boolean;
  forceRefresh?: boolean;
}): Promise<ParsedCommunityEntry[]> {
  const sources = getAllCommunitySources();
  const allEntries: ParsedCommunityEntry[] = [];
  const warningsCollector = createWarningsCollector();

  console.log(`📥 Fetching ${sources.length} community source${sources.length === 1 ? '' : 's'}...`);

  for (const source of sources) {
    try {
      console.log(`Fetching ${source.label}...`);
      
      // Fetch raw data
      const rawPayload = await source.fetch({
        offline: options.offline,
        forceRefresh: options.forceRefresh,
      });

      // Create parse context
      const context: ParseContext = {
        sourceId: source.id,
        sourceUrl: source.dataUrl,
        fetchedAt: new Date().toISOString(),
        warningsCollector,
      };

      // Parse data
      const entries = await source.parse(rawPayload, context);
      allEntries.push(...entries);
      
      console.log(`✅ ${source.id}: ${entries.length} TLDs processed`);
      
    } catch (error) {
      console.error(`❌ Failed to process ${source.id}:`, (error as Error).message);
      
      if (options.offline && (error as Error).message.includes('Cache not found')) {
        console.error(`💡 Run without --offline flag first to populate cache for ${source.id}`);
      }
    }
  }

  // Print warnings summary
  const warningsSummary = warningsCollector.getSummary();
  if (warningsSummary.total > 0) {
    console.log('');
    printWarningsSummary(warningsSummary);
  }

  return allEntries;
}

/**
 * Create aggregated output
 */
function createAggregatedOutput(
  aggregated: Record<string, { services: TldService[] }>,
  stats: ProcessingStats,
  warningCounts: Record<string, number>
): CommunityAggregatedOutput {
  const sources = getAllCommunitySources().map(source => ({
    origin: 'community' as const,
    sourceUrl: source.dataUrl,
    retrievedAt: new Date().toISOString(),
  }));

  return {
    tlds: aggregated,
    meta: {
      schemaVersion: SCHEMA_VERSION,
      generatedAt: new Date().toISOString(),
      sources,
      totalTlds: stats.totalTlds,
      totalServices: stats.totalServices,
      warningCounts: warningCounts as any,
    },
  };
}

/**
 * Log processing summary in CI-friendly format
 */
function logProcessingSummary(stats: ProcessingStats, warningCounts: Record<string, number>): void {
  const warningsTotal = Object.values(warningCounts).reduce((sum, count) => sum + count, 0);
  
  console.log(
    `COMMUNITY_WHOIS_DATA ` +
    `sources=${stats.totalSources} ` +
    `tlds=${stats.totalTlds} ` +
    `services=${stats.totalServices} ` +
    `duplicatesSkipped=${stats.duplicatesSkipped} ` +
    `warnings=${warningsTotal} ` +
    `generatedAt=${new Date().toISOString()}`
  );
}

/**
 * Parse CLI arguments
 */
function parseCliArgs(): CliOptions {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      offline: { type: 'boolean' },
      force: { type: 'boolean' },
      print: { type: 'boolean' },
      out: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
    allowPositionals: false,
  });

  return {
    offline: values.offline || false,
    force: values.force || false,
    print: values.print || false,
    out: values.out,
    help: values.help || false,
  };
}

/**
 * Show help information
 */
function showHelp(): void {
  console.log(`
Community WHOIS Server Data Fetcher

USAGE:
  tsx scripts/tlds/fetchCommunity.ts [OPTIONS]

OPTIONS:
  --offline          Use only cached files, no network requests
  --force            Ignore ETags/Last-Modified, force re-download
  --print            Print aggregated output to stdout
  --out <path>       Write aggregated JSON to specified path
  -h, --help         Show this help

EXAMPLES:
  # Fetch fresh data from all community sources
  tsx scripts/tlds/fetchCommunity.ts

  # Use offline mode (cache only)
  tsx scripts/tlds/fetchCommunity.ts --offline

  # Force refresh ignoring conditional requests
  tsx scripts/tlds/fetchCommunity.ts --force

  # Print output for inspection
  tsx scripts/tlds/fetchCommunity.ts --print

  # Save to custom path
  tsx scripts/tlds/fetchCommunity.ts --out community-whois.json

SOURCES: ${getCommunitySourceIds().join(', ')}

DEFAULT OUTPUT: ${DEFAULT_OUTPUT_PATH}
`);
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const options = parseCliArgs();

  if (options.help) {
    showHelp();
    return;
  }

  try {
    // Fetch and parse all sources
    const allEntries = await fetchAllCommunitySources({
      offline: options.offline,
      forceRefresh: options.force,
    });

    if (allEntries.length === 0) {
      console.warn('⚠️  No community entries processed');
      if (options.offline) {
        console.error('💡 Try running without --offline to fetch fresh data first');
        process.exit(2);
      }
    }

    // Aggregate and deduplicate
    const { aggregated, stats } = aggregateEntries(allEntries);
    
    // Get warning counts (simplified for now)
    const warningCounts = { 'total': 0 }; // TODO: Get from warnings collector
    
    // Create final output
    const output = createAggregatedOutput(aggregated, stats, warningCounts);

    // Handle output
    if (options.print) {
      console.log(JSON.stringify(output, null, 2));
    } else {
      const outputPath = options.out || DEFAULT_OUTPUT_PATH;
      
      // Ensure output directory exists
      await fs.mkdir(join(outputPath, '..'), { recursive: true });
      await fs.writeFile(outputPath, JSON.stringify(output, null, 2));
      console.log(`💾 Aggregated output written to ${outputPath}`);
    }

    // Log summary
    logProcessingSummary(stats, warningCounts);
    console.log(`🎉 Community processing complete. Processed ${stats.totalTlds} TLDs with ${stats.totalServices} services.`);

  } catch (error) {
    console.error('❌ Failed to process community sources:');
    console.error(error instanceof Error ? error.message : String(error));
    
    if (error instanceof Error && error.message.includes('Cache not found') && options.offline) {
      console.error('💡 Run without --offline flag first to populate caches');
      process.exit(2);
    }
    
    process.exit(1);
  }
}

// Run if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
  });
}