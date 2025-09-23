import net from 'node:net';
import { toASCII } from 'node:punycode';
import * as chardet from 'chardet';
import * as iconv from 'iconv-lite';

export interface WhoisOptions {
  server?: string;
  port?: number;          // default 43
  timeoutMs?: number;     // default 6000
  kind?: 'domain'|'ip'|'asn';
  follow?: boolean;       // follow referral once
  signal?: AbortSignal;
  maxBytes?: number;      // default 1.5MB
}

export type WhoisResult = {
  server: string;
  query: string;
  raw: string;            // decoded (UTF-8) for now
  chain?: { server: string; raw: string }[];
};

export async function whois(input: string, opts: WhoisOptions = {}): Promise<WhoisResult> {
  const kind = opts.kind ?? inferKind(input);
  const q = normalizeQuery(input, kind);
  const server = opts.server ?? bootstrapServer(q, kind);
  const raw = await tcpQuery(server, 43, queryLine(q, server), opts);
  const referred = extractReferral(raw);
  if (opts.follow !== false && referred && referred !== server) {
    const raw2 = await tcpQuery(referred, 43, queryLine(q, referred), opts);
    return { server: referred, query: q, raw: raw2, chain: [{ server, raw }] };
  }
  return { server, query: q, raw };
}

// --- helpers (you’ll extend these) ---
function inferKind(s: string): 'domain'|'ip'|'asn' {
  if (/^AS\d+$/i.test(s)) return 'asn';
  if (/^\d{1,3}(\.\d{1,3}){3}$|^[a-f0-9:]+$/i.test(s)) return 'ip';
  return 'domain';
}
function normalizeQuery(q: string, kind: WhoisResult['query'] extends never ? never : 'domain'|'ip'|'asn') {
  return kind === 'domain' ? toASCII(q.trim().toLowerCase()) : q.trim();
}
function bootstrapServer(q: string, kind: 'domain'|'ip'|'asn'): string {
  // Seed maps for IANA/RIR and a few common TLDs for fast boots
  // - IP/ASN: start at IANA to get authoritative RIR referral, then follow once
  // - Domain: short-circuit popular TLDs; otherwise default to Verisign
  if (kind === 'ip' || kind === 'asn') return 'whois.iana.org';
  const lastDot = q.lastIndexOf('.');
  const tld = lastDot > -1 ? q.slice(lastDot + 1).toLowerCase() : q.toLowerCase();
  // Fast path whois servers for common/public TLDs
  const TLD_SERVER: Record<string, string> = {
    // gTLDs (Verisign)
    com: 'whois.verisign-grs.com',
    net: 'whois.verisign-grs.com',
    edu: 'whois.verisign-grs.com',
    name: 'whois.verisign-grs.com',
    // gTLDs (various)
    org: 'whois.pir.org',
    info: 'whois.afilias.net',
    biz: 'whois.nic.biz',
    xyz: 'whois.nic.xyz',
    io: 'whois.nic.io',
    app: 'whois.nic.google',
    dev: 'whois.nic.google',
    // ccTLDs
    de: 'whois.denic.de',
    uk: 'whois.nic.uk',
    jp: 'whois.jprs.jp',
    ru: 'whois.tcinet.ru',
    br: 'whois.registro.br',
    fr: 'whois.afnic.fr',
    ca: 'whois.cira.ca',
    cn: 'whois.cnnic.cn',
  };
  if (TLD_SERVER[tld]) return TLD_SERVER[tld];
  return 'whois.verisign-grs.com';
}
function queryLine(q: string, _server: string) { return `${q}\r\n`; }
function extractReferral(s: string): string | null {
  const m = s.match(/whois server:\s*([^\s]+)/i);
  return m?.[1]?.toLowerCase() ?? null;
}

async function tcpQuery(host: string, port: number, line: string, opts: WhoisOptions): Promise<string> {
  const timeout = opts.timeoutMs ?? 6000;
  const max = opts.maxBytes ?? Math.floor(1.5 * 1024 * 1024);
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    let bytes = 0;
    const chunks: Buffer[] = [];
    const timer = setTimeout(() => socket.destroy(new Error('ETIMEDOUT')), timeout);
    const onAbort = () => socket.destroy(new Error('AbortError'));
    if (opts.signal) {
      if (opts.signal.aborted) return reject(new Error('AbortError'));
      opts.signal.addEventListener('abort', onAbort, { once: true });
    }
    socket.once('connect', () => socket.write(line));
    socket.on('data', (chunk: Buffer) => {
      bytes += chunk.length;
      if (bytes > max) { socket.destroy(new Error('EMAXSIZE')); return; }
      // Accumulate raw bytes; decode once after detecting encoding
      chunks.push(chunk);
    });
    socket.once('error', (err: Error) => { cleanup(); reject(err); });
    socket.once('close', () => {
      try {
        const buf = Buffer.concat(chunks);
        // Fast path: many WHOIS servers are UTF-8/ASCII
        let enc = chardet.detect(buf) || 'UTF-8';
        // Normalize a few common aliases
        enc = enc.toString().toLowerCase();
        if (enc === 'ascii') enc = 'utf-8';
        if (enc === 'utf8') enc = 'utf-8';
        const str = iconv.decode(buf, enc);
        cleanup();
        resolve(str);
      } catch (e) {
        // Fallback: decode as UTF-8
        try {
          const str = Buffer.concat(chunks).toString('utf8');
          cleanup();
          resolve(str);
        } catch (e2) {
          cleanup();
          reject(e2 as Error);
        }
      }
    });
    function cleanup() {
      clearTimeout(timer);
      if (opts.signal) opts.signal.removeEventListener('abort', onAbort);
    }
  });
}
