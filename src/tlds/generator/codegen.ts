/**
 * Code Generation for TLD Data
 * 
 * Generates TypeScript files with TLD server data and comprehensive metadata.
 * Ensures type safety and proper formatting for production use.
 */

import { writeFile, mkdir } from 'fs/promises';
import { dirname } from 'path';

import type { TldServer, GenerationMetadata, VerificationStatus, SourceOrigin } from '../schema.js';
import { SCHEMA_VERSION } from '../schema.js';

import type { VerificationStats } from './verify.js';

/**
 * Code generation options
 */
export interface CodegenOptions {
  /** Output file path */
  outputPath: string;
  
  /** Whether to format the output for readability */
  formatOutput?: boolean;
  
  /** Maximum line length before wrapping */
  maxLineLength?: number;
  
  /** Whether to include debug information in generated code */
  includeDebugInfo?: boolean;
  
  /** Whether to validate generated data against schema */
  validateOutput?: boolean;
  
  /** Custom file header comment */
  customHeader?: string;
  
  /** Whether to include source maps for debugging */
  includeSourceMaps?: boolean;
}

const DEFAULT_CODEGEN_OPTIONS: Required<CodegenOptions> = {
  outputPath: 'src/data/tld-servers.ts',
  formatOutput: true,
  maxLineLength: 120,
  includeDebugInfo: false,
  validateOutput: true,
  customHeader: '',
  includeSourceMaps: false,
};

/**
 * Source refresh information for metadata
 */
export interface SourceRefreshInfo {
  [source: string]: string; // ISO timestamp
}

/**
 * Generation statistics for comprehensive metadata
 */
export interface GenerationStats {
  totalTlds: number;
  totalServices: number;
  perProtocolCoverage: Record<string, number>;
  perOriginCounts: Record<SourceOrigin, number>;
  verifiedCounts: Record<VerificationStatus, number>;
  verificationStats?: VerificationStats;
  warnings: string[];
  sourceRefreshTimes: SourceRefreshInfo;
}

/**
 * Generate TypeScript code with TLD data and metadata
 */
export async function generateTldDataFile(
  tlds: Map<string, TldServer>,
  stats: GenerationStats,
  options: CodegenOptions
): Promise<void> {
  const opts = { ...DEFAULT_CODEGEN_OPTIONS, ...options };
  
  // Compute generation metadata
  const metadata = computeGenerationMetadata(stats);
  
  // Validate data if requested
  if (opts.validateOutput) {
    validateGeneratedData(tlds, metadata);
  }
  
  // Generate TypeScript code
  const code = generateTypeScriptCode(tlds, metadata, opts);
  
  // Ensure output directory exists
  await mkdir(dirname(opts.outputPath), { recursive: true });
  
  // Write the generated file
  await writeFile(opts.outputPath, code, 'utf8');
  
  console.log(`Generated TLD data file: ${opts.outputPath}`);
  console.log(`  - ${metadata.totalTlds} TLDs`);
  console.log(`  - ${metadata.totalServices} services`);
  console.log(`  - ${Object.keys(metadata.perProtocolCoverage).length} protocols`);
  
  if (metadata.warnings.length > 0) {
    console.warn(`  - ${metadata.warnings.length} warnings`);
    metadata.warnings.forEach(warning => console.warn(`    ⚠️  ${warning}`));
  }
}

/**
 * Compute comprehensive generation metadata
 */
function computeGenerationMetadata(stats: GenerationStats): GenerationMetadata {
  return {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    totalTlds: stats.totalTlds,
    totalServices: stats.totalServices,
    perProtocolCoverage: {
      whois: stats.perProtocolCoverage['whois'] || 0,
      rdap: stats.perProtocolCoverage['rdap'] || 0,
      http: stats.perProtocolCoverage['http'] || 0,
    },
    perOriginCounts: stats.perOriginCounts,
    verifiedCounts: stats.verifiedCounts,
    lastSourceRefresh: stats.sourceRefreshTimes,
    warnings: stats.warnings,
  };
}

/**
 * Generate the complete TypeScript code
 */
function generateTypeScriptCode(
  tlds: Map<string, TldServer>,
  metadata: GenerationMetadata,
  options: Required<CodegenOptions>
): string {
  const parts: string[] = [];
  
  // File header
  parts.push(generateFileHeader(metadata, options));
  
  // Imports
  parts.push(generateImports());
  
  // Main data export
  parts.push(generateMainDataExport(tlds, metadata, options));
  
  // Named exports and aliases
  parts.push(generateNamedExports());
  
  // Debug utilities (if enabled)
  if (options.includeDebugInfo) {
    parts.push(generateDebugUtilities(metadata));
  }
  
  return parts.join('\n\n');
}

/**
 * Generate file header with warnings and metadata
 */
function generateFileHeader(metadata: GenerationMetadata, options: Required<CodegenOptions>): string {
  const lines = [
    '/**',
    ' * AUTO-GENERATED FILE - DO NOT EDIT MANUALLY',
    ' * ',
    ' * This file contains TLD server configuration data generated from multiple',
    ' * authoritative sources including IANA, RDAP bootstrap registries, and',
    ' * community-maintained lists.',
    ' * ',
    ` * Generated: ${metadata.generatedAt}`,
    ` * Schema Version: ${metadata.schemaVersion}`,
    ` * Total TLDs: ${metadata.totalTlds}`,
    ` * Total Services: ${metadata.totalServices}`,
    ' * ',
    ' * To regenerate this file, run:',
    ' *   npm run generate:tlds',
    ' * ',
    ' * For more information, see:',
    ' *   docs/tlds/generator.md',
    ' */',
  ];
  
  if (options.customHeader) {
    lines.splice(-2, 0, ' * ', ` * ${options.customHeader}`, ' *');
  }
  
  if (metadata.warnings.length > 0) {
    lines.splice(-2, 0, 
      ' * ',
      ' * GENERATION WARNINGS:',
      ...metadata.warnings.map(warning => ` *   - ${warning}`),
      ' *'
    );
  }
  
  return lines.join('\n');
}

/**
 * Generate import statements
 */
function generateImports(): string {
  return [
    "import type {",
    "  TldServer,",
    "  GenerationMetadata,",
    "} from '../tlds/schema.js';",
  ].join('\n');
}

/**
 * Generate the main data export
 */
function generateMainDataExport(
  tlds: Map<string, TldServer>,
  metadata: GenerationMetadata,
  options: Required<CodegenOptions>
): string {
  const tldData = generateTldDataObject(tlds, options);
  const metadataData = generateMetadataObject(metadata, options);
  
  return [
    "/**",
    " * Complete TLD dataset with generation metadata",
    " */",
    "export const TLD_DATA = {",
    `  meta: ${  metadataData  },`,
    `  tlds: ${  tldData  },`,
    "} as const;",
  ].join('\n');
}

/**
 * Generate the TLD data object
 */
function generateTldDataObject(tlds: Map<string, TldServer>, options: Required<CodegenOptions>): string {
  if (tlds.size === 0) {
    return "{}";
  }
  
  const entries: string[] = [];
  const sortedTlds = Array.from(tlds.entries()).sort(([a], [b]) => a.localeCompare(b));
  
  for (const [tld, tldServer] of sortedTlds) {
    const tldJson = generateTldServerObject(tldServer, options);
    entries.push(`  ${JSON.stringify(tld)}: ${tldJson}`);
  }
  
  if (options.formatOutput && entries.length > 0) {
    return `{\n${  entries.join(',\n')  }\n}`;
  }
  
  return `{${  entries.join(", ")  }}`;
}

/**
 * Generate a single TldServer object
 */
function generateTldServerObject(tldServer: TldServer, options: Required<CodegenOptions>): string {
  const obj: any = {
    tld: tldServer.tld,
    services: tldServer.services.map(service => formatTldService(service, options)),
    lastUpdated: tldServer.lastUpdated,
  };
  
  if (tldServer.defaultServiceId) {
    obj.defaultServiceId = tldServer.defaultServiceId;
  }
  
  if (tldServer.notes && options.includeDebugInfo) {
    obj.notes = tldServer.notes;
  }
  
  return formatJsonObject(obj, options, 1);
}

/**
 * Format a TldService for code generation
 */
function formatTldService(service: any, options: Required<CodegenOptions>): any {
  const formatted: any = {
    id: service.id,
    protocol: service.protocol,
    host: service.host,
    timeoutMs: service.timeoutMs,
    status: service.status,
  };
  
  if (service.port) {
    formatted.port = service.port;
  }
  
  if (service.weight) {
    formatted.weight = service.weight;
  }
  
  if (service.rdap) {
    formatted.rdap = {
      baseUrl: service.rdap.baseUrl,
      rdapConformance: service.rdap.rdapConformance,
      helpUrls: service.rdap.helpUrls,
      notices: service.rdap.notices,
    };
    
    if (service.rdap.termsOfServiceUrl) {
      formatted.rdap.termsOfServiceUrl = service.rdap.termsOfServiceUrl;
    }
    
    if (service.rdap.rateLimitPolicy) {
      formatted.rdap.rateLimitPolicy = service.rdap.rateLimitPolicy;
    }
    
    if (service.rdap.supportsSearch !== undefined) {
      formatted.rdap.supportsSearch = service.rdap.supportsSearch;
    }
    
    if (service.rdap.services?.length) {
      formatted.rdap.services = service.rdap.services;
    }
  }
  
  // Always include retry policy
  formatted.retry = service.retry;
  
  // Include source information
  formatted.source = {
    origin: service.source.origin,
    priority: service.source.priority,
    retrievedAt: service.source.retrievedAt,
    reliabilityScore: service.source.reliabilityScore,
  };
  
  if (service.source.verifiedAt) {
    formatted.source.verifiedAt = service.source.verifiedAt;
  }
  
  if (service.source.sourceUrl) {
    formatted.source.sourceUrl = service.source.sourceUrl;
  }
  
  if (service.source.notes && options.includeDebugInfo) {
    formatted.source.notes = service.source.notes;
  }
  
  if (service.disabledReason) {
    formatted.disabledReason = service.disabledReason;
  }
  
  return formatted;
}

/**
 * Generate the metadata object
 */
function generateMetadataObject(metadata: GenerationMetadata, options: Required<CodegenOptions>): string {
  return formatJsonObject(metadata, options, 1);
}

/**
 * Format a JSON object with proper indentation and line wrapping
 */
function formatJsonObject(obj: any, options: Required<CodegenOptions>, indentLevel: number = 0): string {
  if (!options.formatOutput) {
    return JSON.stringify(obj);
  }
  
  const indent = '  '.repeat(indentLevel);
  const nextIndent = '  '.repeat(indentLevel + 1);
  
  if (obj === null || obj === undefined) {
    return String(obj);
  }
  
  if (typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  
  if (Array.isArray(obj)) {
    if (obj.length === 0) {
      return '[]';
    }
    
    const items = obj.map(item => nextIndent + formatJsonObject(item, options, indentLevel + 1));
    return `[\n${  items.join(',\n')  }\n${  indent  }]`;
  }
  
  const entries = Object.entries(obj);
  if (entries.length === 0) {
    return '{}';
  }
  
  const formattedEntries = entries.map(([key, value]) => {
    const formattedValue = formatJsonObject(value, options, indentLevel + 1);
    return `${nextIndent}${JSON.stringify(key)}: ${formattedValue}`;
  });
  
  return `{\n${  formattedEntries.join(',\n')  }\n${  indent  }}`;
}

/**
 * Generate named exports and aliases
 */
function generateNamedExports(): string {
  return [
    "/**",
    " * TLD server configuration data",
    " * @deprecated Use TLD_DATA.tlds instead",
    " */",
    "export const tldServers = TLD_DATA.tlds;",
    "",
    "/**",
    " * Generation metadata",
    " */",
    "export const metadata = TLD_DATA.meta;",
    "",
    "/**",
    " * Legacy default export for backward compatibility",
    " * @deprecated Import named exports instead",
    " */",
    "export default TLD_DATA.tlds;",
  ].join('\n');
}

/**
 * Generate debug utilities (if enabled)
 */
function generateDebugUtilities(metadata: GenerationMetadata): string {
  return [
    "/**",
    " * Debug utilities (development only)",
    " */",
    "export const DEBUG = {",
    "  /**",
    "   * Get TLD count by protocol",
    "   */",
    "  getProtocolStats(): Record<string, number> {",
    `    return ${JSON.stringify(metadata.perProtocolCoverage, null, 2)};`,
    "  },",
    "",
    "  /**",
    "   * Get TLD count by source origin",
    "   */",
    "  getOriginStats(): Record<string, number> {",
    `    return ${JSON.stringify(metadata.perOriginCounts, null, 2)};`,
    "  },",
    "",
    "  /**",
    "   * Get verification status counts",
    "   */",
    "  getVerificationStats(): Record<string, number> {",
    `    return ${JSON.stringify(metadata.verifiedCounts, null, 2)};`,
    "  },",
    "",
    "  /**",
    "   * Get generation warnings",
    "   */",
    "  getWarnings(): string[] {",
    `    return ${JSON.stringify(metadata.warnings)};`,
    "  },",
    "",
    "  /**",
    "   * Get last source refresh times",
    "   */",
    "  getSourceRefreshTimes(): Record<string, string> {",
    `    return ${JSON.stringify(metadata.lastSourceRefresh, null, 2)};`,
    "  },",
    "} as const;",
  ].join('\n');
}

/**
 * Validate generated data against schema expectations
 */
function validateGeneratedData(tlds: Map<string, TldServer>, metadata: GenerationMetadata): void {
  const errors: string[] = [];
  
  // Validate metadata
  if (!metadata.schemaVersion || metadata.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`Invalid schema version: expected ${SCHEMA_VERSION}, got ${metadata.schemaVersion}`);
  }
  
  if (!metadata.generatedAt) {
    errors.push('Missing generatedAt timestamp');
  }
  
  if (metadata.totalTlds !== tlds.size) {
    errors.push(`TLD count mismatch: metadata says ${metadata.totalTlds}, but found ${tlds.size}`);
  }
  
  // Validate TLD data structure
  let actualServiceCount = 0;
  
  for (const [tld, tldServer] of tlds) {
    if (tldServer.tld !== tld) {
      errors.push(`TLD name mismatch: key=${tld}, data.tld=${tldServer.tld}`);
    }
    
    if (!Array.isArray(tldServer.services)) {
      errors.push(`${tld}: services is not an array`);
      continue;
    }
    
    actualServiceCount += tldServer.services.length;
    
    // Validate default service ID
    if (tldServer.defaultServiceId) {
      const hasDefaultService = tldServer.services.some(s => s.id === tldServer.defaultServiceId);
      if (!hasDefaultService) {
        errors.push(`${tld}: defaultServiceId ${tldServer.defaultServiceId} not found in services`);
      }
    }
    
    // Validate service structure
    const serviceIds = new Set<string>();
    for (const [index, service] of tldServer.services.entries()) {
      if (serviceIds.has(service.id)) {
        errors.push(`${tld}: duplicate service ID ${service.id}`);
      }
      serviceIds.add(service.id);
      
      if (!service.host) {
        errors.push(`${tld}[${index}]: missing host`);
      }
      
      if (!service.protocol) {
        errors.push(`${tld}[${index}]: missing protocol`);
      }
      
      if (service.protocol === 'whois' && !service.port) {
        errors.push(`${tld}[${index}]: WHOIS service missing port`);
      }
    }
  }
  
  if (metadata.totalServices !== actualServiceCount) {
    errors.push(`Service count mismatch: metadata says ${metadata.totalServices}, but found ${actualServiceCount}`);
  }
  
  if (errors.length > 0) {
    throw new Error(`Generated data validation failed:\n${errors.map(e => `  - ${e}`).join('\n')}`);
  }
}

/**
 * Compute statistics for generation metadata
 */
export function computeGenerationStats(
  tlds: Map<string, TldServer>,
  sourceRefreshTimes: SourceRefreshInfo,
  warnings: string[] = [],
  verificationStats?: VerificationStats
): GenerationStats {
  let totalServices = 0;
  const perProtocolCoverage: Record<string, number> = {};
  const perOriginCounts: Record<string, number> = {};
  const verifiedCounts: Record<string, number> = {};
  
  for (const tldServer of tlds.values()) {
    totalServices += tldServer.services.length;
    
    for (const service of tldServer.services) {
      // Count by protocol
      perProtocolCoverage[service.protocol] = (perProtocolCoverage[service.protocol] || 0) + 1;
      
      // Count by origin
      const origin = service.source.origin;
      perOriginCounts[origin] = (perOriginCounts[origin] || 0) + 1;
      
      // Count by verification status
      const status = service.status;
      verifiedCounts[status] = (verifiedCounts[status] || 0) + 1;
    }
  }
  
  // Ensure all required origins are present
  const completePerOriginCounts: Record<SourceOrigin, number> = {
    iana: perOriginCounts['iana'] || 0,
    rdap: perOriginCounts['rdap'] || 0,
    community: perOriginCounts['community'] || 0,
    manual: perOriginCounts['manual'] || 0,
    heuristic: perOriginCounts['heuristic'] || 0,
  };
  
  // Ensure all required verification statuses are present
  const completeVerifiedCounts: Record<VerificationStatus, number> = {
    unknown: verifiedCounts['unknown'] || 0,
    verified: verifiedCounts['verified'] || 0,
    unreachable: verifiedCounts['unreachable'] || 0,
    deprecated: verifiedCounts['deprecated'] || 0,
  };
  
  return {
    totalTlds: tlds.size,
    totalServices,
    perProtocolCoverage,
    perOriginCounts: completePerOriginCounts,
    verifiedCounts: completeVerifiedCounts,
    verificationStats: verificationStats ?? {
      totalServices: 0,
      verified: 0,
      unreachable: 0,
      deprecated: 0,
      skipped: 0,
      rdapVerified: 0,
      whoisVerified: 0,
      verificationTime: 0,
      errors: []
    },
    warnings,
    sourceRefreshTimes,
  };
}

/**
 * Create a minimal generation stats object for testing
 */
export function createMinimalGenerationStats(
  tldCount: number,
  serviceCount: number = 0,
  warnings: string[] = []
): GenerationStats {
  return {
    totalTlds: tldCount,
    totalServices: serviceCount,
    perProtocolCoverage: { 
      whois: serviceCount,
      rdap: 0,
      http: 0
    },
    perOriginCounts: { 
      iana: tldCount,
      rdap: 0,
      community: 0,
      manual: 0,
      heuristic: 0
    },
    verifiedCounts: { 
      unknown: serviceCount,
      verified: 0,
      unreachable: 0,
      deprecated: 0
    },
    warnings,
    sourceRefreshTimes: { iana: new Date().toISOString() },
  };
}