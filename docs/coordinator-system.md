# RDAP/WHOIS Coordinator System

## Overview

The new RDAP/WHOIS Coordinator System provides intelligent, RDAP-first lookups with automatic WHOIS fallback and metadata analysis. This system modernizes domain, IP, and ASN lookups by prioritizing the structured JSON responses of RDAP while maintaining compatibility with traditional WHOIS protocols.

## Architecture

### Core Components

```
src/coordinator/
├── types.ts                    # TypeScript interfaces and type definitions
├── tldEligibility.ts          # TLD analysis and compound TLD handling
├── transport.ts               # Abstract transport layer and factory
├── transports/
│   ├── rdap.ts                # RDAP HTTP transport implementation
│   ├── whois.ts               # WHOIS TCP transport implementation
│   └── metadata.ts            # DNS/metadata fallback transport
├── index.ts                   # Main coordinator implementation
└── integration.ts             # Unified API and backward compatibility
```

### Key Design Principles

1. **RDAP-First Strategy**: Always attempt RDAP before falling back to WHOIS
2. **Intelligent Fallback**: TLD-specific fallback order based on actual availability
3. **Unified Interface**: Single API that works for domains, IPs, and ASNs
4. **Rich Metadata**: Comprehensive tracking of attempts, timing, and protocols used
5. **Backward Compatibility**: Legacy mode support for existing integrations

## Features

### Multi-Protocol Support

- **RDAP (Registration Data Access Protocol)**: Modern JSON-based registry data
- **WHOIS**: Traditional TCP-based registry queries  
- **DNS Metadata**: Fallback using DNS lookups and analysis

### Query Type Support

- **Domains**: `example.com`, `sub.domain.co.uk` (with compound TLD support)
- **IPv4 Addresses**: `8.8.8.8`, `192.168.1.1`
- **IPv6 Addresses**: `2001:4860:4860::8888`, `::1`
- **ASNs**: `AS15169`, `15169`

### Advanced TLD Handling

- **Compound TLD Detection**: Properly handles `.co.uk`, `.com.au`, etc.
- **TLD Eligibility Checking**: Determines RDAP/WHOIS availability per TLD
- **Special Server Handling**: Custom query formats for specific registries
- **Fallback Server Discovery**: IANA fallback for unknown TLDs

## Usage Examples

### Basic Usage

```typescript
import { unifiedLookup } from './src/coordinator/integration.js';

// Simple RDAP-first lookup with automatic fallback
const result = await unifiedLookup('example.com');
console.log(`Protocol: ${result.protocol}`); // 'rdap', 'whois', or 'metadata'
console.log(`Success: ${result.success}`);
console.log(`Data:`, result.data);
```

### Protocol-Specific Lookups

```typescript
import { rdapLookup, whoisLookup, metadataLookup } from './src/coordinator/integration.js';

// RDAP-only lookup
const rdapResult = await rdapLookup('github.com');

// WHOIS-only lookup  
const whoisResult = await whoisLookup('github.com');

// DNS metadata lookup
const metadataResult = await metadataLookup('github.com');
```

### TLD Capability Analysis

```typescript
import { getTldCapabilities } from './src/coordinator/integration.js';

const capabilities = getTldCapabilities('example.co.uk');
console.log(`TLD: ${capabilities.tld}`);                      // "co.uk"
console.log(`RDAP available: ${capabilities.rdapAvailable}`); // true/false
console.log(`Fallback order: ${capabilities.fallbackOrder}`); // ["rdap", "whois", "metadata"]
```

### Batch Processing

```typescript
import { batchLookup, analyzeTldCapabilities } from './src/coordinator/integration.js';

// Process multiple domains efficiently
const domains = ['example.com', 'google.co.uk', 'github.com'];
const results = await batchLookup(domains);

// Analyze TLD capabilities across multiple domains
const analysis = analyzeTldCapabilities(domains);
console.log(`RDAP supported: ${analysis.rdapSupported}/${analysis.totalDomains}`);
```

### Advanced Configuration

```typescript
import { unifiedLookup } from './src/coordinator/integration.js';

const result = await unifiedLookup('example.com', {
  preferRdap: false,                           // Prefer WHOIS over RDAP
  fallbackOrder: ['whois', 'rdap', 'metadata'], // Custom fallback order
  timeout: 20000,                              // 20-second timeout
  maxAttempts: 2,                              // Maximum transport attempts
  collectMetadata: true,                       // Rich metadata collection
  legacyMode: true,                            // Backward compatibility fields
});
```

## Transport Layer Details

### RDAP Transport (`rdap.ts`)

- **Protocol**: HTTPS with JSON responses
- **Endpoint Construction**: Automatic URL building based on query type
- **Response Parsing**: Comprehensive RDAP object parsing with vCard support
- **Standards Compliance**: RFC 7480-7485 compliant
- **Features**: Handles domains, IPs, ASNs with proper error handling

### WHOIS Transport (`whois.ts`)  

- **Protocol**: TCP connections to port 43
- **Integration**: Reuses existing `whoisTcp` transport layer
- **Special Handling**: Custom query formats for specific registries
- **Response Parsing**: Structured data extraction from text responses
- **Encoding**: Automatic charset detection and UTF-8 conversion

### Metadata Transport (`metadata.ts`)

- **Protocol**: DNS lookups and analysis
- **Capabilities**: A, AAAA, MX, NS, TXT, SOA record resolution
- **Analysis**: Domain structure, IP classification, ASN categorization  
- **Fallback**: Always available when RDAP/WHOIS fail
- **Performance**: Optimized DNS queries with timeout handling

## TLD Eligibility System

### Compound TLD Support

The system properly recognizes and handles complex TLD structures:

```typescript
// Correctly identifies "co.uk" as the full TLD, not just "uk"
const capabilities = getTldCapabilities('example.co.uk');
console.log(capabilities.tld); // "co.uk"

// Extensive list of supported compound TLDs
const supportedCompound = [
  'co.uk', 'com.au', 'co.jp', 'com.br', 'co.za',
  'com.cn', 'co.in', 'gov.uk', 'edu.au', 'net.nz'
  // ... and many more
];
```

### TLD-Specific Configuration

Different TLDs have different capabilities and requirements:

```typescript
// German registry requires special query format
'whois.denic.de': '-T dn,ace %s'

// Danish registry needs handle display flag  
'whois.dk-hostmaster.dk': '--show-handles %s'

// Some registries have rate limiting
'cn': { rateLimited: true, notes: 'Chinese registry has strict rate limiting' }
```

### Fallback Discovery

For unknown TLDs, the system provides intelligent fallbacks:

1. **RDAP Aggregators**: `https://rdap.org`, `https://rdap.iana.org`
2. **IANA WHOIS**: `whois.iana.org` for TLD information
3. **DNS Metadata**: Always available as last resort

## Error Handling

### Error Types

The coordinator defines comprehensive error categories:

- `invalid_query`: Malformed or unrecognizable query
- `network_error`: Connection failures, timeouts
- `server_error`: Server-side issues (5xx responses)
- `client_error`: Client-side issues (4xx responses) 
- `rate_limited`: Too many requests
- `unsupported_query_type`: Transport doesn't support query type
- `no_transports`: No suitable transports available
- `all_transports_failed`: All attempted protocols failed

### Retry Logic

- **Retryable Errors**: Network issues, timeouts, server errors
- **Non-Retryable Errors**: Client errors, invalid queries, rate limits
- **Backoff Strategy**: Configurable delays between retry attempts
- **Transport Fallback**: Automatic fallback to next available protocol

## Performance Characteristics

### Timing and Metadata

Every lookup provides comprehensive performance metrics:

```typescript
const result = await unifiedLookup('example.com', { collectMetadata: true });

console.log(`Total time: ${result.totalTime}ms`);
console.log(`Attempts: ${result.attempts.length}`);

result.metadata.attempts.forEach(attempt => {
  console.log(`${attempt.protocol}: ${attempt.success ? 'SUCCESS' : 'FAILED'}`);
});
```

### Optimization Features

- **Concurrent Queries**: Batch processing with configurable concurrency
- **Connection Reuse**: Efficient transport instance management
- **Smart Caching**: TLD eligibility caching for repeated queries
- **Timeout Management**: Separate connect and response timeouts

## Integration with Existing Codebase

### Backward Compatibility

The integration layer provides legacy compatibility:

```typescript
// Legacy mode adds familiar fields
const result = await unifiedLookup('example.com', { legacyMode: true });
console.log(result.raw);           // Raw response text
console.log(result.server_used);   // Server hostname  
console.log(result.query_time);    // Response time
console.log(result.referral_chain); // Server referral chain
```

### Migration Path

1. **Phase 1**: Use integration layer alongside existing code
2. **Phase 2**: Gradually replace direct WHOIS calls with unified lookups  
3. **Phase 3**: Deprecate old interfaces in favor of coordinator system

### Coexistence

The coordinator system is designed to coexist with existing code:

- **No Breaking Changes**: Existing functionality continues to work
- **Opt-In Usage**: New features available when explicitly requested
- **Shared Infrastructure**: Reuses existing transport implementations
- **Consistent Interfaces**: Similar patterns and error handling

## Configuration Options

### Coordinator Options

```typescript
interface CoordinatorOptions {
  preferRdap?: boolean;           // Prefer RDAP over WHOIS (default: true)
  timeout?: number;               // Total operation timeout (default: 30000ms)  
  maxAttempts?: number;           // Maximum transport attempts (default: 3)
  enableFallback?: boolean;       // Enable protocol fallback (default: true)
  fallbackOrder?: TransportProtocol[]; // Custom fallback order
  retryableErrors?: boolean;      // Retry on transient errors (default: true)
  rateLimitBackoff?: number;      // Rate limit backoff delay (default: 5000ms)
  collectMetadata?: boolean;      // Rich metadata collection (default: true)
}
```

### Transport-Specific Options

Each transport accepts specific configuration:

- **RDAP**: Custom headers, endpoint validation, conformance checking
- **WHOIS**: Query formatting, encoding detection, referral following  
- **Metadata**: DNS resolver options, timeout configuration, analysis depth

## Testing and Validation

### Test Coverage

The coordinator system includes comprehensive tests:

- **Unit Tests**: Individual transport implementations
- **Integration Tests**: End-to-end coordinator functionality
- **TLD Tests**: Compound TLD detection and eligibility
- **Error Tests**: All error conditions and edge cases
- **Performance Tests**: Timeout handling and retry logic

### Demo and Examples

Run the comprehensive demo to see all features:

```bash
npm run demo:coordinator
# or
node examples/coordinator-demo.ts
```

The demo covers:
- Basic usage patterns
- Protocol-specific lookups
- Different query types (domain, IP, ASN)
- Batch processing
- Advanced configuration
- Error handling scenarios
- Performance analysis

## Future Enhancements

### Planned Features

1. **Response Caching**: Intelligent caching of successful lookups
2. **Rate Limiting**: Built-in rate limiting for respectful querying
3. **Metrics Collection**: Prometheus/OpenTelemetry integration
4. **Custom Transports**: Plugin system for additional protocols
5. **Load Balancing**: Multiple servers per transport with failover

### Extensibility Points

The system is designed for extension:

- **Transport Factory**: Easy registration of new transport protocols
- **TLD Data Sources**: Pluggable TLD information providers
- **Error Handlers**: Custom error processing and recovery
- **Metadata Collectors**: Additional metadata sources and analyzers

## Conclusion

The RDAP/WHOIS Coordinator System represents a significant modernization of domain and network resource lookups. By providing intelligent protocol selection, comprehensive error handling, and rich metadata collection, it enables applications to leverage the best of both modern RDAP and traditional WHOIS protocols while maintaining backward compatibility and providing a migration path for existing code.

The system's modular design, extensive configuration options, and robust error handling make it suitable for both simple applications and complex enterprise systems that require reliable, high-performance registry data access.