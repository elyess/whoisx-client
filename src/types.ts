import type { WhoisError, WhoisErrorCode } from './errors.js';

export type QueryKind = 'domain' | 'ipv4' | 'ipv6' | 'ip-cidr' | 'asn';

export type TransportStrategy = 'auto' | 'rdap' | 'whois';

export type LookupProtocol = 'rdap' | 'whois';

export interface NormalizedQuery {
  readonly input: string;
  readonly kind: QueryKind;
  /** ACE punycode domain, compressed IP/CIDR, or numeric ASN */
  readonly value: string;
  /** Unicode form when the domain is an IDN */
  readonly unicode?: string;
  readonly tld?: string;
  readonly labels?: readonly string[];
}

export interface ResolvedServers {
  readonly whoisHost: string | null;
  readonly whoisPort: number;
  readonly rdapBaseUrls: readonly string[];
  readonly source: 'static' | 'bootstrap' | 'fallback';
}

export interface ResolveServersOptions {
  /** Skip live IANA RDAP bootstrap fetches (default: false) */
  readonly offline?: boolean;
  /** Cache TTL in ms for live IANA bootstrap responses (default: 3600000) */
  readonly bootstrapTtlMs?: number;
  readonly fetch?: typeof globalThis.fetch;
  readonly signal?: AbortSignal;
}

export type EncodingSource =
  | 'bom'
  | 'http-header'
  | 'hint'
  | 'detected'
  | 'utf8-fast'
  | 'fallback'
  | 'empty';

export type EncodingProfile = 'whois' | 'rdap';

export interface EncodingMetadata {
  readonly detected: string;
  readonly fromHeader?: string;
  readonly source: EncodingSource;
  readonly confidence?: number;
  readonly hadErrors: boolean;
  readonly wasTranscoded: boolean;
}

export interface DecodeOptions {
  readonly httpContentType?: string;
  readonly charsetHint?: string;
  readonly tldHint?: string;
  readonly profile?: EncodingProfile;
}

export interface DecodeResult {
  readonly text: string;
  readonly encoding: 'utf-8';
  readonly meta: EncodingMetadata;
}

export type ReferralSource = 'registrar' | 'registry' | 'iana' | 'notice' | 'other';

export type ReferralScheme = 'whois' | 'rwhois' | 'http' | 'https' | null;

export interface Referral {
  readonly host: string;
  readonly port?: number;
  readonly scheme: ReferralScheme;
  readonly source: ReferralSource;
  readonly rawLine: string;
  readonly followable: boolean;
}

export type TransportHopStatus = 'ok' | 'timeout' | 'not_found' | 'error' | 'aborted';

export interface TransportHop {
  readonly protocol: LookupProtocol;
  readonly server: string;
  readonly port?: number;
  readonly startedAt: string;
  readonly durationMs: number;
  readonly bytesReceived?: number;
  readonly status: TransportHopStatus;
  readonly errorCode?: WhoisErrorCode;
  readonly note?: string;
}

export interface WhoisTcpOptions {
  readonly host: string;
  readonly port?: number;
  readonly query: string;
  readonly connectTimeoutMs?: number;
  readonly responseTimeoutMs?: number;
  readonly maxBytes?: number;
  /** Resolve with truncated buffer instead of throwing max_size_exceeded */
  readonly truncateOnMaxBytes?: boolean;
  readonly retries?: number;
  readonly backoffMs?: number;
  readonly queryTerminator?: string;
  readonly bindAddress?: string;
  /** Reject connections whose DNS resolves to loopback, private, or link-local IPs */
  readonly blockPrivateIps?: boolean;
  readonly signal?: AbortSignal;
}

export interface WhoisTcpResult {
  readonly buffer: Buffer;
  readonly elapsedMs: number;
  readonly referral: Referral | null;
  readonly referralHost: string | null;
  readonly truncated: boolean;
  readonly remote: {
    readonly host: string;
    readonly port: number;
  };
  readonly attempts: number;
}

export interface RdapHttpOptions {
  readonly url?: string;
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly retries?: number;
  readonly maxBytes?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly signal?: AbortSignal;
  readonly fetch?: typeof globalThis.fetch;
}

export interface RdapHttpResult {
  readonly buffer: Buffer;
  readonly status: number;
  readonly url: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly charsetFromHeader?: string;
  readonly elapsedMs: number;
  readonly attempts: number;
}

export interface RdapLink {
  readonly value?: string;
  readonly rel?: string;
  readonly href?: string;
  readonly type?: string;
  readonly title?: string;
}

export interface RdapEvent {
  readonly eventAction?: string;
  readonly eventActor?: string;
  readonly eventDate?: string;
}

export interface RdapNameserver {
  readonly objectClassName?: string;
  readonly ldhName?: string;
  readonly unicodeName?: string;
  readonly ipAddresses?: {
    readonly v4?: readonly string[];
    readonly v6?: readonly string[];
  };
}

export interface RdapPublicId {
  readonly type?: string;
  readonly identifier?: string;
}

export interface RdapEntity {
  readonly objectClassName?: string;
  readonly handle?: string;
  readonly roles?: readonly string[];
  readonly vcardArray?: readonly unknown[];
  readonly publicIds?: readonly RdapPublicId[];
  readonly entities?: readonly RdapEntity[];
  readonly links?: readonly RdapLink[];
  readonly events?: readonly RdapEvent[];
  readonly status?: readonly string[];
}

export interface RdapNotice {
  readonly title?: string;
  readonly type?: string;
  readonly description?: readonly string[];
  readonly links?: readonly RdapLink[];
}

export interface RdapResponse {
  readonly objectClassName?: string;
  readonly handle?: string;
  readonly ldhName?: string;
  readonly unicodeName?: string;
  readonly status?: readonly string[];
  readonly rdapConformance?: readonly string[];
  readonly links?: readonly RdapLink[];
  readonly events?: readonly RdapEvent[];
  readonly nameservers?: readonly RdapNameserver[];
  readonly secureDNS?: {
    readonly zoneSigned?: boolean;
    readonly delegationSigned?: boolean;
    readonly maxSigLife?: number;
    readonly dsData?: readonly Record<string, unknown>[];
    readonly keyData?: readonly Record<string, unknown>[];
  };
  readonly entities?: readonly RdapEntity[];
  readonly notices?: readonly RdapNotice[];
  readonly remarks?: readonly RdapNotice[];
  readonly startAddress?: string;
  readonly endAddress?: string;
  readonly ipVersion?: string;
  readonly country?: string;
  readonly name?: string;
  readonly type?: string;
  readonly startAutnum?: number;
  readonly endAutnum?: number;
  readonly cidr0_cidrs?: readonly {
    readonly v4prefix?: string;
    readonly v6prefix?: string;
    readonly length?: number;
  }[];
  readonly [key: string]: unknown;
}

export interface WhoisLookupOptions {
  readonly host?: string;
  readonly port?: number;
  readonly connectTimeoutMs?: number;
  readonly responseTimeoutMs?: number;
  readonly queryTemplate?: string;
  readonly queryTerminator?: string;
  readonly bindAddress?: string;
}

export interface RdapLookupOptions {
  readonly url?: string;
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly fetch?: typeof globalThis.fetch;
}

export interface LookupOptions {
  /** Overall timeout in ms (default: 10000) */
  readonly timeoutMs?: number;
  /** 'auto' tries RDAP then WHOIS; 'rdap' and 'whois' force one protocol (default: 'auto') */
  readonly transport?: TransportStrategy;
  /** Try RDAP before WHOIS when transport is 'auto' (default: true) */
  readonly preferRdap?: boolean;
  /** Max WHOIS referral hops; 0 disables following (default: 3) */
  readonly follow?: number;
  /** Retries per transport on transient errors (default: 2) */
  readonly retries?: number;
  /** Max response size in bytes (default: 2 MiB) */
  readonly maxResponseSize?: number;
  /** Use bundled tables only, no live IANA bootstrap requests (default: false) */
  readonly offline?: boolean;
  readonly signal?: AbortSignal;
  readonly whois?: WhoisLookupOptions;
  readonly rdap?: RdapLookupOptions;
}

export interface LookupMeta {
  readonly durationMs: number;
  readonly serverChain: readonly string[];
  readonly hops: readonly TransportHop[];
  readonly detectedEncoding: string;
  readonly encodingMeta: EncodingMetadata;
  readonly truncated: boolean;
  readonly rdapConformance?: readonly string[];
}

export interface LookupResult {
  readonly query: string;
  readonly normalizedQuery: string;
  readonly kind: QueryKind;
  readonly protocol: LookupProtocol;
  readonly tld?: string;
  readonly raw: string;
  readonly rdap?: RdapResponse;
  readonly encoding: 'utf-8';
  readonly source: string;
  readonly meta: LookupMeta;
}

export interface BatchLookupOptions extends LookupOptions {
  /** Maximum concurrent lookups (default: 3) */
  readonly concurrency?: number;
}

export type BatchSettledResult =
  | { readonly query: string; readonly ok: true; readonly result: LookupResult }
  | { readonly query: string; readonly ok: false; readonly error: WhoisError };
