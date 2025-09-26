// src/core/client.ts
import { WhoisError, mapToWhoisError } from '../errors.js';
import { getBestWhoisHost } from '../tlds/compat.js';
import { getBestTldService } from '../tlds/index.js';
import type { TldService } from '../tlds/schema.js';
import { extractReferralHost } from '../transports/referral.js';
import { whoisTcp } from '../transports/whoisTcp.js';
import {
  WhoisQuery,
  WhoisResponse,
  WhoisServerConfig,
} from '../types/whois.js';
import { toAsciiDomain } from '../util/idn.js';
import { detectEncoding, convertToUTF8 } from '../utils/encoding.js';
import { extractTLD, normalizeDomain } from '../utils/validation.js';

export class WhoisClient {
  private readonly defaultTimeout: number;
  private readonly maxReferrals: number;
  private readonly followReferrals: boolean;

  constructor(options?: {
    timeout?: number;
    maxReferrals?: number;
    followReferrals?: boolean;
  }) {
    this.defaultTimeout = options?.timeout ?? 10000;
    this.maxReferrals = options?.maxReferrals ?? 3;
    this.followReferrals = options?.followReferrals ?? true;
  }

  /**
   * Main query method - performs whois lookup for a domain
   */
  async query(query: WhoisQuery): Promise<WhoisResponse> {
    const startTime = Date.now();
    const normalizedDomain = normalizeDomain(query.domain);
    const asciiDomain = toAsciiDomain(normalizedDomain);

    // Discover whois server
    const server = await this.discoverWhoisServer(asciiDomain, query.server);
    if (!server) {
      throw new Error(`No whois server found for domain: ${query.domain}`);
    }

    // Perform the query
    const response = await this.performQuery(asciiDomain, server, {
      timeout: query.timeout ?? this.defaultTimeout,
      followReferrals: query.follow_referrals ?? this.followReferrals,
      maxReferrals: query.max_referrals ?? this.maxReferrals,
    });

    return {
      ...response,
      query_time: Date.now() - startTime,
    };
  }

  /**
   * Discover the appropriate whois server for a domain
   */
  private async discoverWhoisServer(
    domain: string,
    overrideServer?: string
  ): Promise<WhoisServerConfig | null> {
    if (overrideServer) {
      // Create a legacy config for manual override
      return this.createLegacyConfig({
        id: 'manual-override',
        protocol: 'whois',
        host: overrideServer,
        port: 43,
        timeoutMs: 10000,
        retry: {
          maxAttempts: 3,
          initialDelayMs: 1000,
          maxDelayMs: 5000,
          backoffStrategy: 'exponential',
          jitter: true
        },
        source: {
          origin: 'manual',
          priority: 10,
          retrievedAt: new Date().toISOString(),
          verificationStatus: 'unknown',
          reliabilityScore: 0.9
        },
        status: 'unknown'
      });
    }

    const tld = extractTLD(domain);
    const service = getBestTldService(tld, 'whois');

    if (service) {
      return this.createLegacyConfig(service);
    }

    // Fallback: try IANA for unknown TLDs
    return this.queryIanaForTLD(tld);
  }

  /**
   * Query IANA for TLD information (fallback)
   */
  private async queryIanaForTLD(
    tld: string
  ): Promise<WhoisServerConfig | null> {
    try {
      const response = await this.performRawQuery(
        'whois.iana.org',
        43,
        tld,
        10000
      );
      const whoisServer = this.extractWhoisServerFromResponse(
        response.raw_text
      );

      if (whoisServer) {
        return this.createLegacyConfig({
          id: `${tld}-whois-iana-fallback`,
          protocol: 'whois',
          host: whoisServer,
          port: 43,
          timeoutMs: 10000,
          retry: {
            maxAttempts: 3,
            initialDelayMs: 1000,
            maxDelayMs: 5000,
            backoffStrategy: 'exponential',
            jitter: true
          },
          source: {
            origin: 'iana',
            priority: 8,
            retrievedAt: new Date().toISOString(),
            verificationStatus: 'unknown',
            reliabilityScore: 0.85,
            notes: 'Discovered via IANA fallback query'
          },
          status: 'unknown'
        });
      }
    } catch (error: unknown) {
      console.warn(
        `Failed to query IANA for TLD ${tld}:`,
        error instanceof Error ? error.message : String(error)
      );
    }

    return null;
  }

  /**
   * Perform the actual whois query with referral following
   */
  private async performQuery(
    domain: string,
    server: WhoisServerConfig,
    options: {
      timeout: number;
      followReferrals: boolean;
      maxReferrals: number;
    }
  ): Promise<Omit<WhoisResponse, 'query_time'>> {
    const referralChain: string[] = [];
    let currentServer = server;
    let response: WhoisResponse | undefined;

    for (let i = 0; i <= options.maxReferrals; i++) {
      const host = getBestWhoisHost(currentServer);
      referralChain.push(host);

      response = await this.performRawQuery(
        host,
        currentServer.port || 43,
        domain,
        options.timeout
      );

      // Check for referrals if enabled
      if (options.followReferrals && i < options.maxReferrals) {
        // First try the referral from the transport layer, then fallback to manual parsing
        const referralServer = (response as any).referralServer ||
          this.extractWhoisServerFromResponse(response.raw_text);

        if (referralServer && referralServer !== getBestWhoisHost(currentServer)) {
          currentServer = this.createLegacyConfig({
            id: 'referral-service',
            protocol: 'whois',
            host: referralServer,
            port: 43,
            timeoutMs: 10000,
            retry: {
              maxAttempts: 3,
              initialDelayMs: 1000,
              maxDelayMs: 5000,
              backoffStrategy: 'exponential',
              jitter: true
            },
            source: {
              origin: 'heuristic',
              priority: 5,
              retrievedAt: new Date().toISOString(),
              verificationStatus: 'unknown',
              reliabilityScore: 0.5,
              notes: 'Discovered via WHOIS referral'
            },
            status: 'unknown'
          });
          continue;
        }
      }

      break;
    }

    if (!response) {
      throw new WhoisError('transport_failure', 'No response received from whois server', {
        server: getBestWhoisHost(currentServer),
        attempt: options.maxReferrals + 1,
      });
    }

    return {
      raw_text: response.raw_text,
      server_used: getBestWhoisHost(currentServer),
      referral_chain: referralChain,
      encoding: response.encoding,
      truncated: response.truncated,
    };
  }

  /**
   * Perform raw TCP query to whois server using the new transport layer
   */
  private async performRawQuery(
    hostname: string,
    port: number,
    query: string,
    timeout: number
  ): Promise<WhoisResponse & { referralServer?: string }> {
    try {
      const result = await whoisTcp(hostname, query, {
        port,
        responseTimeoutMs: timeout,
        maxBytes: 1024 * 1024, // 1MB limit to match original behavior
      });
      
      // Convert buffer to string using existing encoding detection
      const encoding = detectEncoding(result.buffer);
      const text = convertToUTF8(result.buffer, encoding);
      
      return {
        raw_text: text,
        server_used: hostname,
        query_time: 0, // Will be set by caller
        referral_chain: [],
        encoding,
        truncated: result.truncated,
        // Include referral server if found by transport
        referralServer: result.referralHost || undefined,
      };
    } catch (error) {
      // Re-throw with proper error mapping if needed
      throw mapToWhoisError(error, {
        code: 'transport_failure',
        message: `Transport error querying ${hostname}:${port}`,
        server: `${hostname}:${port}`,
        attempt: 1,
      });
    }
  }

  /**
   * Extract whois server from response for referral following
   * Uses the new referral parser for improved accuracy
   */
  private extractWhoisServerFromResponse(response: string): string | null {
    // Use our enhanced referral parser
    const buffer = Buffer.from(response, 'utf8');
    return extractReferralHost(buffer);
  }

  /**
   * Get rate limiting recommendation for a server
   */
  getRateLimitRecommendation(domain: string): number {
    const tld = extractTLD(domain);
    const service = getBestTldService(tld, 'whois');
    
    if (service?.source?.origin) {
      // Use source-based rate limiting
      switch (service.source.origin) {
        case 'iana':
        case 'rdap':
          return 1000; // 1 second for official sources
        case 'community':
          return 2000; // 2 seconds for community sources
        case 'manual':
          return 1500; // 1.5 seconds for manual overrides
        case 'heuristic':
          return 3000; // 3 seconds for heuristic sources (conservative)
        default:
          return 2000;
      }
    }
    
    return 1000; // Default 1 second
  }

  /**
   * Get all supported TLDs
   */
  getSupportedTLDs(): readonly string[] {
    // Import the supported TLDs from the new data structure
    const { getSupportedTLDs } = require('../data/tld-servers.js');
    return getSupportedTLDs();
  }

  /**
   * Convert a new TldService to legacy WhoisServerConfig format
   * @private
   */
  private createLegacyConfig(service: TldService): WhoisServerConfig {
    // Return the TldService with protocol constraint
    return {
      ...service,
      protocol: 'whois' as const
    };
  }


  /**
   * Map new source origins to legacy source names
   * @private
   */
  private mapSourceOriginToLegacy(origin: string): 'iana' | 'manual' | 'community' | 'scraped' | 'referral' | 'manual-overrides' | 'whoisx-manual-overrides' | 'iana-scraped' | 'weppos-whois-servers' {
    switch (origin) {
      case 'iana': return 'iana';
      case 'rdap': return 'iana-scraped';
      case 'community': return 'community';
      case 'manual': return 'manual-overrides';
      case 'heuristic': return 'scraped';
      default: return 'manual';
    }
  }
}
