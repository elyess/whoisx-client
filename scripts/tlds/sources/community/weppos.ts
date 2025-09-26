/**
 * Weppos WHOIS Dataset Parser
 * 
 * Parses WHOIS server data from the weppos/whois community project.
 * Source: https://github.com/weppos/whois
 */

import { join } from 'path';

import { fetchWithCacheEnvelope } from '../../../../src/tlds/generator/fetch.js';
import {
  DEFAULT_RETRY_POLICY,
  DEFAULT_TIMEOUT_MS,
  DEFAULT_WHOIS_PORT,
  SOURCE_PRIORITIES,
  INITIAL_RELIABILITY_SCORES
} from '../../../../src/tlds/schema.js';
import { validateHostnameOrHostPort, validateTld } from '../../utils/hostname.js';

import type { 
  CommunitySource, 
  CommunityRawPayload,
  CommunityFetchOptions,
  ParsedCommunityEntry,
  ParseContext,
  TldService,
  SourceInfo,
} from './types.js';

// Constants
const WEPPOS_DATA_URL = 'https://raw.githubusercontent.com/weppos/whois/master/data/tld.json';
const CACHE_PATH = join(process.cwd(), 'scripts/.cache/community/weppos.json');

/**
 * Raw Weppos TLD entry structure
 */
interface WepposEntry {
  host?: string;
  adapter?: string;
  _type?: string;
}

/**
 * Raw Weppos file structure  
 */
interface WepposFile {
  [tld: string]: WepposEntry | {
    schema?: string;
    updated?: string;
  };
}

/**
 * Create the Weppos community source implementation
 */
export function createWepposSource(): CommunitySource {
  return {
    id: 'weppos',
    label: 'Weppos WHOIS dataset',
    homepage: 'https://github.com/weppos/whois',
    dataUrl: WEPPOS_DATA_URL,
    
    async fetch(options: CommunityFetchOptions = {}): Promise<CommunityRawPayload> {
      const envelope = await fetchWithCacheEnvelope(WEPPOS_DATA_URL, {
        cachePath: CACHE_PATH,
        offline: options.offline || false,
        forceRefresh: options.forceRefresh || false,
        responseType: 'json',
        timeout: options.timeout || 30000,
        headers: {
          'Accept': 'application/json',
        },
      });
      
      return envelope.body;
    },
    
    async parse(payload: CommunityRawPayload, context: ParseContext): Promise<ParsedCommunityEntry[]> {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        context.warningsCollector.addWarning({
          category: 'unknown-format',
          message: 'Invalid payload format: expected JSON object',
          data: { type: typeof payload, isArray: Array.isArray(payload) }
        }, context.sourceId);
        return [];
      }
      
      const wepposFile = payload as WepposFile;
      const results: ParsedCommunityEntry[] = [];
      
      for (const [tld, entry] of Object.entries(wepposFile)) {
        // Skip metadata entries
        if (tld === '_' || !entry || typeof entry !== 'object') {
          continue;
        }
        
        // Skip entries without host information
        const wepposEntry = entry as WepposEntry;
        if (!wepposEntry.host) {
          // Only warn if this looks like it should have a host (not adapter: 'none')
          if (wepposEntry.adapter !== 'none') {
            context.warningsCollector.addWarning({
              category: 'empty-service',
              message: 'Entry missing host field',
              tld,
              data: wepposEntry
            }, context.sourceId);
          }
          continue;
        }
        
        // Validate TLD
        const tldValidation = validateTld(tld);
        if (!tldValidation.valid) {
          context.warningsCollector.addWarning({
            category: 'invalid-tld',
            message: `Invalid TLD: ${tldValidation.reasons.join(', ')}`,
            tld,
            data: { originalTld: tld }
          }, context.sourceId);
          continue;
        }
        
        // Validate hostname
        const hostnameValidation = validateHostnameOrHostPort(wepposEntry.host);
        if (!hostnameValidation.valid) {
          context.warningsCollector.addWarning({
            category: 'invalid-hostname',
            message: `Invalid hostname: ${hostnameValidation.reasons.join(', ')}`,
            tld: tldValidation.normalizedTld,
            data: { originalHost: wepposEntry.host }
          }, context.sourceId);
          continue;
        }
        
        // Check if normalization occurred
        if (wepposEntry.host !== hostnameValidation.normalizedHost) {
          context.warningsCollector.addWarning({
            category: 'normalization',
            message: `Host normalized from "${wepposEntry.host}" to "${hostnameValidation.normalizedHost}"`,
            tld: tldValidation.normalizedTld
          }, context.sourceId);
        }
        
        // Create source info
        const sourceInfo: SourceInfo = {
          origin: 'community',
          priority: SOURCE_PRIORITIES.community,
          retrievedAt: context.fetchedAt,
          verificationStatus: 'unknown',
          reliabilityScore: INITIAL_RELIABILITY_SCORES.community,
          sourceUrl: context.sourceUrl,
          notes: `Parsed from weppos/whois dataset${wepposEntry._type ? ` (type: ${wepposEntry._type})` : ''}`,
        };
        
        // Create TLD service
        const service: TldService = {
          id: `${tldValidation.normalizedTld}-weppos-whois`,
          protocol: 'whois',
          host: hostnameValidation.normalizedHost,
          port: hostnameValidation.port || DEFAULT_WHOIS_PORT,
          timeoutMs: DEFAULT_TIMEOUT_MS,
          retry: DEFAULT_RETRY_POLICY,
          source: sourceInfo,
          status: 'unknown',
        };
        
        results.push({
          tld: tldValidation.normalizedTld,
          services: [service],
          warnings: [], // Warnings are collected in context
        });
      }
      
      return results;
    },
  };
}
