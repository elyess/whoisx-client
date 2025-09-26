#!/usr/bin/env tsx
/**
 * IANA RDAP Bootstrap Registry Fetcher
 * 
 * Fetches the official IANA RDAP bootstrap registry from https://data.iana.org/rdap/dns.json
 * with enhanced caching, offline support, and CI-friendly logging.
 */

import { promises as fs } from 'fs';
import { join } from 'path';
import { parseArgs } from 'util';

import { fetchWithCacheEnvelope, type CacheEnvelope } from '../../src/tlds/generator/fetch.js';

// Constants
const IANA_RDAP_BOOTSTRAP_URL = 'https://data.iana.org/rdap/dns.json';
const CACHE_PATH = join(process.cwd(), 'scripts/.cache/rdap-bootstrap.json');

/**
 * Raw RDAP bootstrap registry structure from IANA
 */
interface RdapBootstrapRegistry {
  version: string;
  publication: string;
  description: string;
  services: Array<[string[], string[], any?]>;  // [tldPatterns, rdapUrls, metadata]
}

/**
 * TLD RDAP entry in shared schema format
 */
export interface RdapTldEntry {
  tld: string;
  source: 'rdap-bootstrap';
  rdapBaseUrls: string[];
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
 * Extract single-label TLDs from RDAP patterns
 */
function extractSingleLabelTlds(patterns: string[]): string[] {
  return patterns
    .filter(pattern => !pattern.includes('.'))  // Skip multi-label patterns like "*.example"
    .map(pattern => pattern.toLowerCase().trim())
    .filter(pattern => pattern && pattern !== '*')  // Skip wildcards and empty patterns
    .filter(pattern => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(pattern));  // Basic TLD format validation
}

/**
 * Map RDAP bootstrap registry to shared schema format
 */
export function mapRdapBootstrapToSharedSchema(registry: RdapBootstrapRegistry): RdapTldEntry[] {
  const tldToUrls = new Map<string, Set<string>>();
  
  // Process each service entry
  for (const service of registry.services) {
    const [patterns, urls] = service;
    
    if (!Array.isArray(patterns) || !Array.isArray(urls)) {
      console.warn('Skipping invalid RDAP service entry:', service);
      continue;
    }
    
    // Extract single-label TLDs from patterns
    const tlds = extractSingleLabelTlds(patterns);
    
    // Valid RDAP URLs (must be HTTPS)
    const validUrls = urls.filter(url => 
      typeof url === 'string' && url.startsWith('https://')
    );
    
    if (validUrls.length === 0) {
      console.warn('Skipping RDAP service with no valid HTTPS URLs:', service);
      continue;
    }
    
    // Associate URLs with each TLD
    for (const tld of tlds) {
      if (!tldToUrls.has(tld)) {
        tldToUrls.set(tld, new Set());
      }
      
      for (const url of validUrls) {
        tldToUrls.get(tld)!.add(url);
      }
    }
  }
  
  // Convert to array format
  const result: RdapTldEntry[] = [];
  for (const [tld, urls] of tldToUrls) {
    result.push({
      tld,
      source: 'rdap-bootstrap',
      rdapBaseUrls: Array.from(urls).sort(),  // Sort for deterministic output
    });
  }
  
  return result.sort((a, b) => a.tld.localeCompare(b.tld));  // Sort by TLD for deterministic output
}

/**
 * Fetch and cache IANA RDAP bootstrap registry
 */
export async function fetchRdapBootstrap(options: {
  offline?: boolean;
  force?: boolean;
} = {}): Promise<CacheEnvelope<RdapBootstrapRegistry>> {
  return await fetchWithCacheEnvelope(IANA_RDAP_BOOTSTRAP_URL, {
    cachePath: CACHE_PATH,
    offline: options.offline || false,
    forceRefresh: options.force || false,
    responseType: 'json',
    timeout: 30000,
    headers: {
      'Accept': 'application/json',
    },
  });
}

/**
 * Log CI-friendly summary
 */
function logSummary(envelope: CacheEnvelope<RdapBootstrapRegistry>, tldCount: number): void {
  const { meta } = envelope;
  const etag = meta.etag ? `"${meta.etag.replace(/"/g, '')}"` : 'null';
  const lastModified = meta.lastModified || 'null';
  
  console.log(
    `IANA_RDAP_BOOTSTRAP fetchedAt=${meta.fetchedAt} ` +
    `etag=${etag} lastModified="${lastModified}" ` +
    `status=${meta.status} tlds=${tldCount} cache=${meta.cachePath}`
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
IANA RDAP Bootstrap Registry Fetcher

USAGE:
  tsx scripts/tlds/fetchRdapBootstrap.ts [OPTIONS]

OPTIONS:
  --offline          Use only cached files, no network requests
  --force            Ignore ETags/Last-Modified, force re-download
  --print            Print mapped output to stdout (debugging)
  --out <path>       Write mapped JSON to specified path
  -h, --help         Show this help

EXAMPLES:
  # Fetch fresh data
  tsx scripts/tlds/fetchRdapBootstrap.ts

  # Use offline mode
  tsx scripts/tlds/fetchRdapBootstrap.ts --offline

  # Force refresh ignoring ETags
  tsx scripts/tlds/fetchRdapBootstrap.ts --force

  # Debug output
  tsx scripts/tlds/fetchRdapBootstrap.ts --print

  # Save mapped output
  tsx scripts/tlds/fetchRdapBootstrap.ts --out debug-rdap.json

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
    const envelope = await fetchRdapBootstrap({
      offline: options.offline,
      force: options.force,
    });

    // Map to shared schema
    const mappedData = mapRdapBootstrapToSharedSchema(envelope.body);
    
    // Log CI-friendly summary
    logSummary(envelope, mappedData.length);

    // Handle output options
    if (options.print) {
      console.log(JSON.stringify(mappedData, null, 2));
    }

    if (options.out) {
      await fs.writeFile(options.out, JSON.stringify(mappedData, null, 2));
      console.log(`Mapped output written to ${options.out}`);
    }

    console.log(`✅ Successfully processed ${mappedData.length} TLDs with RDAP services`);

  } catch (error) {
    console.error('❌ Failed to fetch IANA RDAP bootstrap registry:');
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Run CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}