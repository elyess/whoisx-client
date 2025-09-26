/**
 * Transport Abstraction Layer
 * 
 * Provides unified interfaces and base implementations for different transport protocols
 * (RDAP, WHOIS, metadata) with common error handling and result formatting.
 */

import type { 
  TransportProtocol,
  TransportOptions,
  TransportResult,
  TransportError,
  TransportErrorType,
  QueryInfo,
  TransportMetadata 
} from './types.js';

// ============================================================================
// Base Transport Interface
// ============================================================================

/**
 * Base interface that all transport implementations must follow
 */
export interface Transport {
  readonly protocol: TransportProtocol;
  readonly name: string;
  
  /**
   * Execute a query using this transport
   * @param query - Query information
   * @param endpoint - Server endpoint to query
   * @param options - Transport-specific options
   * @returns Promise resolving to transport result
   */
  query(
    query: QueryInfo,
    endpoint: string,
    options?: TransportOptions
  ): Promise<TransportResult>;
  
  /**
   * Check if this transport can handle the given query type
   * @param queryType - Type of query to check
   * @returns Whether this transport supports the query type
   */
  supportsQueryType(queryType: QueryInfo['type']): boolean;
  
  /**
   * Get default timeout for this transport
   * @returns Timeout in milliseconds
   */
  getDefaultTimeout(): number;
  
  /**
   * Validate endpoint format for this transport
   * @param endpoint - Endpoint to validate
   * @returns Whether endpoint is valid for this transport
   */
  validateEndpoint(endpoint: string): boolean;
}

// ============================================================================
// Abstract Base Transport
// ============================================================================

/**
 * Abstract base class providing common transport functionality
 */
export abstract class BaseTransport implements Transport {
  abstract readonly protocol: TransportProtocol;
  abstract readonly name: string;
  
  /**
   * Execute the transport-specific query logic
   * @param query - Query information
   * @param endpoint - Server endpoint
   * @param options - Transport options
   * @returns Promise resolving to transport result
   */
  abstract executeQuery(
    query: QueryInfo,
    endpoint: string,
    options?: TransportOptions
  ): Promise<TransportResult>;
  
  /**
   * Main query method with common error handling and metadata collection
   */
  async query(
    query: QueryInfo,
    endpoint: string,
    options: TransportOptions = {}
  ): Promise<TransportResult> {
    const startTime = Date.now();
    const metadata: TransportMetadata = {
      protocol: this.protocol,
      endpoint,
      startTime,
      attempt: options.attemptNumber || 1,
    };
    
    try {
      // Validate inputs
      if (!this.supportsQueryType(query.type)) {
        throw this.createError(
          'unsupported_query_type',
          `Transport ${this.name} does not support query type: ${query.type}`,
          { query, endpoint }
        );
      }
      
      if (!this.validateEndpoint(endpoint)) {
        throw this.createError(
          'invalid_endpoint',
          `Invalid endpoint format for ${this.name}: ${endpoint}`,
          { query, endpoint }
        );
      }
      
      // Execute the query
      const result = await this.executeQuery(query, endpoint, options);
      
      // Add timing metadata
      result.metadata = {
        ...result.metadata,
        ...metadata,
        endTime: Date.now(),
        duration: Date.now() - startTime,
      };
      
      return result;
      
    } catch (error) {
      // Handle and normalize errors
      const transportError = this.normalizeError(error, query, endpoint);
      
      return {
        success: false,
        data: null,
        error: transportError,
        metadata: {
          ...metadata,
          endTime: Date.now(),
          duration: Date.now() - startTime,
          error: transportError,
        },
      };
    }
  }
  
  /**
   * Create a standardized transport error
   */
  protected createError(
    type: TransportErrorType,
    message: string,
    context?: Record<string, any>
  ): TransportError {
    return {
      type,
      message,
      protocol: this.protocol,
      context,
      timestamp: new Date().toISOString(),
    };
  }
  
  /**
   * Normalize various error types into TransportError
   */
  protected normalizeError(
    error: any,
    query: QueryInfo,
    endpoint: string
  ): TransportError {
    // If already a TransportError, return as-is
    if (error && typeof error === 'object' && error.type && error.protocol) {
      return error as TransportError;
    }
    
    // Network/HTTP errors
    if (error && (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED')) {
      return this.createError(
        'network_error',
        `Network error connecting to ${endpoint}: ${error.message}`,
        { query, endpoint, originalError: error }
      );
    }
    
    if (error && error.response && error.response.status) {
      const status = error.response.status;
      if (status >= 400 && status < 500) {
        return this.createError(
          'client_error',
          `Client error (${status}): ${error.message}`,
          { query, endpoint, status, originalError: error }
        );
      }
      if (status >= 500) {
        return this.createError(
          'server_error',
          `Server error (${status}): ${error.message}`,
          { query, endpoint, status, originalError: error }
        );
      }
    }
    
    // Timeout errors
    if (error && (error.code === 'ETIMEDOUT' || error.message?.includes('timeout'))) {
      return this.createError(
        'timeout_error',
        `Query timeout after connecting to ${endpoint}`,
        { query, endpoint, originalError: error }
      );
    }
    
    // Rate limiting
    if (error && error.message?.includes('rate limit')) {
      return this.createError(
        'rate_limited',
        `Rate limited by ${endpoint}`,
        { query, endpoint, originalError: error }
      );
    }
    
    // Generic error fallback
    return this.createError(
      'unknown_error',
      `Unknown error: ${error?.message || String(error)}`,
      { query, endpoint, originalError: error }
    );
  }
  
  /**
   * Default query type support (override in implementations)
   */
  supportsQueryType(queryType: QueryInfo['type']): boolean {
    return ['domain', 'ipv4', 'ipv6', 'asn'].includes(queryType);
  }
  
  /**
   * Default timeout (override in implementations)
   */
  getDefaultTimeout(): number {
    return 10000; // 10 seconds
  }
  
  /**
   * Default endpoint validation (override in implementations)
   */
  validateEndpoint(endpoint: string): boolean {
    return endpoint && endpoint.length > 0;
  }
}

// ============================================================================
// HTTP-based Transport Base
// ============================================================================

/**
 * Base class for HTTP-based transports (RDAP, metadata APIs)
 */
export abstract class HttpTransport extends BaseTransport {
  protected readonly userAgent: string;
  
  constructor(userAgent = 'whoisx-client/1.0.0') {
    super();
    this.userAgent = userAgent;
  }
  
  /**
   * Make HTTP request with common options and error handling
   */
  protected async makeHttpRequest(
    url: string,
    options: TransportOptions = {}
  ): Promise<any> {
    const timeout = options.timeout || this.getDefaultTimeout();
    const headers = {
      'User-Agent': this.userAgent,
      'Accept': 'application/json, application/rdap+json, text/plain',
      ...(options.headers || {}),
    };
    
    // Use fetch with AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: controller.signal,
        ...options.fetchOptions,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type') || '';
      
      if (contentType.includes('application/json') || contentType.includes('application/rdap+json')) {
        return await response.json();
      } else {
        return await response.text();
      }
      
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
  
  /**
   * Validate HTTP endpoint format
   */
  validateEndpoint(endpoint: string): boolean {
    try {
      const url = new URL(endpoint);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
  
  /**
   * Default timeout for HTTP requests
   */
  getDefaultTimeout(): number {
    return 15000; // 15 seconds for HTTP
  }
}

// ============================================================================
// TCP-based Transport Base
// ============================================================================

/**
 * Base class for TCP-based transports (WHOIS)
 */
export abstract class TcpTransport extends BaseTransport {
  /**
   * Make TCP connection and send/receive data
   */
  protected abstract makeTcpRequest(
    host: string,
    port: number,
    query: string,
    options?: TransportOptions
  ): Promise<string>;
  
  /**
   * Parse host:port from endpoint string
   */
  protected parseEndpoint(endpoint: string): { host: string; port: number } {
    const parts = endpoint.split(':');
    if (parts.length === 2) {
      return {
        host: parts[0],
        port: parseInt(parts[1], 10),
      };
    }
    
    // Default WHOIS port
    return {
      host: endpoint,
      port: 43,
    };
  }
  
  /**
   * Validate TCP endpoint format
   */
  validateEndpoint(endpoint: string): boolean {
    const { host, port } = this.parseEndpoint(endpoint);
    
    // Basic hostname validation
    if (!host || host.length === 0) {
      return false;
    }
    
    // Port validation
    if (isNaN(port) || port < 1 || port > 65535) {
      return false;
    }
    
    return true;
  }
  
  /**
   * Default timeout for TCP connections
   */
  getDefaultTimeout(): number {
    return 10000; // 10 seconds for TCP
  }
}

// ============================================================================
// Transport Factory
// ============================================================================

/**
 * Factory for creating transport instances
 */
export class TransportFactory {
  private static transports = new Map<TransportProtocol, () => Transport>();
  
  /**
   * Register a transport implementation
   */
  static register(protocol: TransportProtocol, factory: () => Transport): void {
    this.transports.set(protocol, factory);
  }
  
  /**
   * Create a transport instance
   */
  static create(protocol: TransportProtocol): Transport {
    const factory = this.transports.get(protocol);
    if (!factory) {
      throw new Error(`No transport registered for protocol: ${protocol}`);
    }
    
    return factory();
  }
  
  /**
   * Get list of registered transport protocols
   */
  static getRegisteredProtocols(): TransportProtocol[] {
    return Array.from(this.transports.keys());
  }
  
  /**
   * Check if a transport is registered
   */
  static isRegistered(protocol: TransportProtocol): boolean {
    return this.transports.has(protocol);
  }
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Create a successful transport result
 */
export function createSuccessResult(
  data: any,
  protocol: TransportProtocol,
  endpoint: string,
  metadata: Partial<TransportMetadata> = {}
): TransportResult {
  return {
    success: true,
    data,
    error: null,
    metadata: {
      protocol,
      endpoint,
      ...metadata,
    },
  };
}

/**
 * Create a failed transport result
 */
export function createErrorResult(
  error: TransportError,
  protocol: TransportProtocol,
  endpoint: string,
  metadata: Partial<TransportMetadata> = {}
): TransportResult {
  return {
    success: false,
    data: null,
    error,
    metadata: {
      protocol,
      endpoint,
      error,
      ...metadata,
    },
  };
}

/**
 * Check if a result indicates a retryable error
 */
export function isRetryableError(result: TransportResult): boolean {
  if (result.success) {
    return false;
  }
  
  const errorType = result.error?.type;
  return errorType === 'network_error' || 
         errorType === 'timeout_error' || 
         errorType === 'server_error';
}

/**
 * Check if a result indicates rate limiting
 */
export function isRateLimited(result: TransportResult): boolean {
  return !result.success && result.error?.type === 'rate_limited';
}

/**
 * Extract timing information from transport metadata
 */
export function getTimingInfo(metadata: TransportMetadata): {
  duration: number | null;
  startTime: number | null;
  endTime: number | null;
} {
  return {
    duration: metadata.duration || null,
    startTime: metadata.startTime || null,
    endTime: metadata.endTime || null,
  };
}