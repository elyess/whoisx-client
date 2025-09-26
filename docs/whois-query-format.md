# WHOIS Query Format Consolidation

## Goals

Consolidate query formatting and server resolution logic into a centralized `src/whois/queryFormat.ts` module to:

- **Eliminate duplicate normalization** across WHOIS and RDAP transports
- **Centralize query classification** (domain, IPv4, IPv6, CIDR, ASN)
- **Standardize query formatting** for both WHOIS and RDAP protocols
- **Unify server resolution** with static maps + IANA bootstrap fallback
- **Provide consistent caching** for bootstrap data

## Scope

### Inputs Supported
- **Domains**: `example.com`, `EXAMPLE.COM.`, internationalized domains (`пример.рф`), punycode (`xn--e1afmkfd.xn--p1ai`)
- **IPv4 addresses**: `8.8.8.8`, `192.168.1.1`
- **IPv6 addresses**: `2001:db8::1`, `[2001:db8::1]` (with/without brackets), zone IDs (`fe80::1%eth0`)
- **IP CIDR blocks**: `192.168.1.0/24`, `2001:db8::/32`
- **ASNs**: `AS13335`, `as15169`, bare numbers `13335` (context-dependent)

### Outputs Provided
- **Normalized form**: Canonical representation for consistent processing
- **WHOIS query string**: Protocol-appropriate query format
- **RDAP path**: URL path segment for RDAP endpoints
- **Resolved servers**: WHOIS hosts and RDAP base URLs with source metadata

## Public API

```typescript
// Types
type QueryKind = 'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn';

interface NormalizedQuery {
  input: string;        // Original input
  kind: QueryKind;      // Classified type
  value: string;        // Canonical normalized value
  labels?: string[];    // Domain labels (for domains only)
}

interface ResolvedServers {
  whoisHost?: string;           // WHOIS server hostname
  rdapBaseUrls: string[];       // RDAP base URLs (ordered by preference)
  source: 'static' | 'bootstrap' | 'fallback';  // Resolution method used
}

interface ResolveOptions {
  preferBootstrap?: boolean;    // Prefer IANA bootstrap over static data
  offline?: boolean;           // Disable network requests
  cacheTTLms?: number;         // Cache TTL in milliseconds (default: 1 hour)
  fetch?: (url: string) => Promise<any>;  // Injectable fetch for testing
}

// Core API
export function inferKind(input: string): QueryKind;
export function normalizeQuery(input: string): NormalizedQuery;
export function toWhoisQuery(normalized: NormalizedQuery): string;
export function toRdapPath(normalized: NormalizedQuery): string;
export function resolveServers(normalized: NormalizedQuery, opts?: ResolveOptions): Promise<ResolvedServers>;
```

## Examples

### Domain Processing
```typescript
const query = normalizeQuery('EXAMPLE.COM.');
// { input: 'EXAMPLE.COM.', kind: 'domain', value: 'example.com', labels: ['example', 'com'] }

toWhoisQuery(query);    // 'example.com'
toRdapPath(query);      // 'domain/example.com'

const servers = await resolveServers(query);
// { whoisHost: 'whois.verisign-grs.com', rdapBaseUrls: ['https://rdap.verisign.com/com/v1/'], source: 'static' }
```

### IP Processing
```typescript
const query = normalizeQuery('8.8.8.8');
// { input: '8.8.8.8', kind: 'ipv4', value: '8.8.8.8' }

toWhoisQuery(query);    // '8.8.8.8'
toRdapPath(query);      // 'ip/8.8.8.8'

const servers = await resolveServers(query);
// { whoisHost: 'whois.arin.net', rdapBaseUrls: ['https://rdap.arin.net/registry/'], source: 'static' }
```

### ASN Processing
```typescript
const query = normalizeQuery('AS13335');
// { input: 'AS13335', kind: 'asn', value: '13335' }

toWhoisQuery(query);    // 'AS13335'
toRdapPath(query);      // 'autnum/13335'
```

## Edge Cases Policy

### Domain Normalization
- **Case sensitivity**: Always lowercase (`EXAMPLE.COM` → `example.com`)
- **Trailing dots**: Strip trailing dots (`example.com.` → `example.com`)
- **IDN handling**: Convert to punycode (`пример.рф` → `xn--e1afmkfd.xn--p1ai`)
- **Invalid characters**: Preserve for downstream validation

### IP Address Normalization
- **IPv6 zones**: Strip zone identifiers (`fe80::1%eth0` → `fe80::1`)
- **IPv6 brackets**: Remove URL brackets (`[2001:db8::1]` → `2001:db8::1`)
- **IPv6 canonicalization**: Use standard compressed format
- **CIDR validation**: Ensure mask bits are valid for address type

### ASN Interpretation
- **Prefix handling**: Accept with/without AS prefix (`AS13335`, `13335`)
- **Case normalization**: Accept mixed case (`as13335` → `13335`)
- **Bare numbers**: Interpret as ASN only when explicitly prefixed or in ASN context

## Server Resolution Strategy

### Static Data Sources
- **TLD-to-WHOIS mapping**: Curated list of common TLDs → WHOIS servers
- **RDAP bootstrap seed**: Minimal bootstrap data for DNS, IP, and ASN queries
- **RIR mappings**: Regional Internet Registry endpoints for IP/ASN lookups

### IANA Bootstrap Fallback
When static data is insufficient or `preferBootstrap: true`:
- **DNS**: Fetch `https://data.iana.org/rdap/dns.json`
- **IPv4**: Fetch `https://data.iana.org/rdap/ipv4.json`
- **IPv6**: Fetch `https://data.iana.org/rdap/ipv6.json`
- **ASN**: Fetch `https://data.iana.org/rdap/asn.json`

### Caching Strategy
- **In-memory cache**: Bootstrap results cached by category (dns/ip/asn)
- **TTL-based expiration**: Configurable cache TTL (default: 1 hour)
- **Offline mode**: Skip network requests when `offline: true`

### Fallback Behavior
When no specific server is found:
- **Domains**: `whoisHost: 'whois.iana.org'`, `rdapBaseUrls: ['https://rdap.org/']`
- **IP/ASN**: `whoisHost: 'whois.iana.org'`, `rdapBaseUrls: ['https://rdap.apnic.net/']`

## Non-Goals

- **New transport protocols**: Not adding support for new protocols beyond WHOIS TCP and RDAP HTTP
- **Public API changes**: Existing `lookupDomain`/`lookupIp` functions remain unchanged
- **Query parsing**: Not parsing WHOIS response content, only formatting queries
- **Server-specific flags**: Transport-layer concerns remain in individual transport modules

## Implementation Notes

### Dependencies
- **ipaddr.js**: IP address parsing and canonicalization
- **punycode**: IDN domain encoding (via `node:punycode` or standalone)

### Error Handling
- **Invalid inputs**: Preserve input, let downstream validators handle errors
- **Network failures**: Fall back to static data when bootstrap requests fail
- **Malformed bootstrap**: Validate bootstrap responses to prevent SSRF/injection

### Testing Strategy
- **Unit tests**: Comprehensive coverage of all input types and edge cases
- **Integration tests**: End-to-end testing with both transports
- **Offline testing**: All tests must work without network access
- **Bootstrap mocking**: Simulate IANA bootstrap responses for deterministic tests