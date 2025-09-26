#!/usr/bin/env tsx
/**
 * IANA TLD Alpha List Fetcher
 * 
 * Fetches the official IANA TLD list from https://data.iana.org/TLD/tlds-alpha-by-domain.txt
 * with enhanced caching, offline support, and CI-friendly logging.
 */

import { promises as fs } from 'fs';
import { join } from 'path';
import { parseArgs } from 'util';

import { fetchWithCacheEnvelope, type CacheEnvelope } from '../../src/tlds/generator/fetch.js';

// Constants
const IANA_TLD_LIST_URL = 'https://data.iana.org/TLD/tlds-alpha-by-domain.txt';
const CACHE_PATH = join(process.cwd(), 'scripts/.cache/iana.json');

/**
 * TLD entry in shared schema format
 */
export interface TldEntry {
  tld: string;
  source: 'iana';
  rdapBaseUrls?: string[];
}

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
 * Parse IANA TLD list text into array of TLDs
 */
export function parseIanaTldList(text: string): string[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))  // Remove comments and empty lines
    .map(tld => tld.toLowerCase())  // Normalize to lowercase
    .filter(tld => tld.length >= 2 && tld.length <= 63)  // Basic TLD length validation
    .filter(tld => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(tld));  // Basic format validation
}

/**
 * Map TLD list to shared schema format
 */
export function mapToSharedSchema(tlds: string[]): TldEntry[] {
  return tlds.map(tld => ({
    tld,
    source: 'iana' as const,
    rdapBaseUrls: [],
  }));
}

/**
 * Fetch and cache IANA TLD list
 */
export async function fetchIanaTlds(options: {
  offline?: boolean;
  force?: boolean;
} = {}): Promise<CacheEnvelope<string>> {
  return await fetchWithCacheEnvelope(IANA_TLD_LIST_URL, {
    cachePath: CACHE_PATH,
    offline: options.offline || false,
    forceRefresh: options.force || false,
    responseType: 'text',
    timeout: 30000,
    headers: {
      'Accept': 'text/plain',
    },
  });
}

/**
 * Log CI-friendly summary
 */
function logSummary(envelope: CacheEnvelope<string>, tldCount: number): void {
  const { meta } = envelope;
  const etag = meta.etag ? `"${meta.etag.replace(/"/g, '')}"` : 'null';
  const lastModified = meta.lastModified || 'null';
  
  console.log(
    `IANA_ALPHA_TLDS fetchedAt=${meta.fetchedAt} ` +
    `etag=${etag} lastModified="${lastModified}" ` +
    `status=${meta.status} count=${tldCount} cache=${meta.cachePath}`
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
IANA TLD Alpha List Fetcher

USAGE:
  tsx scripts/tlds/fetchIanaTlds.ts [OPTIONS]

OPTIONS:
  --offline          Use only cached files, no network requests
  --force            Ignore ETags/Last-Modified, force re-download
  --print            Print mapped output to stdout (debugging)
  --out <path>       Write mapped JSON to specified path
  -h, --help         Show this help

EXAMPLES:
  # Fetch fresh data
  tsx scripts/tlds/fetchIanaTlds.ts

  # Use offline mode
  tsx scripts/tlds/fetchIanaTlds.ts --offline

  # Force refresh ignoring ETags
  tsx scripts/tlds/fetchIanaTlds.ts --force

  # Debug output
  tsx scripts/tlds/fetchIanaTlds.ts --print

  # Save mapped output
  tsx scripts/tlds/fetchIanaTlds.ts --out debug-tlds.json

CACHE: ${CACHE_PATH}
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
    // Fetch data
    const envelope = await fetchIanaTlds({
      offline: options.offline,
      force: options.force,
    });

    // Parse TLD list
    const tlds = parseIanaTldList(envelope.body);
    const mappedData = mapToSharedSchema(tlds);

    // Log CI-friendly summary
    logSummary(envelope, tlds.length);

    // Handle output options
    if (options.print) {
      console.log(JSON.stringify(mappedData, null, 2));
    }

    if (options.out) {
      await fs.writeFile(options.out, JSON.stringify(mappedData, null, 2));
      console.log(`Mapped output written to ${options.out}`);
    }

    console.log(`✅ Successfully processed ${tlds.length} TLDs from IANA`);

  } catch (error) {
    console.error('❌ Failed to fetch IANA TLD list:');
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Run CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}