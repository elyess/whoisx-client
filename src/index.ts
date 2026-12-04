export {
  lookup,
  lookupAsn,
  lookupDomain,
  lookupDomains,
  lookupIp,
  lookupMany,
} from './lookup.js';

export { toAsciiDomain, toUnicodeDomain } from './query/idn.js';
export {
  extractTld,
  inferKind,
  normalizeQuery,
  toRdapPath,
  toWhoisQuery,
} from './query/normalize.js';
export {
  clearBootstrapCache,
  getSupportedTlds,
  getTldInfo,
  isSupportedTld,
  resolveServers,
  resolveServersAsync,
} from './query/resolve.js';

export { parseReferral } from './transport/referral.js';
export { formatRdapAsText, parseRdapJson } from './transport/rdap-format.js';
export { parseRetryAfterMs, rdapHttp, resolveRdapUrl } from './transport/rdap-http.js';
export { whoisTcp } from './transport/whois-tcp.js';

export {
  decodeToUtf8,
  normalizeCharsetName,
  parseCharsetFromContentType,
} from './util/encoding.js';
export { computeBackoffDelay, isRetryableError, retry } from './util/retry.js';
export type {
  JitterMode,
  RetryContext,
  RetryExecutionResult,
  RetryHookResult,
  RetryOptions,
} from './util/retry.js';
export {
  applySocketTimeout,
  createTimeoutSignal,
  raceAbortSignals,
  TimeoutError,
  withTimeout,
} from './util/timeout.js';

export {
  createMaxSizeError,
  createRetryExhaustedError,
  createTimeoutError,
  isWhoisError,
  mapToWhoisError,
  WhoisError,
} from './errors.js';
export type { TimeoutPhase, WhoisErrorCode, WhoisErrorDetails } from './errors.js';

export { TLD_DATA_GENERATED_AT } from './data/tlds.js';
export type { TldEntry } from './data/tlds.js';
export { RIR_SERVERS } from './data/rir.js';
export type { RirId, RirInfo } from './data/rir.js';

export type {
  BatchLookupOptions,
  BatchSettledResult,
  DecodeOptions,
  DecodeResult,
  EncodingMetadata,
  EncodingProfile,
  EncodingSource,
  LookupMeta,
  LookupOptions,
  LookupProtocol,
  LookupResult,
  NormalizedQuery,
  QueryKind,
  RdapEntity,
  RdapEvent,
  RdapHttpOptions,
  RdapHttpResult,
  RdapLink,
  RdapLookupOptions,
  RdapNameserver,
  RdapNotice,
  RdapPublicId,
  RdapResponse,
  Referral,
  ReferralScheme,
  ReferralSource,
  ResolvedServers,
  ResolveServersOptions,
  TransportHop,
  TransportHopStatus,
  TransportStrategy,
  WhoisLookupOptions,
  WhoisTcpOptions,
  WhoisTcpResult,
} from './types.js';
