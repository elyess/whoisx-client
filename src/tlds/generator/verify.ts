/**
 * Service Verification and Reliability Scoring
 * 
 * Optional connectivity testing and metadata enrichment for TLD services.
 * Controlled by command-line flags to avoid long network runs by default.
 */

import { Socket } from 'net';

import type { TldServer, TldService, VerificationStatus, RdapMetadata } from '../schema.js';

import { fetchWithCache, type FetchOptions } from './fetch.js';

/**
 * Verification options
 */
export interface VerificationOptions {
  /** Whether to perform RDAP endpoint verification */
  verifyRdap?: boolean;
  
  /** Whether to perform WHOIS server connectivity tests */
  verifyWhois?: boolean;
  
  /** Maximum concurrent verification requests */
  maxConcurrency?: number;
  
  /** Timeout for individual verification requests (ms) */
  timeoutMs?: number;
  
  /** Maximum number of retry attempts for failed verifications */
  maxRetries?: number;
  
  /** Whether to enrich RDAP metadata during verification */
  enrichMetadata?: boolean;
  
  /** Whether to include verification details in service notes */
  includeVerificationNotes?: boolean;
}

const DEFAULT_VERIFICATION_OPTIONS: Required<VerificationOptions> = {
  verifyRdap: true,
  verifyWhois: true,
  maxConcurrency: 10,
  timeoutMs: 5000,
  maxRetries: 2,
  enrichMetadata: true,
  includeVerificationNotes: false,
};

/**
 * Verification result
 */
interface VerificationResult {
  status: VerificationStatus;
  reliabilityAdjustment: number; // -0.5 to +0.5
  verifiedAt: string;
  errorMessage?: string;
  enrichedMetadata: Partial<RdapMetadata>;
  notes: string;
}

/**
 * Verification statistics
 */
export interface VerificationStats {
  totalServices: number;
  verified: number;
  unreachable: number;
  deprecated: number;
  skipped: number;
  rdapVerified: number;
  whoisVerified: number;
  verificationTime: number;
  errors: string[];
}

/**
 * Verify TLD services with connectivity testing and metadata enrichment
 */
export async function verifyTldServices(
  tlds: Map<string, TldServer>,
  options: VerificationOptions = {}
): Promise<{ verified: Map<string, TldServer>; stats: VerificationStats }> {
  const opts = { ...DEFAULT_VERIFICATION_OPTIONS, ...options };
  const stats: VerificationStats = {
    totalServices: 0,
    verified: 0,
    unreachable: 0,
    deprecated: 0,
    skipped: 0,
    rdapVerified: 0,
    whoisVerified: 0,
    verificationTime: 0,
    errors: [],
  };
  
  const startTime = Date.now();
  const verified = new Map<string, TldServer>();
  
  // Collect all services that need verification
  const servicesToVerify: Array<{ tld: string; service: TldService; index: number }> = [];
  
  for (const [tldName, tld] of tlds) {
    stats.totalServices += tld.services.length;
    
    for (const [index, service] of tld.services.entries()) {
      if (shouldVerifyService(service, opts)) {
        servicesToVerify.push({ tld: tldName, service, index });
      } else {
        stats.skipped++;
      }
    }
  }
  
  // Perform verification with concurrency control
  const results = await verifyServicesWithConcurrency(servicesToVerify, opts, stats);
  
  // Apply verification results to TLD data
  for (const [tldName, tld] of tlds) {
    const updatedServices = [...tld.services];
    
    for (const [index, service] of tld.services.entries()) {
      const resultKey = `${tldName}:${index}`;
      const result = results.get(resultKey);
      
      if (result) {
        updatedServices[index] = applyVerificationResult(service, result, opts);
      }
    }
    
    verified.set(tldName, {
      ...tld,
      services: updatedServices,
      lastUpdated: new Date().toISOString(),
    });
  }
  
  stats.verificationTime = Date.now() - startTime;
  
  return { verified, stats };
}

/**
 * Check if a service should be verified
 */
function shouldVerifyService(service: TldService, options: Required<VerificationOptions>): boolean {
  // Skip if already verified recently (within 24 hours)
  if (service.source.verifiedAt) {
    const verifiedTime = new Date(service.source.verifiedAt).getTime();
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    if (verifiedTime > dayAgo && service.status === 'verified') {
      return false;
    }
  }
  
  // Skip deprecated services unless explicitly requested
  if (service.status === 'deprecated') {
    return false;
  }
  
  // Check protocol-specific verification settings
  if (service.protocol === 'rdap' && !options.verifyRdap) {
    return false;
  }
  
  if (service.protocol === 'whois' && !options.verifyWhois) {
    return false;
  }
  
  return true;
}

/**
 * Verify services with concurrency control
 */
async function verifyServicesWithConcurrency(
  services: Array<{ tld: string; service: TldService; index: number }>,
  options: Required<VerificationOptions>,
  stats: VerificationStats
): Promise<Map<string, VerificationResult>> {
  const results = new Map<string, VerificationResult>();
  const semaphore = new Semaphore(options.maxConcurrency);
  
  const verificationPromises = services.map(async ({ tld, service, index }) => {
    const resultKey = `${tld}:${index}`;
    
    try {
      await semaphore.acquire();
      const result = await verifyService(service, options);
      results.set(resultKey, result);
      
      // Update stats
      switch (result.status) {
        case 'verified':
          stats.verified++;
          if (service.protocol === 'rdap') stats.rdapVerified++;
          if (service.protocol === 'whois') stats.whoisVerified++;
          break;
        case 'unreachable':
          stats.unreachable++;
          break;
        case 'deprecated':
          stats.deprecated++;
          break;
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      stats.errors.push(`${tld}/${service.id}: ${errorMessage}`);
      
      results.set(resultKey, {
        status: 'unreachable',
        reliabilityAdjustment: -0.5,
        verifiedAt: new Date().toISOString(),
        errorMessage,
        enrichedMetadata: {},
        notes: errorMessage || 'Service unreachable during verification'
      });
      stats.unreachable++;
      
    } finally {
      semaphore.release();
    }
  });
  
  await Promise.all(verificationPromises);
  return results;
}

/**
 * Verify a single service
 */
async function verifyService(
  service: TldService,
  options: Required<VerificationOptions>
): Promise<VerificationResult> {
  const verifiedAt = new Date().toISOString();
  
  try {
    switch (service.protocol) {
      case 'rdap':
        return await verifyRdapService(service, options, verifiedAt);
      
      case 'whois':
        return await verifyWhoisService(service, options, verifiedAt);
      
      case 'http':
        return await verifyHttpService(service, options, verifiedAt);
      
      default:
        return {
          status: 'unknown',
          reliabilityAdjustment: 0,
          verifiedAt,
          notes: `Unsupported protocol: ${service.protocol}`,
          enrichedMetadata: {},
        };
    }
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    return {
      status: 'unreachable',
      reliabilityAdjustment: -0.3,
      verifiedAt,
        errorMessage,
        enrichedMetadata: {},
        notes: errorMessage || '',
    };
  }
}

/**
 * Verify RDAP service
 */
async function verifyRdapService(
  service: TldService,
  options: Required<VerificationOptions>,
  verifiedAt: string
): Promise<VerificationResult> {
  const baseUrl = service.host.startsWith('http') ? service.host : `https://${service.host}`;
  
  // Test base URL
  const baseResponse = await fetchWithCache(baseUrl, {
    timeout: options.timeoutMs,
    maxRetries: options.maxRetries,
    headers: {
      'Accept': 'application/rdap+json, application/json',
      'User-Agent': 'whoisx-client/verification',
    },
    useCache: false, // Don't cache verification requests
  });
  
  if (baseResponse.status < 200 || baseResponse.status >= 300) {
    throw new Error(`RDAP base URL returned ${baseResponse.status}`);
  }
  
  const enrichedMetadata: Partial<RdapMetadata> = {};
  const notes: string[] = [];
  
  // Enrich metadata if requested
  if (options.enrichMetadata) {
    try {
      const data = JSON.parse(baseResponse.data);
      
      // Validate RDAP conformance
      if (data.rdapConformance && Array.isArray(data.rdapConformance)) {
        enrichedMetadata.rdapConformance = data.rdapConformance;
        notes.push(`RDAP conformance: ${data.rdapConformance.join(', ')}`);
      }
      
      // Extract notices
      if (data.notices && Array.isArray(data.notices)) {
        enrichedMetadata.notices = data.notices.map((notice: any) => 
          typeof notice === 'string' ? notice : notice.title || notice.description || JSON.stringify(notice)
        );
      }
      
      // Extract terms of service
      if (data.links && Array.isArray(data.links)) {
        const tosLink = data.links.find((link: any) => 
          link.rel === 'terms-of-service' || 
          link.type === 'text/html' && link.href?.includes('terms')
        );
        if (tosLink?.href) {
          enrichedMetadata.termsOfServiceUrl = tosLink.href;
        }
      }
      
      // Test help URLs if present
      if (service.rdap?.helpUrls?.length) {
        const validHelpUrls: string[] = [];
        
        for (const helpUrl of service.rdap.helpUrls.slice(0, 3)) { // Test max 3 help URLs
          try {
            const helpResponse = await fetchWithCache(helpUrl, {
              timeout: Math.min(options.timeoutMs, 3000), // Shorter timeout for help URLs
              maxRetries: 1,
              useCache: false,
            });
            
            if (helpResponse.status >= 200 && helpResponse.status < 300) {
              validHelpUrls.push(helpUrl);
            }
          } catch {
            // Ignore help URL failures
          }
        }
        
        if (validHelpUrls.length > 0) {
          enrichedMetadata.helpUrls = validHelpUrls;
          notes.push(`${validHelpUrls.length} help URLs verified`);
        }
      }
      
    } catch (error) {
      // Metadata enrichment failures are non-fatal
      notes.push(`Metadata enrichment failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  return {
    status: 'verified',
    reliabilityAdjustment: 0.1,
    verifiedAt,
    enrichedMetadata: Object.keys(enrichedMetadata).length > 0 ? enrichedMetadata : {},
    notes: options.includeVerificationNotes && notes.length > 0 ? notes.join('; ') : '',
  };
}

/**
 * Verify WHOIS service
 */
async function verifyWhoisService(
  service: TldService,
  options: Required<VerificationOptions>,
  verifiedAt: string
): Promise<VerificationResult> {
  const host = service.host;
  const port = service.port || 43;
  
  return new Promise<VerificationResult>((resolve, reject) => {
    const socket = new Socket();
    const timeout = setTimeout(() => {
      socket.destroy();
      reject(new Error(`WHOIS connection timeout after ${options.timeoutMs}ms`));
    }, options.timeoutMs);
    
    socket.connect(port, host, () => {
      clearTimeout(timeout);
      
      // Try to read banner/greeting
      let banner = '';
      const bannerTimeout = setTimeout(() => {
        socket.end();
        resolve({
          status: 'verified',
          reliabilityAdjustment: 0.05,
          verifiedAt,
          notes: options.includeVerificationNotes ? `Connected to ${host}:${port}` : '',
          enrichedMetadata: {},
        });
      }, 1000); // Wait 1 second for banner
      
      socket.on('data', (data) => {
        banner += data.toString();
        if (banner.length > 500) { // Limit banner size
          clearTimeout(bannerTimeout);
          socket.end();
          
          const hasGreeting = banner.toLowerCase().includes('whois') || 
                             banner.includes('%') || 
                             banner.includes('Welcome') ||
                             banner.includes('ready');
          
          resolve({
            status: 'verified',
            reliabilityAdjustment: hasGreeting ? 0.1 : 0.05,
            verifiedAt,
            notes: options.includeVerificationNotes ? 
              `Connected to ${host}:${port}${hasGreeting ? ' with greeting' : ''}` : '',
            enrichedMetadata: {},
          });
        }
      });
      
      socket.on('error', (error) => {
        clearTimeout(bannerTimeout);
        reject(new Error(`WHOIS socket error: ${error.message}`));
      });
    });
    
    socket.on('error', (error) => {
      clearTimeout(timeout);
      reject(new Error(`WHOIS connection failed: ${error.message}`));
    });
  });
}

/**
 * Verify HTTP service
 */
async function verifyHttpService(
  service: TldService,
  options: Required<VerificationOptions>,
  verifiedAt: string
): Promise<VerificationResult> {
  const url = service.host.startsWith('http') ? service.host : `https://${service.host}`;
  
  const response = await fetchWithCache(url, {
    timeout: options.timeoutMs,
    maxRetries: options.maxRetries,
    headers: {
      'User-Agent': 'whoisx-client/verification',
    },
    useCache: false,
  });
  
  if (response.status < 200 || response.status >= 300) {
    throw new Error(`HTTP service returned ${response.status}`);
  }
  
  return {
    status: 'verified',
    reliabilityAdjustment: 0.05,
    verifiedAt,
    notes: options.includeVerificationNotes ? `HTTP ${response.status} OK` : '',
    enrichedMetadata: {},
  };
}

/**
 * Apply verification result to service
 */
function applyVerificationResult(
  service: TldService,
  result: VerificationResult,
  options: Required<VerificationOptions>
): TldService {
  // Calculate new reliability score
  const currentScore = service.source.reliabilityScore;
  const newScore = Math.max(0, Math.min(1, currentScore + result.reliabilityAdjustment));
  
  // Merge enriched RDAP metadata
  const updatedService = { ...service };
  
  if (result.enrichedMetadata && service.protocol === 'rdap') {
    updatedService.rdap = {
      baseUrl: service.rdap?.baseUrl || service.host,
      rdapConformance: [],
      helpUrls: [],
      notices: [],
      ...service.rdap,
      ...result.enrichedMetadata,
    };
  }
  
  // Update source information
  updatedService.source = {
    ...service.source,
    verifiedAt: result.verifiedAt,
    reliabilityScore: newScore,
    notes: result.notes ? 
      (service.source.notes ? `${service.source.notes}; ${result.notes}` : result.notes) :
      service.source.notes || '',
  };
  
  // Update service status
  updatedService.status = result.status;
  
  return updatedService;
}

/**
 * Simple semaphore for concurrency control
 */
class Semaphore {
  private permits: number;
  private waiting: Array<() => void> = [];
  
  constructor(permits: number) {
    this.permits = permits;
  }
  
  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return Promise.resolve();
    }
    
    return new Promise<void>((resolve) => {
      this.waiting.push(resolve);
    });
  }
  
  release(): void {
    this.permits++;
    if (this.waiting.length > 0) {
      const resolve = this.waiting.shift()!;
      this.permits--;
      resolve();
    }
  }
}

/**
 * Batch verify services by TLD for efficiency
 */
export async function batchVerifyByTld(
  tlds: Map<string, TldServer>,
  batchSize: number = 50,
  options: VerificationOptions = {}
): Promise<{ verified: Map<string, TldServer>; stats: VerificationStats }> {
  const tldEntries = Array.from(tlds.entries());
  const totalBatches = Math.ceil(tldEntries.length / batchSize);
  
  const aggregateStats: VerificationStats = {
    totalServices: 0,
    verified: 0,
    unreachable: 0,
    deprecated: 0,
    skipped: 0,
    rdapVerified: 0,
    whoisVerified: 0,
    verificationTime: 0,
    errors: [],
  };
  
  const verified = new Map<string, TldServer>();
  
  console.log(`Verifying ${tldEntries.length} TLDs in ${totalBatches} batches...`);
  
  for (let i = 0; i < totalBatches; i++) {
    const startIdx = i * batchSize;
    const endIdx = Math.min(startIdx + batchSize, tldEntries.length);
    const batchEntries = tldEntries.slice(startIdx, endIdx);
    
    console.log(`Processing batch ${i + 1}/${totalBatches} (${batchEntries.length} TLDs)...`);
    
    const batchMap = new Map(batchEntries);
    const { verified: batchVerified, stats: batchStats } = await verifyTldServices(batchMap, options);
    
    // Merge results
    for (const [tld, tldServer] of batchVerified) {
      verified.set(tld, tldServer);
    }
    
    // Aggregate stats
    aggregateStats.totalServices += batchStats.totalServices;
    aggregateStats.verified += batchStats.verified;
    aggregateStats.unreachable += batchStats.unreachable;
    aggregateStats.deprecated += batchStats.deprecated;
    aggregateStats.skipped += batchStats.skipped;
    aggregateStats.rdapVerified += batchStats.rdapVerified;
    aggregateStats.whoisVerified += batchStats.whoisVerified;
    aggregateStats.verificationTime += batchStats.verificationTime;
    aggregateStats.errors.push(...batchStats.errors);
  }
  
  return { verified, stats: aggregateStats };
}

/**
 * Get verification summary
 */
export function getVerificationSummary(stats: VerificationStats): string {
  const total = stats.totalServices;
  const verificationRate = total > 0 ? ((stats.verified / total) * 100).toFixed(1) : '0.0';
  
  return [
    `Verification completed in ${(stats.verificationTime / 1000).toFixed(1)}s`,
    `Total services: ${total}`,
    `✅ Verified: ${stats.verified} (${verificationRate}%)`,
    `❌ Unreachable: ${stats.unreachable}`,
    `⏭️  Skipped: ${stats.skipped}`,
    `🌐 RDAP verified: ${stats.rdapVerified}`,
    `📞 WHOIS verified: ${stats.whoisVerified}`,
    stats.errors.length > 0 ? `⚠️  Errors: ${stats.errors.length}` : '',
  ].filter(Boolean).join('\n');
}