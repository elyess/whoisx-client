# Types

The package builds with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `isolatedModules`. All public types are exported from the root entrypoint:

```ts
import type {
  QueryKind,
  TransportStrategy,
  LookupProtocol,
  LookupOptions,
  LookupResult,
  LookupMeta,
  BatchLookupOptions,
  BatchSettledResult,
  WhoisLookupOptions,
  RdapLookupOptions,
  NormalizedQuery,
  ResolvedServers,
  ResolveServersOptions,
  TransportHop,
  TransportHopStatus,
  Referral,
  ReferralSource,
  ReferralScheme,
  WhoisTcpOptions,
  WhoisTcpResult,
  RdapHttpOptions,
  RdapHttpResult,
  RdapResponse,
  RdapEntity,
  RdapEvent,
  RdapNameserver,
  RdapLink,
  RdapNotice,
  RdapPublicId,
  DecodeOptions,
  DecodeResult,
  EncodingMetadata,
  EncodingProfile,
  EncodingSource,
  WhoisErrorCode,
  WhoisErrorDetails,
  TimeoutPhase,
  JitterMode,
  RetryOptions,
  RetryContext,
  RetryHookResult,
  RetryExecutionResult,
  TldEntry,
  RirId,
  RirInfo,
} from '@elyessz/whoisx-client';
```

## Core unions

```ts
type QueryKind = 'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn';

type TransportStrategy = 'auto' | 'rdap' | 'whois';

type LookupProtocol = 'rdap' | 'whois';

type WhoisErrorCode =
  | 'invalid_query'
  | 'timeout'
  | 'connect_timeout'
  | 'response_timeout'
  | 'aborted'
  | 'referral_limit'
  | 'transport_failure'
  | 'rdap_unavailable'
  | 'rdap_timeout'
  | 'rdap_not_found'
  | 'rate_limited'
  | 'retry_exhausted'
  | 'max_size_exceeded';

type RirId = 'arin' | 'ripe' | 'apnic' | 'lacnic' | 'afrinic';
```

## Metadata types

```ts
interface LookupMeta {
  readonly durationMs: number;
  readonly serverChain: readonly string[];
  readonly hops: readonly TransportHop[];
  readonly detectedEncoding: string;
  readonly encodingMeta: EncodingMetadata;
  readonly truncated: boolean;
  readonly rdapConformance?: readonly string[];
}

interface TransportHop {
  readonly protocol: 'rdap' | 'whois';
  readonly server: string;
  readonly port?: number;
  readonly startedAt: string;
  readonly durationMs: number;
  readonly bytesReceived?: number;
  readonly status: 'ok' | 'timeout' | 'not_found' | 'error' | 'aborted';
  readonly errorCode?: WhoisErrorCode;
  readonly note?: string;
}

type BatchSettledResult =
  | { readonly query: string; readonly ok: true; readonly result: LookupResult }
  | { readonly query: string; readonly ok: false; readonly error: WhoisError };
```
