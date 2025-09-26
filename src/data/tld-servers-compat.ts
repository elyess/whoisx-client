/**
 * DEPRECATED: use src/tlds/index instead.
 * This file provides backwards compatibility and will be removed in a future release.
 * 
 * @deprecated Import from '../tlds/index.js' instead
 */

import { 
  TLD_INDEX, 
  getTLDServer, 
  getBestTldService, 
  getSupportedTLDs,
  type TLD,
  type TldRecord
} from '../tlds/index.js';

// Re-export with legacy names for compatibility
export { getTLDServer, getBestTldService, getSupportedTLDs };

// Legacy alias
export const TLD_SERVERS = TLD_INDEX;

// Legacy type alias
export type WhoisServerConfig = TldRecord;

// TLD_DATA compatibility - create a structure that matches the old expectation
export const TLD_DATA = {
  meta: {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    totalTlds: Object.keys(TLD_INDEX).length,
    totalServices: Object.values(TLD_INDEX).reduce((sum, tld) => 
      sum + (tld.whois?.length || 0) + (tld.rdap?.length || 0), 0
    ),
  },
  tlds: TLD_INDEX as Record<string, TldRecord>,
} as const;

// Legacy database stats
export const DATABASE_STATS = {
  totalTLDs: Object.keys(TLD_INDEX).length,
  lastUpdated: new Date().toISOString(),
  sources: ['IANA', 'curated registries']
} as const;