import { isWhoisError, mapToWhoisError, WhoisError } from './errors.js';
import { normalizeQuery, toWhoisQuery } from './query/normalize.js';
import { resolveServersAsync } from './query/resolve.js';
import { formatRdapAsText, parseRdapJson } from './transport/rdap-format.js';
import { rdapHttp, resolveRdapUrl } from './transport/rdap-http.js';
import { whoisTcp } from './transport/whois-tcp.js';
import type {
  BatchLookupOptions,
  BatchSettledResult,
  LookupOptions,
  LookupResult,
  NormalizedQuery,
  TransportHop,
  TransportHopStatus,
} from './types.js';
import { decodeToUtf8 } from './util/encoding.js';
import { createTimeoutSignal } from './util/timeout.js';

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_FOLLOW = 3;
const DEFAULT_RETRIES = 2;
const DEFAULT_MAX_RESPONSE_SIZE = 2 * 1024 * 1024;
const DEFAULT_WHOIS_PORT = 43;
const DEFAULT_CONCURRENCY = 3;

function errorToHopStatus(error: WhoisError): TransportHopStatus {
  switch (error.code) {
    case 'aborted':
      return 'aborted';
    case 'timeout':
    case 'connect_timeout':
    case 'response_timeout':
    case 'rdap_timeout':
      return 'timeout';
    case 'rdap_not_found':
      return 'not_found';
    default:
      return 'error';
  }
}

async function executeRdapPhase(
  normalized: NormalizedQuery,
  rdapUrls: readonly string[],
  options: LookupOptions,
  signal: AbortSignal,
  phaseTimeoutMs: number,
  hops: TransportHop[],
  serverChain: string[],
  overallStart: number,
): Promise<{ result?: LookupResult; lastError?: WhoisError }> {
  const targets: Array<{ url?: string; baseUrl?: string }> = [];

  if (options.rdap?.url) {
    targets.push({ url: options.rdap.url });
  } else if (options.rdap?.baseUrl) {
    targets.push({ baseUrl: options.rdap.baseUrl });
  } else {
    for (const baseUrl of rdapUrls) {
      targets.push({ baseUrl });
    }
  }

  let lastError: WhoisError | undefined;
  const phaseTimeout = createTimeoutSignal(phaseTimeoutMs, signal);

  try {
    for (const target of targets) {
      if (signal.aborted) {
        lastError = mapToWhoisError(signal.reason, 'aborted');
        break;
      }
      if (phaseTimeout.didTimeout()) {
        lastError = new WhoisError(
          'rdap_timeout',
          `RDAP phase timed out after ${phaseTimeoutMs}ms`,
        );
        break;
      }

      const requestUrl = resolveRdapUrl(normalized, target);
      const hopStart = Date.now();
      const startedAt = new Date(hopStart).toISOString();
      serverChain.push(requestUrl);

      try {
        const response = await rdapHttp(normalized, {
          url: requestUrl,
          timeoutMs: options.rdap?.timeoutMs ?? phaseTimeoutMs,
          retries: options.retries ?? DEFAULT_RETRIES,
          maxBytes: options.maxResponseSize ?? DEFAULT_MAX_RESPONSE_SIZE,
          ...(options.rdap?.headers !== undefined && { headers: options.rdap.headers }),
          ...(options.rdap?.fetch !== undefined && { fetch: options.rdap.fetch }),
          signal: phaseTimeout.signal,
        });

        const { data, decoded } = parseRdapJson(response.buffer, {
          ...(response.headers['content-type'] !== undefined && {
            httpContentType: response.headers['content-type'],
          }),
          server: response.url,
        });

        const raw = formatRdapAsText(data, response.url);

        hops.push({
          protocol: 'rdap',
          server: response.url,
          startedAt,
          durationMs: Date.now() - hopStart,
          bytesReceived: response.buffer.length,
          status: 'ok',
        });

        return {
          result: {
            query: normalized.input,
            normalizedQuery: normalized.value,
            kind: normalized.kind,
            protocol: 'rdap',
            ...(normalized.tld !== undefined && { tld: normalized.tld }),
            raw,
            rdap: data,
            encoding: 'utf-8',
            source: response.url,
            meta: {
              durationMs: Date.now() - overallStart,
              serverChain,
              hops,
              detectedEncoding: decoded.meta.detected,
              encodingMeta: decoded.meta,
              truncated: false,
              ...(data.rdapConformance !== undefined && { rdapConformance: data.rdapConformance }),
            },
          },
        };
      } catch (err) {
        const mapped =
          phaseTimeout.didTimeout() && !signal.aborted
            ? new WhoisError('rdap_timeout', `RDAP request timed out after ${phaseTimeoutMs}ms`, {
                server: requestUrl,
                cause: err,
              })
            : mapToWhoisError(err, 'transport_failure', { server: requestUrl });
        hops.push({
          protocol: 'rdap',
          server: requestUrl,
          startedAt,
          durationMs: Date.now() - hopStart,
          status: errorToHopStatus(mapped),
          errorCode: mapped.code,
          note: mapped.message,
        });
        lastError = mapped;

        if (mapped.code === 'aborted' || phaseTimeout.didTimeout()) {
          break;
        }
      }
    }
  } finally {
    phaseTimeout.clear();
  }

  return lastError ? { lastError } : {};
}

async function executeWhoisPhase(
  normalized: NormalizedQuery,
  initialHost: string,
  initialPort: number,
  options: LookupOptions,
  signal: AbortSignal,
  hops: TransportHop[],
  serverChain: string[],
  overallStart: number,
): Promise<LookupResult> {
  const maxFollow = Math.max(0, options.follow ?? DEFAULT_FOLLOW);
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const connectTimeoutMs = options.whois?.connectTimeoutMs ?? Math.min(timeoutMs, 5_000);
  const responseTimeoutMs = options.whois?.responseTimeoutMs ?? timeoutMs;
  const maxBytes = options.maxResponseSize ?? DEFAULT_MAX_RESPONSE_SIZE;
  const retries = options.retries ?? DEFAULT_RETRIES;

  let currentHost = initialHost;
  let currentPort = initialPort;
  let followsDone = 0;

  const visited = new Set<string>();
  let bestResponse:
    | {
        buffer: Buffer;
        host: string;
        truncated: boolean;
      }
    | undefined;

  for (;;) {
    if (signal.aborted) {
      throw mapToWhoisError(signal.reason, 'aborted', { server: currentHost });
    }

    const serverKey = `${currentHost.toLowerCase()}:${currentPort}`;
    visited.add(serverKey);
    serverChain.push(currentHost);

    const wireQuery = toWhoisQuery(normalized, currentHost, options.whois?.queryTemplate);
    const hopStart = Date.now();
    const startedAt = new Date(hopStart).toISOString();

    try {
      const tcpResult = await whoisTcp({
        host: currentHost,
        port: currentPort,
        query: wireQuery,
        connectTimeoutMs,
        responseTimeoutMs,
        maxBytes,
        retries,
        ...(options.whois?.queryTerminator !== undefined && {
          queryTerminator: options.whois.queryTerminator,
        }),
        ...(options.whois?.bindAddress !== undefined && {
          bindAddress: options.whois.bindAddress,
        }),
        ...(followsDone > 0 && { blockPrivateIps: true }),
        signal,
      });

      hops.push({
        protocol: 'whois',
        server: currentHost,
        port: currentPort,
        startedAt,
        durationMs: Date.now() - hopStart,
        bytesReceived: tcpResult.buffer.length,
        status: 'ok',
        ...(tcpResult.referral !== null && { note: `Referred to ${tcpResult.referral.host}` }),
      });

      bestResponse = {
        buffer: tcpResult.buffer,
        host: currentHost,
        truncated: tcpResult.truncated,
      };

      const referral = tcpResult.referral;
      if (!referral || !referral.followable || maxFollow === 0) {
        break;
      }

      const nextPort = referral.port ?? DEFAULT_WHOIS_PORT;
      const nextKey = `${referral.host.toLowerCase()}:${nextPort}`;

      if (visited.has(nextKey)) {
        break;
      }

      if (followsDone >= maxFollow) {
        throw new WhoisError(
          'referral_limit',
          `Exceeded maximum WHOIS referral depth (${maxFollow}) while following ${referral.host}`,
          { server: referral.host },
        );
      }

      followsDone++;
      currentHost = referral.host;
      currentPort = nextPort;
    } catch (err) {
      const mapped = mapToWhoisError(err, 'transport_failure', { server: currentHost });

      if (mapped.code === 'referral_limit' || mapped.code === 'aborted') {
        throw mapped;
      }

      hops.push({
        protocol: 'whois',
        server: currentHost,
        port: currentPort,
        startedAt,
        durationMs: Date.now() - hopStart,
        status: errorToHopStatus(mapped),
        errorCode: mapped.code,
        note: mapped.message,
      });

      // Keep the registry response if the downstream registrar server fails
      if (bestResponse) {
        break;
      }

      throw mapped;
    }
  }

  if (!bestResponse) {
    throw new WhoisError('transport_failure', `No WHOIS response received for ${normalized.value}`, {
      server: initialHost,
    });
  }

  const decoded = decodeToUtf8(bestResponse.buffer, {
    ...(normalized.tld !== undefined && { tldHint: normalized.tld }),
    profile: 'whois',
  });

  return {
    query: normalized.input,
    normalizedQuery: normalized.value,
    kind: normalized.kind,
    protocol: 'whois',
    ...(normalized.tld !== undefined && { tld: normalized.tld }),
    raw: decoded.text,
    encoding: 'utf-8',
    source: bestResponse.host,
    meta: {
      durationMs: Date.now() - overallStart,
      serverChain,
      hops,
      detectedEncoding: decoded.meta.detected,
      encodingMeta: decoded.meta,
      truncated: bestResponse.truncated,
    },
  };
}

async function runNormalizedLookup(
  normalized: NormalizedQuery,
  options: LookupOptions = {},
): Promise<LookupResult> {
  const overallStart = Date.now();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutHandle = createTimeoutSignal(timeoutMs, options.signal);
  const hops: TransportHop[] = [];
  const serverChain: string[] = [];

  try {
    const transport = options.transport ?? 'auto';
    const preferRdap = options.preferRdap ?? true;
    const order: readonly ('rdap' | 'whois')[] =
      transport === 'rdap'
        ? ['rdap']
        : transport === 'whois'
          ? ['whois']
          : preferRdap
            ? ['rdap', 'whois']
            : ['whois', 'rdap'];

    const servers = await resolveServersAsync(normalized, {
      ...(options.offline !== undefined && { offline: options.offline }),
      ...(options.rdap?.fetch !== undefined && { fetch: options.rdap.fetch }),
      signal: timeoutHandle.signal,
    });

    let lastError: WhoisError | undefined;

    for (let i = 0; i < order.length; i++) {
      const step = order[i];
      const hasFallback = i < order.length - 1;

      if (options.signal?.aborted) {
        throw mapToWhoisError(options.signal.reason, 'aborted');
      }

      if (step === 'rdap') {
        const rdapPhaseMs =
          hasFallback && options.rdap?.timeoutMs === undefined
            ? Math.max(1, Math.floor(timeoutMs * 0.5))
            : timeoutMs;
        const rdapAttempt = await executeRdapPhase(
          normalized,
          servers.rdapBaseUrls,
          options,
          timeoutHandle.signal,
          rdapPhaseMs,
          hops,
          serverChain,
          overallStart,
        );

        if (rdapAttempt.result) {
          return rdapAttempt.result;
        }

        if (rdapAttempt.lastError) {
          lastError = rdapAttempt.lastError;
        }

        if (options.signal?.aborted) {
          throw lastError ?? mapToWhoisError(options.signal.reason, 'aborted');
        }

        if (!hasFallback) {
          throw (
            lastError ??
            new WhoisError('rdap_unavailable', `No RDAP endpoint available for ${normalized.value}`)
          );
        }
        continue;
      }

      if (step === 'whois') {
        const whoisHost = options.whois?.host ?? servers.whoisHost;
        if (!whoisHost) {
          if (!hasFallback) {
            throw (
              lastError ??
              new WhoisError('transport_failure', `No WHOIS server available for ${normalized.value}`)
            );
          }
          continue;
        }

        const whoisPhaseTimeout =
          hasFallback && options.whois?.responseTimeoutMs === undefined
            ? createTimeoutSignal(Math.max(1, Math.floor(timeoutMs * 0.5)), timeoutHandle.signal)
            : undefined;

        try {
          return await executeWhoisPhase(
            normalized,
            whoisHost,
            options.whois?.port ?? servers.whoisPort ?? DEFAULT_WHOIS_PORT,
            options,
            whoisPhaseTimeout?.signal ?? timeoutHandle.signal,
            hops,
            serverChain,
            overallStart,
          );
        } catch (err) {
          const mapped = mapToWhoisError(err, 'transport_failure', { server: whoisHost });
          if (!hasFallback || options.signal?.aborted || mapped.code === 'referral_limit') {
            throw mapped;
          }
          lastError = mapped;
        } finally {
          whoisPhaseTimeout?.clear();
        }
      }
    }

    throw (
      lastError ??
      new WhoisError('transport_failure', `No transport available for ${normalized.value}`)
    );
  } catch (error) {
    if (options.signal?.aborted) {
      throw mapToWhoisError(options.signal.reason ?? error, 'aborted');
    }
    if (timeoutHandle.didTimeout() && !(isWhoisError(error) && error.code.includes('timeout'))) {
      throw new WhoisError('timeout', `Lookup timed out after ${timeoutMs}ms`, { cause: error });
    }
    throw mapToWhoisError(error);
  } finally {
    timeoutHandle.clear();
  }
}

/** Auto-detects domain, IP, CIDR, or ASN and runs RDAP-first with WHOIS fallback. */
export async function lookup(query: string, options: LookupOptions = {}): Promise<LookupResult> {
  const normalized = normalizeQuery(query);
  return runNormalizedLookup(normalized, options);
}

export async function lookupDomain(
  domain: string,
  options: LookupOptions = {},
): Promise<LookupResult> {
  const normalized = normalizeQuery(domain);
  if (normalized.kind !== 'domain') {
    throw new WhoisError(
      'invalid_query',
      `Expected a domain name, received ${normalized.kind}: ${domain}`,
    );
  }
  return runNormalizedLookup(normalized, options);
}

export async function lookupIp(ip: string, options: LookupOptions = {}): Promise<LookupResult> {
  const normalized = normalizeQuery(ip);
  if (normalized.kind !== 'ipv4' && normalized.kind !== 'ipv6' && normalized.kind !== 'ip-cidr') {
    throw new WhoisError(
      'invalid_query',
      `Expected an IP address or CIDR block, received ${normalized.kind}: ${ip}`,
    );
  }
  return runNormalizedLookup(normalized, options);
}

export async function lookupAsn(
  asn: string | number,
  options: LookupOptions = {},
): Promise<LookupResult> {
  const raw = typeof asn === 'number' ? `AS${asn}` : asn;
  const normalized = normalizeQuery(raw);
  if (normalized.kind !== 'asn') {
    throw new WhoisError('invalid_query', `Expected an ASN, received ${normalized.kind}: ${raw}`);
  }
  return runNormalizedLookup(normalized, options);
}

async function runBatch(
  queries: readonly string[],
  options: BatchLookupOptions,
  runner: (query: string, opts: LookupOptions) => Promise<LookupResult>,
): Promise<BatchSettledResult[]> {
  const rawConcurrency = options.concurrency ?? DEFAULT_CONCURRENCY;
  const concurrency = Number.isFinite(rawConcurrency)
    ? Math.max(1, Math.floor(rawConcurrency))
    : DEFAULT_CONCURRENCY;
  const results = new Array<BatchSettledResult>(queries.length);
  let nextIndex = 0;

  const worker = async (): Promise<void> => {
    for (;;) {
      const idx = nextIndex++;
      if (idx >= queries.length) return;
      const query = queries[idx];
      if (query === undefined) return;

      try {
        const result = await runner(query, options);
        results[idx] = { query, ok: true, result };
      } catch (error) {
        results[idx] = { query, ok: false, error: mapToWhoisError(error) };
      }
    }
  };

  const workerCount = Math.min(concurrency, queries.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

/** Runs multiple lookups with bounded concurrency and returns settled results in input order. */
export async function lookupMany(
  queries: readonly string[],
  options: BatchLookupOptions = {},
): Promise<BatchSettledResult[]> {
  return runBatch(queries, options, lookup);
}

/** Runs multiple domain lookups concurrently and throws on the first failure. */
export async function lookupDomains(
  domains: readonly string[],
  options: BatchLookupOptions = {},
): Promise<LookupResult[]> {
  const settled = await runBatch(domains, options, lookupDomain);
  const output: LookupResult[] = [];
  for (const item of settled) {
    if (!item.ok) {
      throw item.error;
    }
    output.push(item.result);
  }
  return output;
}
