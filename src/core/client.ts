// src/core/client.ts
import { createSocket, Socket } from 'net';
import { WhoisQuery, WhoisResponse, WhoisServerConfig } from '../types/whois.js';
import { getTLDServer } from '../data/tld-servers.js';
import { extractTLD, normalizeDomain } from '../utils/validation.js';
import { detectEncoding, convertToUTF8 } from '../utils/encoding.js';
import { convertToASCII } from '../utils/punycode.js';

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
    const asciiDomain = convertToASCII(normalizedDomain);
    
    // Discover whois server
    const server = await this.discoverWhoisServer(asciiDomain, query.server);
    if (!server) {
      throw new Error(`No whois server found for domain: ${query.domain}`);
    }

    // Perform the query
    const response = await this.performQuery(asciiDomain, server, {
      timeout: query.timeout ?? this.defaultTimeout,
      followReferrals: query.follow_referrals ?? this.followReferrals,
      maxReferrals: query.max_referrals ?? this.maxReferrals
    });

    return {
      ...response,
      query_time: Date.now() - startTime
    };
  }

  /**
   * Discover the appropriate whois server for a domain
   */
  private async discoverWhoisServer(domain: string, overrideServer?: string): Promise<WhoisServerConfig | null> {
    if (overrideServer) {
      return {
        whois_server: overrideServer,
        port: 43,
        rate_limit: 1000,
        timeout: 10000,
        referrals_supported: true,
        encoding: 'utf-8',
        source: 'manual'
      };
    }

    const tld = extractTLD(domain);
    const config = getTLDServer(tld);
    
    if (config) {
      return config;
    }

    // Fallback: try IANA for unknown TLDs
    return this.queryIanaForTLD(tld);
  }

  /**
   * Query IANA for TLD information (fallback)
   */
  private async queryIanaForTLD(tld: string): Promise<WhoisServerConfig | null> {
    try {
      const response = await this.performRawQuery('whois.iana.org', 43, tld, 10000);
      const whoisServer = this.extractWhoisServerFromResponse(response.raw_text);
      
      if (whoisServer) {
        return {
          whois_server: whoisServer,
          port: 43,
          rate_limit: 1000,
          timeout: 10000,
          referrals_supported: true,
          encoding: 'utf-8',
          source: 'iana'
        };
      }
    } catch (error) {
      console.warn(`Failed to query IANA for TLD ${tld}:`, error.message);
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
    let response: WhoisResponse;

    for (let i = 0; i <= options.maxReferrals; i++) {
      referralChain.push(currentServer.whois_server);
      
      response = await this.performRawQuery(
        currentServer.whois_server,
        currentServer.port,
        domain,
        options.timeout
      );

      // Check for referrals if enabled
      if (options.followReferrals && i < options.maxReferrals) {
        const referralServer = this.extractWhoisServerFromResponse(response.raw_text);
        
        if (referralServer && referralServer !== currentServer.whois_server) {
          currentServer = {
            whois_server: referralServer,
            port: 43,
            rate_limit: 1000,
            timeout: 10000,
            referrals_supported: true,
            encoding: 'utf-8',
            source: 'referral'
          };
          continue;
        }
      }
      
      break;
    }

    return {
      raw_text: response.raw_text,
      server_used: currentServer.whois_server,
      referral_chain: referralChain,
      encoding: response.encoding,
      truncated: response.truncated
    };
  }

  /**
   * Perform raw TCP query to whois server
   */
  private async performRawQuery(
    hostname: string,
    port: number,
    query: string,
    timeout: number
  ): Promise<WhoisResponse> {
    return new Promise((resolve, reject) => {
      const socket = createSocket();
      let rawData = Buffer.alloc(0);
      let isComplete = false;

      const cleanup = () => {
        if (!isComplete) {
          isComplete = true;
          socket.destroy();
        }
      };

      const timer = setTimeout(() => {
        cleanup();
        reject(new Error(`Timeout after ${timeout}ms querying ${hostname}`));
      }, timeout);

      socket.on('connect', () => {
        socket.write(`${query}\r\n`);
      });

      socket.on('data', (chunk: Buffer) => {
        rawData = Buffer.concat([rawData, chunk]);
        
        // Prevent memory issues with very large responses
        if (rawData.length > 1024 * 1024) { // 1MB limit
          cleanup();
          clearTimeout(timer);
          
          const encoding = detectEncoding(rawData);
          const text = convertToUTF8(rawData, encoding);
          
          resolve({
            raw_text: text,
            server_used: hostname,
            query_time: 0, // Will be set by caller
            referral_chain: [],
            encoding,
            truncated: true
          });
        }
      });

      socket.on('end', () => {
        if (!isComplete) {
          isComplete = true;
          clearTimeout(timer);
          
          const encoding = detectEncoding(rawData);
          const text = convertToUTF8(rawData, encoding);
          
          resolve({
            raw_text: text,
            server_used: hostname,
            query_time: 0, // Will be set by caller
            referral_chain: [],
            encoding,
            truncated: false
          });
        }
      });

      socket.on('error', (err) => {
        cleanup();
        clearTimeout(timer);
        reject(new Error(`Connection error to ${hostname}:${port} - ${err.message}`));
      });

      socket.connect(port, hostname);
    });
  }

  /**
   * Extract whois server from response for referral following
   */
  private extractWhoisServerFromResponse(response: string): string | null {
    const lines = response.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim().toLowerCase();
      
      // Common referral patterns
      const patterns = [
        /^whois server:\s*(.+)$/,
        /^whois:\s*(.+)$/,
        /^refer:\s*(.+)$/,
        /^registrar whois server:\s*(.+)$/
      ];
      
      for (const pattern of patterns) {
        const match = trimmed.match(pattern);
        if (match && match[1]) {
          return match[1].trim();
        }
      }
    }
    
    return null;
  }

  /**
   * Get rate limiting recommendation for a server
   */
  getRateLimitRecommendation(domain: string): number {
    const tld = extractTLD(domain);
    const config = getTLDServer(tld);
    return config?.rate_limit ?? 1000; // Default 1 second
  }

  /**
   * Get all supported TLDs
   */
  getSupportedTLDs(): readonly string[] {
    return Object.keys(getTLDServer('') ?? {});
  }
}