# RDAP-first Fallback Strategy Coordinator

## Overview

This document outlines the implementation of a coordinator that consults the TLD index to decide RDAP eligibility before hitting WHOIS, implementing a fallback strategy: **RDAP first → WHOIS TCP → host/http metadata**.

## Architecture

```mermaid
graph TD
    A[Domain Query] --> B[TLD Eligibility Check]
    B --> C{RDAP Available?}
    C -->|Yes| D[RDAP Transport]
    C -->|No| E[WHOIS TCP Transport]
    D --> F{RDAP Success?}
    F -->|Yes| G[Return RDAP Result]
    F -->|No| E
    E --> H{WHOIS Success?}
    H -->|Yes| I[Return WHOIS Result]
    H -->|No| J[Host/HTTP Metadata Transport]
    J --> K[Return Metadata Result]
```

## TLD Eligibility Strategy

### Current State Analysis
From `src/tlds/index.ts`:
- **Total TLDs**: 1071
- **With WHOIS**: 1071 (100%)
- **With RDAP**: 0 (0%)

The TLD index currently contains only WHOIS servers. Our coordinator must:
1. Check for RDAP endpoints in the future when they're added to the index
2. Use WHOIS as the primary fallback for all TLDs currently
3. Support dynamic RDAP server discovery for forward compatibility

### TLD Index Structure
```typescript
interface TldServiceMap {
  /** WHOIS servers for this TLD (ordered by preference) */
  whois?: readonly string[];
  /** RDAP endpoints for this TLD (ordered by preference) */
  rdap?: readonly string[];
}

// Example future state:
const TLD_INDEX = {
  "com": { 
    rdap: ["https://rdap.verisign.com/com/v1"], 
    whois: ["whois.verisign-grs.com"] 
  },
  "org": { 
    whois: ["whois.pir.org"] 
  }
} as const;
```

### Eligibility Logic
```typescript
interface TldEligibility {
  tld: string;
  rdapAvailable: boolean;
  rdapEndpoints: string[];
  whoisAvailable: boolean;
  whoisServers: string[];
  fallbackOrder: ('rdap' | 'whois' | 'metadata')[];
}

function checkTldEligibility(domain: string): TldEligibility {
  const tld = extractTld(domain);
  const record = getTLDServer(tld);
  
  return {
    tld,
    rdapAvailable: !!(record?.rdap?.length),
    rdapEndpoints: record?.rdap ? [...record.rdap] : [],
    whoisAvailable: !!(record?.whois?.length),
    whoisServers: record?.whois ? [...record.whois] : [],
    fallbackOrder: determineFallbackOrder(record)
  };
}
```

## Transport Layer Abstraction

### Common Interface
```typescript
interface TransportResult {
  success: boolean;
  protocol: 'rdap' | 'whois' | 'metadata';
  data?: string;
  metadata: {
    server: string;
    startTime: number;
    endTime: number;
    durationMs: number;
    attempts: number;
    error?: WhoisError;
  };
}

interface Transport {
  protocol: 'rdap' | 'whois' | 'metadata';
  query(domain: string, options: TransportOptions): Promise<TransportResult>;
}
```

### RDAP Transport
```typescript
interface RdapTransportOptions extends TransportOptions {
  endpoint: string;
  timeoutMs?: number;
  retries?: number;
}

class RdapTransport implements Transport {
  protocol = 'rdap' as const;
  
  async query(domain: string, options: RdapTransportOptions): Promise<TransportResult> {
    const startTime = performance.now();
    let attempts = 0;
    
    for (let i = 0; i <= (options.retries || 2); i++) {
      attempts++;
      try {
        const response = await this.httpRequest(`${options.endpoint}/domain/${domain}`, {
          timeout: options.timeoutMs || 10000,
          signal: options.signal
        });
        
        const endTime = performance.now();
        const rdapData = await response.json();
        const whoisText = await this.convertRdapToText(rdapData);
        
        return {
          success: true,
          protocol: 'rdap',
          data: whoisText,
          metadata: {
            server: options.endpoint,
            startTime,
            endTime,
            durationMs: endTime - startTime,
            attempts
          }
        };
      } catch (error) {
        if (this.shouldRetry(error) && i < (options.retries || 2)) {
          await this.backoff(i);
          continue;
        }
        
        const endTime = performance.now();
        return {
          success: false,
          protocol: 'rdap',
          metadata: {
            server: options.endpoint,
            startTime,
            endTime,
            durationMs: endTime - startTime,
            attempts,
            error: this.mapToWhoisError(error)
          }
        };
      }
    }
  }
}
```

### WHOIS TCP Transport
```typescript
interface WhoisTcpTransportOptions extends TransportOptions {
  server: string;
  port?: number;
  timeoutMs?: number;
  retries?: number;
}

class WhoisTcpTransport implements Transport {
  protocol = 'whois' as const;
  
  async query(domain: string, options: WhoisTcpTransportOptions): Promise<TransportResult> {
    // Implementation leverages existing whoisQuery function
    const startTime = performance.now();
    let attempts = 0;
    
    for (let i = 0; i <= (options.retries || 2); i++) {
      attempts++;
      try {
        const result = await whoisQuery(domain, {
          port: options.port || 43,
          connectTimeoutMs: options.timeoutMs || 10000,
          responseTimeoutMs: options.timeoutMs || 10000,
          signal: options.signal
        });
        
        const endTime = performance.now();
        const { text } = decodeToUtf8(result.buffer);
        
        return {
          success: true,
          protocol: 'whois',
          data: text,
          metadata: {
            server: options.server,
            startTime,
            endTime,
            durationMs: endTime - startTime,
            attempts
          }
        };
      } catch (error) {
        if (this.shouldRetry(error) && i < (options.retries || 2)) {
          await this.backoff(i);
          continue;
        }
        
        const endTime = performance.now();
        return {
          success: false,
          protocol: 'whois',
          metadata: {
            server: options.server,
            startTime,
            endTime,
            durationMs: endTime - startTime,
            attempts,
            error: this.mapToWhoisError(error)
          }
        };
      }
    }
  }
}
```

## Coordinator Implementation

### Core Coordinator Class
```typescript
interface CoordinatorOptions {
  timeoutMs?: number;
  maxRetries?: number;
  preferRdap?: boolean;
  signal?: AbortSignal;
}

interface CoordinatorResult {
  query: string;
  source: 'rdap' | 'whois' | 'metadata';
  data: string;
  tld: string;
  attempts: TransportAttempt[];
  totalDurationMs: number;
  success: boolean;
  error?: WhoisError;
}

interface TransportAttempt {
  protocol: 'rdap' | 'whois' | 'metadata';
  server: string;
  startTime: number;
  endTime: number;
  durationMs: number;
  success: boolean;
  error?: WhoisError;
  retries: number;
}

class RdapWhoisCoordinator {
  private rdapTransport = new RdapTransport();
  private whoisTransport = new WhoisTcpTransport();
  private metadataTransport = new MetadataTransport();
  
  async lookup(domain: string, options: CoordinatorOptions = {}): Promise<CoordinatorResult> {
    const startTime = performance.now();
    const attempts: TransportAttempt[] = [];
    
    // Check TLD eligibility
    const eligibility = checkTldEligibility(domain);
    
    // Try each transport in order
    for (const protocol of eligibility.fallbackOrder) {
      const result = await this.tryTransport(protocol, domain, eligibility, options);
      attempts.push(this.createAttemptRecord(protocol, result));
      
      if (result.success) {
        const endTime = performance.now();
        return {
          query: domain,
          source: protocol,
          data: result.data!,
          tld: eligibility.tld,
          attempts,
          totalDurationMs: endTime - startTime,
          success: true
        };
      }
    }
    
    // All transports failed
    const endTime = performance.now();
    const lastError = attempts[attempts.length - 1]?.error || 
      new WhoisError('transport_failure', 'All transports failed');
    
    return {
      query: domain,
      source: 'whois', // Default for error reporting
      data: '',
      tld: eligibility.tld,
      attempts,
      totalDurationMs: endTime - startTime,
      success: false,
      error: lastError
    };
  }
  
  private async tryTransport(
    protocol: 'rdap' | 'whois' | 'metadata',
    domain: string,
    eligibility: TldEligibility,
    options: CoordinatorOptions
  ): Promise<TransportResult> {
    switch (protocol) {
      case 'rdap':
        if (!eligibility.rdapAvailable) {
          return this.createFailureResult(protocol, 'RDAP not available for TLD');
        }
        return this.rdapTransport.query(domain, {
          endpoint: eligibility.rdapEndpoints[0],
          timeoutMs: options.timeoutMs,
          retries: options.maxRetries,
          signal: options.signal
        });
        
      case 'whois':
        if (!eligibility.whoisAvailable) {
          return this.createFailureResult(protocol, 'WHOIS not available for TLD');
        }
        return this.whoisTransport.query(domain, {
          server: eligibility.whoisServers[0],
          timeoutMs: options.timeoutMs,
          retries: options.maxRetries,
          signal: options.signal
        });
        
      case 'metadata':
        return this.metadataTransport.query(domain, {
          timeoutMs: options.timeoutMs,
          signal: options.signal
        });
        
      default:
        return this.createFailureResult(protocol, 'Unknown transport protocol');
    }
  }
}
```

## Error Handling Strategy

### Error Classification
```typescript
// Extended error codes for coordination
type CoordinatorErrorCode = WhoisErrorCode | 
  'tld_not_supported' |
  'no_transports_available' |
  'all_transports_failed' |
  'coordination_timeout';

// Transport-specific error handling
class TransportErrorHandler {
  static shouldRetry(error: unknown, attempt: number, maxRetries: number): boolean {
    if (attempt >= maxRetries) return false;
    
    if (isWhoisError(error)) {
      // Don't retry for these codes
      const noRetryErrors: WhoisErrorCode[] = [
        'aborted',
        'rdap_not_found',
        'max_size_exceeded'
      ];
      
      return !noRetryErrors.includes(error.code);
    }
    
    // Retry network errors, timeouts, etc.
    return true;
  }
  
  static mapError(error: unknown, protocol: string, server: string): WhoisError {
    if (isWhoisError(error)) return error;
    
    return mapToWhoisError(error, {
      code: 'transport_failure',
      message: `${protocol} transport failed: ${error}`,
      server
    });
  }
}
```

### Observability Requirements

#### Per-server Attempt Tracking
```typescript
interface ServerAttemptStats {
  server: string;
  protocol: 'rdap' | 'whois' | 'metadata';
  totalAttempts: number;
  successfulAttempts: number;
  failedAttempts: number;
  averageResponseTime: number;
  lastAttemptTime: number;
  lastError?: WhoisError;
}

class AttemptTracker {
  private stats = new Map<string, ServerAttemptStats>();
  
  recordAttempt(server: string, result: TransportResult): void {
    const existing = this.stats.get(server) || {
      server,
      protocol: result.protocol,
      totalAttempts: 0,
      successfulAttempts: 0,
      failedAttempts: 0,
      averageResponseTime: 0,
      lastAttemptTime: 0
    };
    
    existing.totalAttempts++;
    existing.lastAttemptTime = Date.now();
    
    if (result.success) {
      existing.successfulAttempts++;
    } else {
      existing.failedAttempts++;
      existing.lastError = result.metadata.error;
    }
    
    // Update average response time
    const totalTime = existing.averageResponseTime * (existing.totalAttempts - 1);
    existing.averageResponseTime = (totalTime + result.metadata.durationMs) / existing.totalAttempts;
    
    this.stats.set(server, existing);
  }
  
  getStats(): ServerAttemptStats[] {
    return Array.from(this.stats.values());
  }
}
```

## Integration Test Framework

### Mock Transport Interface
```typescript
interface MockTransportConfig {
  protocol: 'rdap' | 'whois' | 'metadata';
  responses: Array<{
    server?: string;
    domain?: string;
    success: boolean;
    data?: string;
    error?: WhoisError;
    delay?: number;
  }>;
  globalDelay?: number;
  shouldFail?: boolean;
}

class MockTransport implements Transport {
  constructor(private config: MockTransportConfig) {}
  
  async query(domain: string, options: TransportOptions): Promise<TransportResult> {
    const startTime = performance.now();
    
    // Find matching response configuration
    const responseConfig = this.config.responses.find(r => 
      (!r.domain || r.domain === domain) &&
      (!r.server || r.server === options.server)
    ) || this.config.responses[0];
    
    // Simulate network delay
    if (responseConfig?.delay || this.config.globalDelay) {
      await new Promise(resolve => 
        setTimeout(resolve, responseConfig?.delay || this.config.globalDelay)
      );
    }
    
    const endTime = performance.now();
    
    if (responseConfig?.success) {
      return {
        success: true,
        protocol: this.config.protocol,
        data: responseConfig.data || `Mock ${this.config.protocol} data for ${domain}`,
        metadata: {
          server: options.server || 'mock-server',
          startTime,
          endTime,
          durationMs: endTime - startTime,
          attempts: 1
        }
      };
    } else {
      return {
        success: false,
        protocol: this.config.protocol,
        metadata: {
          server: options.server || 'mock-server',
          startTime,
          endTime,
          durationMs: endTime - startTime,
          attempts: 1,
          error: responseConfig?.error || new WhoisError('transport_failure', 'Mock failure')
        }
      };
    }
  }
}
```

### Test Scenarios
```typescript
describe('RDAP-first Fallback Coordinator', () => {
  describe('Fallback ordering', () => {
    it('should attempt RDAP first when available', async () => {
      const mockRdap = new MockTransport({
        protocol: 'rdap',
        responses: [{ success: true, data: 'RDAP success' }]
      });
      
      const coordinator = new RdapWhoisCoordinator({
        rdapTransport: mockRdap
      });
      
      const result = await coordinator.lookup('example.com');
      
      expect(result.source).toBe('rdap');
      expect(result.attempts).toHaveLength(1);
      expect(result.attempts[0].protocol).toBe('rdap');
    });
    
    it('should fallback to WHOIS when RDAP fails', async () => {
      const mockRdap = new MockTransport({
        protocol: 'rdap',
        responses: [{ success: false, error: new WhoisError('rdap_timeout', 'Timeout') }]
      });
      
      const mockWhois = new MockTransport({
        protocol: 'whois',
        responses: [{ success: true, data: 'WHOIS success' }]
      });
      
      const coordinator = new RdapWhoisCoordinator({
        rdapTransport: mockRdap,
        whoisTransport: mockWhois
      });
      
      const result = await coordinator.lookup('example.com');
      
      expect(result.source).toBe('whois');
      expect(result.attempts).toHaveLength(2);
      expect(result.attempts[0].protocol).toBe('rdap');
      expect(result.attempts[0].success).toBe(false);
      expect(result.attempts[1].protocol).toBe('whois');
      expect(result.attempts[1].success).toBe(true);
    });
    
    it('should respect retry limits per transport', async () => {
      const mockRdap = new MockTransport({
        protocol: 'rdap',
        responses: [
          { success: false, error: new WhoisError('rdap_timeout', 'Timeout 1') },
          { success: false, error: new WhoisError('rdap_timeout', 'Timeout 2') },
          { success: false, error: new WhoisError('rdap_timeout', 'Timeout 3') }
        ]
      });
      
      const coordinator = new RdapWhoisCoordinator({
        rdapTransport: mockRdap
      });
      
      const result = await coordinator.lookup('example.com', { maxRetries: 2 });
      
      // Should have attempted RDAP 3 times (initial + 2 retries)
      const rdapAttempts = result.attempts.filter(a => a.protocol === 'rdap');
      expect(rdapAttempts).toHaveLength(3);
    });
  });
  
  describe('TLD eligibility integration', () => {
    it('should skip RDAP for TLDs without RDAP servers', async () => {
      // Test with TLD that has no RDAP servers
      const result = await coordinator.lookup('example.museum');
      
      // Should skip directly to WHOIS
      expect(result.attempts[0].protocol).toBe('whois');
    });
    
    it('should use TLD-specific RDAP endpoints when available', async () => {
      // Mock TLD index to include RDAP server
      jest.spyOn(tlds, 'getTLDServer').mockReturnValue({
        rdap: ['https://rdap.example.com/com/v1'],
        whois: ['whois.example.com']
      });
      
      const result = await coordinator.lookup('test.com');
      
      expect(result.attempts[0].protocol).toBe('rdap');
      // Verify correct RDAP endpoint was used
    });
  });
});
```

## Performance Considerations

### Timeout Strategy
- **Per-transport timeout**: 10 seconds default
- **Total coordination timeout**: 30 seconds default
- **Retry backoff**: Exponential with jitter
- **Parallel attempts**: None (sequential fallback only)

### Resource Management
- **Connection pooling**: Reuse HTTP connections for RDAP
- **DNS caching**: Cache TLD server lookups
- **Result caching**: Optional caching of successful lookups
- **Memory limits**: Bounded response sizes and attempt history

## Future Enhancements

1. **Dynamic RDAP Discovery**: Bootstrap service integration
2. **Parallel Strategy**: Attempt multiple transports simultaneously
3. **Health Monitoring**: Server health tracking and circuit breakers
4. **Caching Layer**: Response caching with TTL
5. **Metrics Export**: Prometheus/OpenTelemetry integration

## Implementation Phases

1. **Phase 1**: TLD eligibility checker and basic coordinator structure
2. **Phase 2**: RDAP transport implementation with mock support
3. **Phase 3**: Integration with existing WHOIS transport
4. **Phase 4**: Metadata transport and complete fallback chain
5. **Phase 5**: Comprehensive testing and observability
6. **Phase 6**: Documentation and examples

This coordinator will provide a robust, observable, and testable foundation for RDAP-first domain lookups with comprehensive fallback strategies.