// src/types/whois.ts
export interface WhoisServerConfig {
  /** Primary whois server hostname */
  whois_server: string;
  
  /** Port number (typically 43) */
  port: number;
  
  /** Recommended minimum milliseconds between requests */
  rate_limit: number;
  
  /** Connection timeout in milliseconds */
  timeout: number;
  
  /** Whether server supports referral following */
  referrals_supported: boolean;
  
  /** Text encoding used by server */
  encoding: string;
  
  /** Last time this entry was verified */
  last_verified?: string;
  
  /** Source of this server information */
  source: 'iana' | 'manual' | 'community' | 'scraped';
  
  /** Additional notes about this server */
  notes?: string;
}

export interface WhoisQuery {
  /** Domain name to query (will be punycode converted if needed) */
  domain: string;
  
  /** Override default server discovery */
  server?: string;
  
  /** Custom timeout for this query */
  timeout?: number;
  
  /** Maximum referral chain depth to follow */
  max_referrals?: number;
  
  /** Whether to follow referrals automatically */
  follow_referrals?: boolean;
}

export interface WhoisResponse {
  /** Raw whois response text */
  raw_text: string;
  
  /** Server that provided the response */
  server_used: string;
  
  /** Total query time in milliseconds */
  query_time: number;
  
  /** Referral chain followed (if any) */
  referral_chain: string[];
  
  /** Encoding detected/used */
  encoding: string;
  
  /** Whether response was truncated due to size */
  truncated: boolean;
}

export interface TLDMapping {
  tld: string;
  whois_server?: string;
  registry?: string;
  type: 'gtld' | 'cctld' | 'sponsored' | 'infrastructure';
  status: 'active' | 'inactive' | 'reserved';
}