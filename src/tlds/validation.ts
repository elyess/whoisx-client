/**
 * TLD Schema Validation for Classifier/Merger
 * 
 * This module provides validation utilities for the TLD classifier and merger
 * system, ensuring data integrity and catching errors early.
 */

/**
 * Source origins supported by the classifier
 */
export type SourceOrigin = 'manual' | 'iana' | 'rdap' | 'community';

/**
 * Service protocols supported
 */
export type ServiceProtocol = 'whois' | 'rdap';

/**
 * TLD service candidate interface (matches scoring.ts)
 */
export interface TldServiceCandidate {
  endpoint: { host: string; port?: number } | string;
  source: SourceOrigin;
  sourcePriority: number;
  reliability: number;
  verified?: boolean;
  lastVerified?: string;
  raw?: unknown;
  meta?: {
    observedAt?: string;
    comments?: string;
    sourceRef?: string;
  };
}

/**
 * Enriched TLD service (matches classifyMerge.ts)
 */
export interface EnrichedTldService {
  id: string;
  protocol: ServiceProtocol;
  selected: TldServiceCandidate;
  candidates: TldServiceCandidate[];
  selectionRationale: string;
  conflictInfo?: {
    hasConflict: boolean;
    conflictType: 'endpoint' | 'priority_override' | 'none';
    overriddenCandidates: TldServiceCandidate[];
    rationale: string;
  };
}

/**
 * Enriched TLD record (matches classifyMerge.ts)
 */
export interface EnrichedTldRecord {
  tld: string;
  services: EnrichedTldService[];
  sources: string[];
  lastUpdated: string;
  notes?: string;
}

/**
 * Generation metadata for merged database
 */
export interface GenerationMetadata {
  schemaVersion: number;
  generatedAt: string;
  totalTlds: number;
  totalServices: number;
  perProtocolCoverage: {
    whois: number;
    rdap: number;
  };
  perOriginCounts: {
    iana: number;
    rdap: number;
    community: number;
    manual: number;
  };
  verifiedCounts: {
    verified: number;
    unknown: number;
    unreachable: number;
    deprecated: number;
  };
  lastSourceRefresh: Record<string, string>;
  warnings: string[];
}

/**
 * Validation error details
 */
export interface ValidationError {
  path: string;
  message: string;
  value?: unknown;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: string[];
}

/**
 * Validate a source origin
 */
export function isValidSourceOrigin(value: unknown): value is SourceOrigin {
  return typeof value === 'string' && ['manual', 'iana', 'rdap', 'community'].includes(value);
}

/**
 * Validate a service protocol
 */
export function isValidServiceProtocol(value: unknown): value is ServiceProtocol {
  return typeof value === 'string' && ['whois', 'rdap'].includes(value);
}

/**
 * Validate a hostname
 */
export function isValidHostname(hostname: string): boolean {
  if (!hostname || hostname.length === 0) return false;
  if (hostname.length > 253) return false;
  
  // Basic hostname validation
  const hostnameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
  return hostnameRegex.test(hostname);
}

/**
 * Validate a URL
 */
export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Validate a port number
 */
export function isValidPort(port: number): boolean {
  return Number.isInteger(port) && port >= 1 && port <= 65535;
}

/**
 * Validate an ISO 8601 date string
 */
export function isValidIsoDate(date: string): boolean {
  try {
    const parsed = new Date(date);
    return !isNaN(parsed.getTime()) && date === parsed.toISOString();
  } catch {
    return false;
  }
}

/**
 * Validate a TLD service candidate
 */
export function validateTldServiceCandidate(
  candidate: unknown,
  path = 'candidate'
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  if (!candidate || typeof candidate !== 'object') {
    return {
      valid: false,
      errors: [{ path, message: 'Candidate must be an object' }],
      warnings,
    };
  }

  const c = candidate as any;

  // Validate endpoint
  if (!c.endpoint) {
    errors.push({ path: `${path}.endpoint`, message: 'Endpoint is required' });
  } else if (typeof c.endpoint === 'string') {
    if (c.endpoint.startsWith('http://') || c.endpoint.startsWith('https://')) {
      if (!isValidUrl(c.endpoint)) {
        errors.push({ path: `${path}.endpoint`, message: 'Invalid URL format', value: c.endpoint });
      }
    } else if (!isValidHostname(c.endpoint)) {
      errors.push({ path: `${path}.endpoint`, message: 'Invalid hostname format', value: c.endpoint });
    }
  } else if (typeof c.endpoint === 'object' && c.endpoint !== null) {
    if (!c.endpoint.host || typeof c.endpoint.host !== 'string') {
      errors.push({ path: `${path}.endpoint.host`, message: 'Host is required and must be a string' });
    } else if (!isValidHostname(c.endpoint.host)) {
      errors.push({ path: `${path}.endpoint.host`, message: 'Invalid hostname format', value: c.endpoint.host });
    }
    
    if (c.endpoint.port !== undefined) {
      if (typeof c.endpoint.port !== 'number' || !isValidPort(c.endpoint.port)) {
        errors.push({ path: `${path}.endpoint.port`, message: 'Port must be a valid number (1-65535)', value: c.endpoint.port });
      }
    }
  } else {
    errors.push({ path: `${path}.endpoint`, message: 'Endpoint must be a string or object with host/port' });
  }

  // Validate source
  if (!isValidSourceOrigin(c.source)) {
    errors.push({ path: `${path}.source`, message: 'Invalid source origin', value: c.source });
  }

  // Validate source priority
  if (typeof c.sourcePriority !== 'number' || c.sourcePriority < 0 || c.sourcePriority > 1) {
    errors.push({ path: `${path}.sourcePriority`, message: 'Source priority must be a number between 0 and 1', value: c.sourcePriority });
  }

  // Validate reliability
  if (typeof c.reliability !== 'number' || c.reliability < 0 || c.reliability > 1) {
    errors.push({ path: `${path}.reliability`, message: 'Reliability must be a number between 0 and 1', value: c.reliability });
  }

  // Validate optional fields
  if (c.verified !== undefined && typeof c.verified !== 'boolean') {
    errors.push({ path: `${path}.verified`, message: 'Verified must be a boolean', value: c.verified });
  }

  if (c.lastVerified !== undefined) {
    if (typeof c.lastVerified !== 'string' || !isValidIsoDate(c.lastVerified)) {
      errors.push({ path: `${path}.lastVerified`, message: 'Last verified must be a valid ISO 8601 date string', value: c.lastVerified });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate an enriched TLD service
 */
export function validateEnrichedTldService(
  service: unknown,
  path = 'service'
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  if (!service || typeof service !== 'object') {
    return {
      valid: false,
      errors: [{ path, message: 'Service must be an object' }],
      warnings,
    };
  }

  const s = service as any;

  // Validate required fields
  if (!s.id || typeof s.id !== 'string') {
    errors.push({ path: `${path}.id`, message: 'Service ID is required and must be a string' });
  }

  if (!isValidServiceProtocol(s.protocol)) {
    errors.push({ path: `${path}.protocol`, message: 'Invalid service protocol', value: s.protocol });
  }

  // Validate selected candidate
  if (!s.selected) {
    errors.push({ path: `${path}.selected`, message: 'Selected candidate is required' });
  } else {
    const selectedResult = validateTldServiceCandidate(s.selected, `${path}.selected`);
    errors.push(...selectedResult.errors);
    warnings.push(...selectedResult.warnings);
  }

  // Validate candidates array
  if (!Array.isArray(s.candidates)) {
    errors.push({ path: `${path}.candidates`, message: 'Candidates must be an array' });
  } else {
    s.candidates.forEach((candidate: unknown, index: number) => {
      const candidateResult = validateTldServiceCandidate(candidate, `${path}.candidates[${index}]`);
      errors.push(...candidateResult.errors);
      warnings.push(...candidateResult.warnings);
    });
  }

  // Validate selection rationale
  if (!s.selectionRationale || typeof s.selectionRationale !== 'string') {
    errors.push({ path: `${path}.selectionRationale`, message: 'Selection rationale is required and must be a string' });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate an enriched TLD record
 */
export function validateEnrichedTldRecord(
  record: unknown,
  path = 'record'
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  if (!record || typeof record !== 'object') {
    return {
      valid: false,
      errors: [{ path, message: 'Record must be an object' }],
      warnings,
    };
  }

  const r = record as any;

  // Validate TLD
  if (!r.tld || typeof r.tld !== 'string') {
    errors.push({ path: `${path}.tld`, message: 'TLD is required and must be a string' });
  } else if (r.tld.includes('.')) {
    warnings.push(`TLD '${r.tld}' contains a dot - ensure this is intentional`);
  }

  // Validate services
  if (!Array.isArray(r.services)) {
    errors.push({ path: `${path}.services`, message: 'Services must be an array' });
  } else {
    if (r.services.length === 0) {
      warnings.push(`TLD '${r.tld}' has no services`);
    }
    
    r.services.forEach((service: unknown, index: number) => {
      const serviceResult = validateEnrichedTldService(service, `${path}.services[${index}]`);
      errors.push(...serviceResult.errors);
      warnings.push(...serviceResult.warnings);
    });
  }

  // Validate sources
  if (!Array.isArray(r.sources)) {
    errors.push({ path: `${path}.sources`, message: 'Sources must be an array' });
  } else {
    r.sources.forEach((source: unknown, index: number) => {
      if (typeof source !== 'string') {
        errors.push({ path: `${path}.sources[${index}]`, message: 'Source must be a string', value: source });
      }
    });
  }

  // Validate lastUpdated
  if (!r.lastUpdated || typeof r.lastUpdated !== 'string') {
    errors.push({ path: `${path}.lastUpdated`, message: 'LastUpdated is required and must be a string' });
  } else if (!isValidIsoDate(r.lastUpdated)) {
    errors.push({ path: `${path}.lastUpdated`, message: 'LastUpdated must be a valid ISO 8601 date string', value: r.lastUpdated });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate a complete merged TLD database
 */
export function validateMergedTldDatabase(
  database: unknown
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: string[] = [];

  if (!database || typeof database !== 'object') {
    return {
      valid: false,
      errors: [{ path: 'database', message: 'Database must be an object' }],
      warnings,
    };
  }

  const db = database as any;

  // Validate metadata
  if (!db.meta || typeof db.meta !== 'object') {
    errors.push({ path: 'database.meta', message: 'Metadata is required and must be an object' });
  } else {
    const meta = db.meta;
    
    if (typeof meta.schemaVersion !== 'number') {
      errors.push({ path: 'database.meta.schemaVersion', message: 'Schema version must be a number' });
    }
    
    if (!meta.generatedAt || typeof meta.generatedAt !== 'string' || !isValidIsoDate(meta.generatedAt)) {
      errors.push({ path: 'database.meta.generatedAt', message: 'Generated at must be a valid ISO 8601 date string' });
    }
    
    if (typeof meta.totalTlds !== 'number' || meta.totalTlds < 0) {
      errors.push({ path: 'database.meta.totalTlds', message: 'Total TLDs must be a non-negative number' });
    }
  }

  // Validate TLD records
  if (!db.tlds || typeof db.tlds !== 'object') {
    errors.push({ path: 'database.tlds', message: 'TLDs must be an object' });
  } else {
    const tlds = db.tlds;
    const tldCount = Object.keys(tlds).length;
    
    if (db.meta && db.meta.totalTlds !== undefined && db.meta.totalTlds !== tldCount) {
      warnings.push(`Metadata total TLDs (${db.meta.totalTlds}) doesn't match actual count (${tldCount})`);
    }
    
    Object.entries(tlds).forEach(([tldKey, record]) => {
      const recordResult = validateEnrichedTldRecord(record, `database.tlds[${tldKey}]`);
      errors.push(...recordResult.errors);
      warnings.push(...recordResult.warnings);
      
      // Ensure key matches record TLD
      if (record && typeof record === 'object' && (record as any).tld !== tldKey) {
        warnings.push(`TLD key '${tldKey}' doesn't match record TLD '${(record as any).tld}'`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Parse and validate a merged TLD database from JSON
 */
export function safeParseMergedTldDatabase(jsonData: string): {
  success: boolean;
  data?: any;
  validation?: ValidationResult;
  parseError?: Error;
} {
  try {
    const parsed = JSON.parse(jsonData);
    const validation = validateMergedTldDatabase(parsed);
    
    return {
      success: validation.valid,
      data: validation.valid ? parsed : undefined,
      validation,
    };
  } catch (error) {
    return {
      success: false,
      parseError: error instanceof Error ? error : new Error(String(error)),
    };
  }
}