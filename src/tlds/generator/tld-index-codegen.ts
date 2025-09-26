/**
 * Code Generation for Typed TLD Index
 * 
 * Generates TypeScript files with TLD_INDEX using const assertions and literal types
 * for optimal developer experience with IDE autocomplete.
 */

import { writeFile, mkdir } from 'fs/promises';
import { dirname } from 'path';

import type { TldServer, VerificationStatus, SourceOrigin } from '../schema.js';

import type { VerificationStats } from './verify.js';

/**
 * Typed TLD service map for the new index format
 */
interface TldServiceMap {
  whois?: readonly string[];
  rdap?: readonly string[];
}

/**
 * Stats for TLD_INDEX format
 */
interface TldIndexStats {
  total: number;
  withRdap: number;
  withWhois: number;
  updatedAt: string;
  source: string;
  verificationCoverage?: {
    total: number;
    verified: number;
    unreachable: number;
  };
}

/**
 * Code generation options for TLD index
 */
export interface TldIndexCodegenOptions {
  /** Output file path */
  outputPath: string;
  
  /** Whether to format the output for readability */
  formatOutput?: boolean;
  
  /** Whether to include debug information */
  includeDebugInfo?: boolean;
  
  /** Whether to validate generated data against schema */
  validateOutput?: boolean;
  
  /** Custom file header comment */
  customHeader?: string;
}

const DEFAULT_OPTIONS: Required<TldIndexCodegenOptions> = {
  outputPath: 'src/tlds/index.ts',
  formatOutput: true,
  includeDebugInfo: false,
  validateOutput: true,
  customHeader: '',
};

/**
 * Generate typed TLD index file with const assertions
 */
export async function generateTldIndexFile(
  tlds: Map<string, TldServer>,
  verificationStats?: VerificationStats,
  options: TldIndexCodegenOptions = {}
): Promise<void> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  // Transform data to TLD_INDEX format
  const tldIndex = transformToTldIndex(tlds);
  const stats = computeTldIndexStats(tldIndex, verificationStats);
  
  // Validate data if requested
  if (opts.validateOutput) {
    validateTldIndexData(tldIndex, stats);
  }
  
  // Generate TypeScript code
  const code = generateTldIndexCode(tldIndex, stats, opts);
  
  // Ensure output directory exists
  await mkdir(dirname(opts.outputPath), { recursive: true });
  
  // Write the generated file
  await writeFile(opts.outputPath, code, 'utf8');
  
  console.log(`Generated TLD index file: ${opts.outputPath}`);
  console.log(`  - ${stats.total} TLDs`);
  console.log(`  - ${stats.withWhois} with WHOIS`);
  console.log(`  - ${stats.withRdap} with RDAP`);
  
  if (stats.verificationCoverage) {
    const coverage = ((stats.verificationCoverage.verified / stats.verificationCoverage.total) * 100).toFixed(1);
    console.log(`  - ${stats.verificationCoverage.verified}/${stats.verificationCoverage.total} services verified (${coverage}%)`);
  }
}

/**
 * Transform TldServer map to TLD_INDEX format
 */
function transformToTldIndex(tlds: Map<string, TldServer>): Record<string, TldServiceMap> {
  const index: Record<string, TldServiceMap> = {};
  
  for (const [tld, tldServer] of tlds) {
    const services: TldServiceMap = {};
    
    // Group services by protocol
    const whoisServices = tldServer.services
      .filter(s => s.protocol === 'whois' && s.status !== 'unreachable' && s.status !== 'deprecated')
      .sort((a, b) => {
        // Sort by priority, then reliability
        if (a.source.priority !== b.source.priority) {
          return b.source.priority - a.source.priority;
        }
        return b.source.reliabilityScore - a.source.reliabilityScore;
      })
      .map(s => s.host);
    
    const rdapServices = tldServer.services
      .filter(s => s.protocol === 'rdap' && s.status !== 'unreachable' && s.status !== 'deprecated')
      .sort((a, b) => {
        if (a.source.priority !== b.source.priority) {
          return b.source.priority - a.source.priority;
        }
        return b.source.reliabilityScore - a.source.reliabilityScore;
      })
      .map(s => s.rdap?.baseUrl || s.host);
    
    if (whoisServices.length > 0) {
      services.whois = whoisServices as readonly string[];
    }
    
    if (rdapServices.length > 0) {
      services.rdap = rdapServices as readonly string[];
    }
    
    // Only include TLDs that have at least one service
    if (Object.keys(services).length > 0) {
      index[tld] = services;
    }
  }
  
  return index;
}

/**
 * Compute statistics for TLD_INDEX
 */
function computeTldIndexStats(
  tldIndex: Record<string, TldServiceMap>,
  verificationStats?: VerificationStats
): TldIndexStats {
  let withWhois = 0;
  let withRdap = 0;
  
  for (const services of Object.values(tldIndex)) {
    if (services.whois && services.whois.length > 0) {
      withWhois++;
    }
    if (services.rdap && services.rdap.length > 0) {
      withRdap++;
    }
  }
  
  const stats: TldIndexStats = {
    total: Object.keys(tldIndex).length,
    withRdap,
    withWhois,
    updatedAt: new Date().toISOString(),
    source: 'IANA + curated registries',
  };
  
  if (verificationStats && verificationStats.totalServices > 0) {
    stats.verificationCoverage = {
      total: verificationStats.totalServices,
      verified: verificationStats.verified,
      unreachable: verificationStats.unreachable,
    };
  }
  
  return stats;
}

/**
 * Generate the complete TypeScript code for TLD index
 */
function generateTldIndexCode(
  tldIndex: Record<string, TldServiceMap>,
  stats: TldIndexStats,
  options: Required<TldIndexCodegenOptions>
): string {
  const parts: string[] = [];
  
  // File header
  parts.push(generateFileHeader(stats, options));
  
  // Type definitions
  parts.push(generateTypeDefinitions());
  
  // Main TLD_INDEX constant
  parts.push(generateTldIndexConstant(tldIndex, options));
  
  // TLD_STATS constant
  parts.push(generateTldStatsConstant(stats, options));
  
  // Helper functions
  parts.push(generateHelperFunctions());
  
  return parts.join('\n\n');
}

/**
 * Generate file header with metadata
 */
function generateFileHeader(stats: TldIndexStats, options: Required<TldIndexCodegenOptions>): string {
  const lines = [
    '/**',
    ' * AUTO-GENERATED TLD Index with Typed Completions',
    ' * DO NOT EDIT MANUALLY',
    ' * ',
    ' * This file contains a typed TLD index optimized for developer experience',
    ' * with literal type completions and const assertions.',
    ' * ',
    ` * Generated: ${stats.updatedAt}`,
    ` * Total TLDs: ${stats.total}`,
    ` * With WHOIS: ${stats.withWhois}`,
    ` * With RDAP: ${stats.withRdap}`,
    ' * ',
    ' * To regenerate this file, run:',
    ' *   npm run build:tlds',
    ' * ',
    ' * For more information, see:',
    ' *   docs/tlds-refactor.md',
    ' */',
  ];
  
  if (options.customHeader) {
    lines.splice(-2, 0, ' * ', ` * ${options.customHeader}`, ' *');
  }
  
  if (stats.verificationCoverage) {
    lines.splice(-2, 0, 
      ' * ',
      ` * Verification: ${stats.verificationCoverage.verified}/${stats.verificationCoverage.total} services verified`,
      ' *'
    );
  }
  
  return lines.join('\n');
}

/**
 * Generate type definitions
 */
function generateTypeDefinitions(): string {
  return [
    '/**',
    ' * Service map for a single TLD',
    ' */',
    'interface TldServiceMap {',
    '  /** WHOIS servers for this TLD (ordered by preference) */',
    '  whois?: readonly string[];',
    '  /** RDAP endpoints for this TLD (ordered by preference) */',
    '  rdap?: readonly string[];',
    '}',
  ].join('\n');
}

/**
 * Generate TLD_INDEX constant with const assertion
 */
function generateTldIndexConstant(
  tldIndex: Record<string, TldServiceMap>,
  options: Required<TldIndexCodegenOptions>
): string {
  const entries: string[] = [];
  const sortedTlds = Object.keys(tldIndex).sort();
  
  for (const tld of sortedTlds) {
    const services = tldIndex[tld];
    const serviceEntries: string[] = [];
    
    if (services.whois) {
      const whoisArray = services.whois.map(s => JSON.stringify(s)).join(', ');
      serviceEntries.push(`whois: [${whoisArray}]`);
    }
    
    if (services.rdap) {
      const rdapArray = services.rdap.map(s => JSON.stringify(s)).join(', ');
      serviceEntries.push(`rdap: [${rdapArray}]`);
    }
    
    const serviceObj = serviceEntries.length > 0 ? `{ ${serviceEntries.join(', ')} }` : '{}';
    entries.push(`  ${JSON.stringify(tld)}: ${serviceObj}`);
  }
  
  const indexBody = options.formatOutput && entries.length > 0
    ? `{\n${  entries.join(',\n')  }\n}`
    : `{${  entries.join(', ')  }}`;
  
  return [
    '/**',
    ' * Comprehensive TLD to service mapping with literal types',
    ' * ',
    ' * Provides IDE autocomplete for TLD names and maintains type safety',
    ' * through const assertions.',
    ' */',
    `export const TLD_INDEX = ${indexBody} as const satisfies Record<string, Readonly<TldServiceMap>>;`,
  ].join('\n');
}

/**
 * Generate TLD_STATS constant
 */
function generateTldStatsConstant(stats: TldIndexStats, options: Required<TldIndexCodegenOptions>): string {
  const statsObj: any = {
    total: stats.total,
    withRdap: stats.withRdap,
    withWhois: stats.withWhois,
    updatedAt: stats.updatedAt,
    source: stats.source,
  };
  
  if (stats.verificationCoverage) {
    statsObj.verificationCoverage = stats.verificationCoverage;
  }
  
  const statsJson = options.formatOutput
    ? JSON.stringify(statsObj, null, 2).replace(/\n/g, '\n  ')
    : JSON.stringify(statsObj);
  
  return [
    '/**',
    ' * TLD index statistics and metadata',
    ' */',
    `export const TLD_STATS = ${statsJson} as const;`,
  ].join('\n');
}

/**
 * Generate helper functions
 */
function generateHelperFunctions(): string {
  return [
    '/**',
    ' * Type representing all supported TLD literals',
    ' */',
    'export type TLD = keyof typeof TLD_INDEX;',
    '',
    '/**',
    ' * Type representing a TLD service record',
    ' */',
    'export type TldRecord = typeof TLD_INDEX[TLD];',
    '',
    '/**',
    ' * Returns true if string is a supported TLD (case-insensitive).',
    ' * ',
    ' * This function acts as a type predicate, narrowing the input type',
    ' * to a literal TLD union for better autocomplete.',
    ' * ',
    ' * @param tld - TLD to check (with or without leading dot)',
    ' * @returns Type predicate narrowing to TLD literal',
    ' * ',
    ' * @example',
    ' * ```ts',
    ' * if (isSupportedTld(\'com\')) {',
    ' *   // tld is now type "com" with autocomplete',
    ' *   const services = TLD_INDEX[tld];',
    ' * }',
    ' * ```',
    ' */',
    'export function isSupportedTld(tld: string): tld is TLD {',
    '  const key = tld.toLowerCase().replace(/^\\./, "");',
    '  return Object.prototype.hasOwnProperty.call(TLD_INDEX, key);',
    '}',
    '',
    '/**',
    ' * Returns all supported TLDs as a readonly array of literals.',
    ' * ',
    ' * @returns Array of TLD literals for autocomplete',
    ' * ',
    ' * @example',
    ' * ```ts',
    ' * const tlds = getSupportedTLDs();',
    ' * // tlds[0] has literal type with autocomplete',
    ' * ```',
    ' */',
    'export function getSupportedTLDs(): readonly TLD[] {',
    '  return Object.keys(TLD_INDEX) as readonly TLD[];',
    '}',
    '',
    '/**',
    ' * Gets the service record for a TLD (case-insensitive).',
    ' * ',
    ' * @param tld - TLD to lookup',
    ' * @returns TLD service record or undefined if not supported',
    ' * ',
    ' * @example',
    ' * ```ts',
    ' * const services = getTLDServer(\'com\');',
    ' * if (services) {',
    ' *   console.log(services.whois); // string[] | undefined',
    ' *   console.log(services.rdap);  // string[] | undefined',
    ' * }',
    ' * ```',
    ' */',
    'export function getTLDServer(tld: string): TldRecord | undefined {',
    '  const key = tld.toLowerCase().replace(/^\\./, "") as TLD;',
    '  return (TLD_INDEX as Record<string, TldRecord>)[key];',
    '}',
    '',
    '/**',
    ' * Picks the best service endpoint for a TLD by preference.',
    ' * ',
    ' * @param tld - TLD to lookup',
    ' * @param preference - Protocol preference (default: \'rdap\')',
    ' * @returns Service endpoint or undefined if no services available',
    ' * ',
    ' * @example',
    ' * ```ts',
    ' * // Prefer RDAP, fall back to WHOIS',
    ' * const service = getBestTldService(\'com\', \'rdap\');',
    ' * if (service) {',
    ' *   console.log(service.protocol);   // "rdap" | "whois"',
    ' *   console.log(service.urlOrHost);  // URL or hostname',
    ' * }',
    ' * ',
    ' * // Prefer WHOIS',
    ' * const whoisService = getBestTldService(\'org\', \'whois\');',
    ' * ```',
    ' */',
    'export function getBestTldService(',
    '  tld: string,',
    '  preference: \'rdap\' | \'whois\' = \'rdap\'',
    '): { protocol: \'rdap\' | \'whois\'; urlOrHost: string } | undefined {',
    '  const record = getTLDServer(tld);',
    '  if (!record) return undefined;',
    '  ',
    '  const rdap = record.rdap?.[0];',
    '  const whois = record.whois?.[0];',
    '  ',
    '  const pick = preference === \'rdap\' ? rdap ?? whois : whois ?? rdap;',
    '  if (!pick) return undefined;',
    '  ',
    '  const protocol = pick.startsWith(\'http\') ? \'rdap\' : \'whois\';',
    '  return { protocol, urlOrHost: pick };',
    '}',
  ].join('\n');
}

/**
 * Validate TLD index data
 */
function validateTldIndexData(tldIndex: Record<string, TldServiceMap>, stats: TldIndexStats): void {
  const errors: string[] = [];
  
  // Validate basic structure
  if (typeof tldIndex !== 'object' || tldIndex === null) {
    errors.push('TLD_INDEX must be an object');
  }
  
  if (Object.keys(tldIndex).length !== stats.total) {
    errors.push(`TLD count mismatch: expected ${stats.total}, got ${Object.keys(tldIndex).length}`);
  }
  
  // Validate each TLD entry
  let actualWithWhois = 0;
  let actualWithRdap = 0;
  
  for (const [tld, services] of Object.entries(tldIndex)) {
    if (typeof tld !== 'string' || tld.length === 0) {
      errors.push(`Invalid TLD key: ${tld}`);
    }
    
    if (typeof services !== 'object' || services === null) {
      errors.push(`${tld}: services must be an object`);
      continue;
    }
    
    if (services.whois) {
      if (!Array.isArray(services.whois) || services.whois.length === 0) {
        errors.push(`${tld}: whois must be a non-empty array`);
      } else {
        actualWithWhois++;
      }
    }
    
    if (services.rdap) {
      if (!Array.isArray(services.rdap) || services.rdap.length === 0) {
        errors.push(`${tld}: rdap must be a non-empty array`);
      } else {
        actualWithRdap++;
      }
    }
    
    // At least one service required
    if (!services.whois && !services.rdap) {
      errors.push(`${tld}: must have at least one service (whois or rdap)`);
    }
  }
  
  if (actualWithWhois !== stats.withWhois) {
    errors.push(`WHOIS count mismatch: expected ${stats.withWhois}, got ${actualWithWhois}`);
  }
  
  if (actualWithRdap !== stats.withRdap) {
    errors.push(`RDAP count mismatch: expected ${stats.withRdap}, got ${actualWithRdap}`);
  }
  
  if (errors.length > 0) {
    throw new Error(`TLD index validation failed:\\n${errors.map(e => `  - ${e}`).join('\\n')}`);
  }
}