#!/usr/bin/env tsx
/**
 * Cache Metadata Utility
 * 
 * Prints cache age and metadata for monitoring cache freshness in CI.
 * Exits with non-zero code if caches are older than the specified threshold.
 */

import { join } from 'path';

import { readCache } from '../../src/tlds/generator/fetch.js';

const CACHE_DIR = join(process.cwd(), 'scripts/.cache');
const IANA_CACHE = join(CACHE_DIR, 'iana.json');
const RDAP_CACHE = join(CACHE_DIR, 'rdap-bootstrap.json');

// Default max age: 168 hours (1 week)
const DEFAULT_MAX_AGE_HOURS = 168;

interface CacheInfo {
  name: string;
  path: string;
  exists: boolean;
  ageHours?: number;
  fetchedAt?: string;
  etag?: string | null;
  lastModified?: string | null;
  status?: number | string;
}

/**
 * Get cache information
 */
async function getCacheInfo(name: string, cachePath: string): Promise<CacheInfo> {
  const info: CacheInfo = {
    name,
    path: cachePath,
    exists: false,
  };

  try {
    const cache = await readCache(cachePath);
    if (cache) {
      info.exists = true;
      info.fetchedAt = cache.meta.fetchedAt;
      info.etag = cache.meta.etag;
      info.lastModified = cache.meta.lastModified;
      info.status = cache.meta.status;

      // Calculate age in hours
      const fetchedTime = new Date(cache.meta.fetchedAt).getTime();
      const now = new Date().getTime();
      info.ageHours = Math.round((now - fetchedTime) / (1000 * 60 * 60) * 100) / 100;
    }
  } catch (error) {
    // Cache doesn't exist or is invalid
  }

  return info;
}

/**
 * Format cache info for display
 */
function formatCacheInfo(info: CacheInfo): string {
  if (!info.exists) {
    return `❌ ${info.name}: Cache not found at ${info.path}`;
  }

  const ageStr = info.ageHours !== undefined ? `${info.ageHours}h` : 'unknown';
  const statusStr = info.status || 'unknown';
  const etagStr = info.etag || 'none';
  const lastModifiedStr = info.lastModified || 'none';

  return `✅ ${info.name}: ${ageStr} old, status=${statusStr}, etag=${etagStr}, lastModified=${lastModifiedStr}`;
}

/**
 * Main function
 */
async function main(): Promise<void> {
  const maxAgeHours = process.env.TLD_CACHE_MAX_AGE_HOURS 
    ? parseInt(process.env.TLD_CACHE_MAX_AGE_HOURS, 10) 
    : DEFAULT_MAX_AGE_HOURS;

  console.log(`Cache Metadata Report (max age: ${maxAgeHours}h)`);
  console.log('================================================');

  // Get cache information
  const [ianaInfo, rdapInfo] = await Promise.all([
    getCacheInfo('IANA TLDs', IANA_CACHE),
    getCacheInfo('RDAP Bootstrap', RDAP_CACHE),
  ]);

  // Print cache info
  console.log(formatCacheInfo(ianaInfo));
  console.log(formatCacheInfo(rdapInfo));

  // Check for issues
  const issues: string[] = [];

  if (!ianaInfo.exists) {
    issues.push('IANA cache missing');
  } else if (ianaInfo.ageHours && ianaInfo.ageHours > maxAgeHours) {
    issues.push(`IANA cache is ${ianaInfo.ageHours}h old (max: ${maxAgeHours}h)`);
  }

  if (!rdapInfo.exists) {
    issues.push('RDAP cache missing');
  } else if (rdapInfo.ageHours && rdapInfo.ageHours > maxAgeHours) {
    issues.push(`RDAP cache is ${rdapInfo.ageHours}h old (max: ${maxAgeHours}h)`);
  }

  // Summary
  console.log('');
  if (issues.length === 0) {
    console.log('✅ All caches are healthy');
    process.exit(0);
  } else {
    console.log('❌ Cache issues detected:');
    issues.forEach(issue => console.log(`  - ${issue}`));
    console.log('');
    console.log('Run: npm run tlds:refresh');
    process.exit(1);
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Error:', error);
    process.exit(1);
  });
}