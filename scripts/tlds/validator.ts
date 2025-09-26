/**
 * TLD Data Validation and Integrity Checks
 * 
 * This module provides comprehensive validation for TLD merge data,
 * including schema validation, endpoint validation, and integrity checks.
 */

import {
  validateMergedTldDatabase,
  ValidationResult as BaseValidationResult,
  ValidationError as BaseValidationError
} from '../../src/tlds/validation.js';

import { MergedTldDatabase, EnrichedTldRecord, EnrichedTldService } from './classifyMerge.js';
import { TldServiceCandidate } from './scoring.js';

/**
 * Enhanced validation error details
 */
export interface ValidationError {
  type: 'schema' | 'endpoint' | 'integrity' | 'logic';
  severity: 'error' | 'warning';
  message: string;
  path?: string;
  value?: unknown;
  suggestion?: string;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  summary: {
    totalErrors: number;
    totalWarnings: number;
    validTlds: number;
    invalidTlds: number;
  };
}

/**
 * Main validator class
 */
export class TldValidator {
  private errors: ValidationError[] = [];
  private warnings: ValidationError[] = [];

  /**
   * Validate a complete merged TLD database
   */
  validate(merged: MergedTldDatabase): ValidationResult {
    this.errors = [];
    this.warnings = [];

    // Use the comprehensive validation system first
    const baseValidation = validateMergedTldDatabase(merged);
    
    // Convert base validation errors to our enhanced format
    for (const error of baseValidation.errors) {
      // Categorize errors based on message content
      let errorType: ValidationError['type'] = 'schema';
      if (error.message.includes('hostname') || error.message.includes('Host') || error.message.includes('URL') || error.message.includes('endpoint') || error.message.includes('port')) {
        errorType = 'endpoint';
      } else if (error.path?.includes('totalTlds') || error.path?.includes('totalServices')) {
        errorType = 'integrity';
      }
      
      this.errors.push({
        type: errorType,
        severity: 'error',
        message: error.message,
        path: error.path,
        value: error.value,
      });
    }
    
    // Convert base validation warnings
    for (const warning of baseValidation.warnings) {
      this.warnings.push({
        type: 'schema',
        severity: 'warning',
        message: warning,
        path: undefined,
      });
    }

    // Perform additional advanced validations
    let validTlds = 0;
    let invalidTlds = 0;

    for (const [tld, record] of Object.entries(merged.tlds)) {
      const recordValid = this.performAdvancedTldValidation(tld, record);
      if (recordValid) {
        validTlds++;
      } else {
        invalidTlds++;
      }
    }

    // Cross-validation checks
    this.validateCrossReferences(merged);

    return {
      valid: this.errors.length === 0,
      errors: this.errors.filter(e => e.severity === 'error'),
      warnings: this.warnings.filter(e => e.severity === 'warning'),
      summary: {
        totalErrors: this.errors.filter(e => e.severity === 'error').length,
        totalWarnings: this.errors.filter(e => e.severity === 'warning').length,
        validTlds,
        invalidTlds,
      },
    };
  }

  /**
   * Perform advanced TLD validation beyond basic schema checks
   */
  private performAdvancedTldValidation(tld: string, record: EnrichedTldRecord): boolean {
    let isValid = true;
    const basePath = `tlds.${tld}`;

    // Advanced service validation
    for (let i = 0; i < record.services.length; i++) {
      const service = record.services[i];
      if (!this.validateAdvancedService(service, `${basePath}.services[${i}]`)) {
        isValid = false;
      }
    }

    // Check for duplicate protocols
    const protocols = record.services.map(s => s.protocol);
    const uniqueProtocols = new Set(protocols);
    if (protocols.length !== uniqueProtocols.size) {
      this.addWarning('logic', 'Duplicate service protocols detected', `${basePath}.services`);
    }

    // Validate candidate consistency across services
    this.validateCandidateConsistency(record, basePath);

    return isValid;
  }

  /**
   * Validate an advanced service beyond basic schema checks
   */
  private validateAdvancedService(service: EnrichedTldService, basePath: string): boolean {
    let isValid = true;

    // Check that selected candidate is actually in candidates array
    const selectedFound = service.candidates.some(c => this.candidatesEqual(c, service.selected));
    if (!selectedFound) {
      this.addError('logic', 'Selected candidate not found in candidates array', `${basePath}.selected`);
      isValid = false;
    }

    // Check candidate ordering (should be sorted by priority)
    for (let i = 1; i < service.candidates.length; i++) {
      const prev = service.candidates[i - 1];
      const curr = service.candidates[i];
      
      if (prev.sourcePriority < curr.sourcePriority) {
        this.addWarning('logic', 'Candidates not sorted by source priority', `${basePath}.candidates`);
        break;
      }
    }

    // Check for duplicate candidates
    const seenEndpoints = new Set<string>();
    for (let i = 0; i < service.candidates.length; i++) {
      const candidate = service.candidates[i];
      const endpointKey = typeof candidate.endpoint === 'string' 
        ? candidate.endpoint 
        : `${candidate.endpoint.host}:${candidate.endpoint.port || 43}`;
      
      if (seenEndpoints.has(endpointKey)) {
        this.addWarning('logic', `Duplicate endpoint in candidates: ${endpointKey}`, `${basePath}.candidates[${i}]`);
      }
      seenEndpoints.add(endpointKey);
    }

    // Validate conflict info consistency
    if (service.conflictInfo) {
      if (service.conflictInfo.hasConflict && service.candidates.length <= 1) {
        this.addError('logic', 'Conflict reported but only one candidate available', `${basePath}.conflictInfo`);
        isValid = false;
      }
      
      if (!service.conflictInfo.hasConflict && service.conflictInfo.conflictType !== 'none') {
        this.addWarning('logic', 'Conflict type specified but hasConflict is false', `${basePath}.conflictInfo`);
      }
    }

    return isValid;
  }

  /**
   * Validate candidate consistency across services
   */
  private validateCandidateConsistency(record: EnrichedTldRecord, basePath: string): void {
    // Check for candidates that appear in multiple services but with different data
    const allCandidates: Array<{service: number, candidate: TldServiceCandidate}> = [];
    
    record.services.forEach((service, serviceIndex) => {
      service.candidates.forEach(candidate => {
        allCandidates.push({ service: serviceIndex, candidate });
      });
    });

    // Group by endpoint
    const endpointGroups = new Map<string, Array<{service: number, candidate: TldServiceCandidate}>>();
    
    for (const item of allCandidates) {
      const endpointKey = typeof item.candidate.endpoint === 'string'
        ? item.candidate.endpoint
        : `${item.candidate.endpoint.host}:${item.candidate.endpoint.port || 43}`;
      
      if (!endpointGroups.has(endpointKey)) {
        endpointGroups.set(endpointKey, []);
      }
      endpointGroups.get(endpointKey)!.push(item);
    }

    // Check for inconsistencies in same endpoint across services
    for (const [endpoint, items] of endpointGroups) {
      if (items.length > 1) {
        const firstCandidate = items[0].candidate;
        
        for (let i = 1; i < items.length; i++) {
          const otherCandidate = items[i].candidate;
          
          if (firstCandidate.source !== otherCandidate.source) {
            this.addWarning('logic', 
              `Endpoint ${endpoint} has different sources across services: ${firstCandidate.source} vs ${otherCandidate.source}`,
              `${basePath}.services`
            );
          }
          
          if (Math.abs(firstCandidate.sourcePriority - otherCandidate.sourcePriority) > 0.001) {
            this.addWarning('logic',
              `Endpoint ${endpoint} has different source priorities across services`,
              `${basePath}.services`
            );
          }
        }
      }
    }
  }

  /**
   * Validate a service candidate (kept for backwards reference - replaced by schema validation)
   */
  private validateCandidate(candidate: TldServiceCandidate, basePath: string): boolean {
    let isValid = true;

    if (!candidate) {
      this.addError('schema', 'Missing candidate object', basePath);
      return false;
    }

    // Endpoint validation
    if (!candidate.endpoint) {
      this.addError('schema', 'Missing endpoint', `${basePath}.endpoint`);
      isValid = false;
    } else {
      if (typeof candidate.endpoint === 'string') {
        // RDAP URL validation
        if (!this.isValidRdapUrl(candidate.endpoint)) {
          this.addError('endpoint', 'Invalid RDAP URL format', `${basePath}.endpoint`, candidate.endpoint);
          isValid = false;
        }
      } else if (typeof candidate.endpoint === 'object') {
        // WHOIS endpoint validation
        if (!candidate.endpoint.host || typeof candidate.endpoint.host !== 'string') {
          this.addError('schema', 'Missing or invalid WHOIS host', `${basePath}.endpoint.host`);
          isValid = false;
        } else if (!this.isValidHostname(candidate.endpoint.host)) {
          this.addError('endpoint', 'Invalid hostname format', `${basePath}.endpoint.host`, candidate.endpoint.host);
          isValid = false;
        }

        if (candidate.endpoint.port !== undefined) {
          if (!this.isValidPort(candidate.endpoint.port)) {
            this.addError('endpoint', 'Invalid port number', `${basePath}.endpoint.port`, candidate.endpoint.port);
            isValid = false;
          }
        }
      } else {
        this.addError('schema', 'Endpoint must be string (RDAP URL) or object (WHOIS)', `${basePath}.endpoint`);
        isValid = false;
      }
    }

    // Source validation
    if (!candidate.source || !['manual', 'iana', 'rdap', 'community'].includes(candidate.source)) {
      this.addError('schema', 'Invalid source origin', `${basePath}.source`, candidate.source);
      isValid = false;
    }

    // Priority and reliability
    if (typeof candidate.sourcePriority !== 'number' || candidate.sourcePriority < 0 || candidate.sourcePriority > 1) {
      this.addError('schema', 'Source priority must be number between 0 and 1', `${basePath}.sourcePriority`, candidate.sourcePriority);
      isValid = false;
    }

    if (typeof candidate.reliability !== 'number' || candidate.reliability < 0 || candidate.reliability > 1) {
      this.addError('schema', 'Reliability must be number between 0 and 1', `${basePath}.reliability`, candidate.reliability);
      isValid = false;
    }

    // Optional verification fields
    if (candidate.verified !== undefined && typeof candidate.verified !== 'boolean') {
      this.addError('schema', 'Verified field must be boolean', `${basePath}.verified`, candidate.verified);
      isValid = false;
    }

    if (candidate.lastVerified !== undefined) {
      if (!this.isValidISODate(candidate.lastVerified)) {
        this.addError('schema', 'Invalid lastVerified date format', `${basePath}.lastVerified`, candidate.lastVerified);
        isValid = false;
      }
    }

    return isValid;
  }

  /**
   * Cross-reference validation
   */
  private validateCrossReferences(merged: MergedTldDatabase): void {
    // Check metadata counts against actual data
    const actualTldCount = Object.keys(merged.tlds).length;
    if (merged.meta.totalTlds !== actualTldCount) {
      this.addError('integrity', `Metadata TLD count mismatch: ${merged.meta.totalTlds} vs ${actualTldCount}`, 'meta.totalTlds');
    }

    const actualServiceCount = Object.values(merged.tlds).reduce((sum, record) => sum + record.services.length, 0);
    if (merged.meta.totalServices !== actualServiceCount) {
      this.addError('integrity', `Metadata service count mismatch: ${merged.meta.totalServices} vs ${actualServiceCount}`, 'meta.totalServices');
    }

    // Check for duplicate service IDs
    const serviceIds = new Set<string>();
    for (const [tld, record] of Object.entries(merged.tlds)) {
      for (const service of record.services) {
        if (serviceIds.has(service.id)) {
          this.addError('integrity', `Duplicate service ID: ${service.id}`, `tlds.${tld}`);
        }
        serviceIds.add(service.id);
      }
    }

    // Validate protocol coverage counts
    const protocolCounts = { whois: 0, rdap: 0, http: 0 };
    for (const record of Object.values(merged.tlds)) {
      for (const service of record.services) {
        protocolCounts[service.protocol as keyof typeof protocolCounts]++;
      }
    }

    if (merged.meta.perProtocolCoverage.whois !== protocolCounts.whois) {
      this.addWarning('integrity', `WHOIS coverage count mismatch: ${merged.meta.perProtocolCoverage.whois} vs ${protocolCounts.whois}`, 'meta.perProtocolCoverage.whois');
    }

    if (merged.meta.perProtocolCoverage.rdap !== protocolCounts.rdap) {
      this.addWarning('integrity', `RDAP coverage count mismatch: ${merged.meta.perProtocolCoverage.rdap} vs ${protocolCounts.rdap}`, 'meta.perProtocolCoverage.rdap');
    }
  }

  // Helper validation methods

  private isValidTld(tld: string): boolean {
    return typeof tld === 'string' && /^[a-z0-9.-]+$/.test(tld) && tld.length > 0;
  }

  private isValidHostname(hostname: string): boolean {
    if (!hostname || hostname.length > 253) return false;
    
    // Basic hostname validation - alphanumeric, hyphens, dots
    return /^[a-z0-9.-]+$/i.test(hostname) && 
           !hostname.startsWith('-') && 
           !hostname.endsWith('-') &&
           !hostname.startsWith('.') &&
           !hostname.endsWith('.');
  }

  private isValidPort(port: number): boolean {
    return Number.isInteger(port) && port > 0 && port <= 65535;
  }

  private isValidRdapUrl(url: string): boolean {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && parsed.hostname.length > 0;
    } catch {
      return false;
    }
  }

  private isValidISODate(dateString: string): boolean {
    try {
      const date = new Date(dateString);
      return !isNaN(date.getTime()) && dateString === date.toISOString();
    } catch {
      return false;
    }
  }

  private candidatesEqual(a: TldServiceCandidate, b: TldServiceCandidate): boolean {
    // Simple equality check for endpoint and source
    const endpointEqual = typeof a.endpoint === 'string' && typeof b.endpoint === 'string' 
      ? a.endpoint === b.endpoint
      : typeof a.endpoint === 'object' && typeof b.endpoint === 'object'
        ? a.endpoint.host === b.endpoint.host && (a.endpoint.port || 43) === (b.endpoint.port || 43)
        : false;
    
    return endpointEqual && a.source === b.source;
  }

  private addError(type: ValidationError['type'], message: string, path?: string, value?: unknown, suggestion?: string): void {
    this.errors.push({
      type,
      severity: 'error',
      message,
      path,
      value,
      suggestion,
    });
  }

  private addWarning(type: ValidationError['type'], message: string, path?: string, value?: unknown, suggestion?: string): void {
    this.warnings.push({
      type,
      severity: 'warning',
      message,
      path,
      value,
      suggestion,
    });
  }
}

/**
 * Convenience function to validate merged TLD database
 */
export function validateTldDatabase(merged: MergedTldDatabase): ValidationResult {
  const validator = new TldValidator();
  return validator.validate(merged);
}