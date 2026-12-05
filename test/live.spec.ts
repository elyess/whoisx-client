import { describe, expect, it } from 'vitest';

import { lookup, lookupAsn, lookupDomain, lookupIp, lookupMany } from '../src/lookup.js';

const RUN_LIVE = process.env['WHOISX_LIVE_TESTS'] === '1';

describe.runIf(RUN_LIVE)('live network lookups (real hostnames, IPs, CIDRs, ASNs)', () => {
  it(
    'looks up real gTLD domains via RDAP and WHOIS TCP',
    async () => {
      const rdapRes = await lookupDomain('example.com', { timeoutMs: 15_000 });
      expect(rdapRes.kind).toBe('domain');
      expect(rdapRes.normalizedQuery).toBe('example.com');
      expect(rdapRes.protocol).toBe('rdap');
      expect(rdapRes.raw.toLowerCase()).toContain('example.com');

      const whoisRes = await lookupDomain('google.com', {
        transport: 'whois',
        timeoutMs: 15_000,
      });
      expect(whoisRes.protocol).toBe('whois');
      expect(whoisRes.raw.toLowerCase()).toContain('google.com');
      expect(whoisRes.meta.serverChain.length).toBeGreaterThanOrEqual(1);
    },
    30_000,
  );

  it(
    'looks up real ccTLDs and Unicode IDN domains (.de, .uk, .fr, .jp, .org)',
    async () => {
      const [de, uk, fr, jp, org] = await Promise.all([
        lookupDomain('denic.de', { timeoutMs: 15_000 }),
        lookupDomain('bbc.co.uk', { timeoutMs: 15_000 }),
        lookupDomain('afnic.fr', { timeoutMs: 15_000 }),
        lookupDomain('jprs.jp', { timeoutMs: 15_000 }),
        lookupDomain('wikipedia.org', { timeoutMs: 15_000 }),
      ]);

      expect(de.raw.toLowerCase()).toContain('denic.de');
      expect(uk.raw.toLowerCase()).toContain('bbc.co.uk');
      expect(fr.raw.toLowerCase()).toContain('afnic.fr');
      expect(jp.raw.toLowerCase()).toContain('jprs.jp');
      expect(org.raw.toLowerCase()).toContain('wikipedia.org');

      const idn = await lookupDomain('bücher.de', { timeoutMs: 15_000 });
      expect(idn.normalizedQuery).toBe('xn--bcher-kva.de');
      expect(idn.raw.length).toBeGreaterThan(20);
    },
    45_000,
  );

  it(
    'looks up real IPv4, IPv6, and CIDR addresses across RIRs (ARIN, APNIC, RIPE)',
    async () => {
      const [googleDns, cloudflareDns, ripeIp, v6, cidr] = await Promise.all([
        lookupIp('8.8.8.8', { timeoutMs: 15_000 }),
        lookupIp('1.1.1.1', { timeoutMs: 15_000 }),
        lookupIp('193.0.6.139', { timeoutMs: 15_000 }),
        lookupIp('2606:4700:4700::1111', { timeoutMs: 15_000 }),
        lookupIp('8.8.8.0/24', { timeoutMs: 15_000 }),
      ]);

      expect(googleDns.kind).toBe('ipv4');
      expect(googleDns.raw).toMatch(/google|gogl|8\.8\.8/i);

      expect(cloudflareDns.kind).toBe('ipv4');
      expect(cloudflareDns.raw).toMatch(/cloudflare|apnic|1\.1\.1/i);

      expect(ripeIp.kind).toBe('ipv4');
      expect(ripeIp.raw).toMatch(/ripe|193\.0/i);

      expect(v6.kind).toBe('ipv6');
      expect(v6.raw).toMatch(/cloudflare|2606:4700/i);

      expect(cidr.kind).toBe('ip-cidr');
      expect(cidr.raw).toMatch(/google|gogl|8\.8\.8/i);
    },
    45_000,
  );

  it(
    'looks up real ASNs across RIRs (ARIN, RIPE)',
    async () => {
      const [cf, google, ripe] = await Promise.all([
        lookupAsn('AS13335', { timeoutMs: 15_000 }),
        lookupAsn(15169, { timeoutMs: 15_000 }),
        lookupAsn('AS3333', { timeoutMs: 15_000 }),
      ]);

      expect(cf.kind).toBe('asn');
      expect(cf.raw).toMatch(/cloudflare|13335/i);

      expect(google.kind).toBe('asn');
      expect(google.raw).toMatch(/google|15169/i);

      expect(ripe.kind).toBe('asn');
      expect(ripe.raw).toMatch(/ripe|3333/i);
    },
    45_000,
  );

  it(
    'runs mixed real-world batch lookupMany across domain, IP, and ASN',
    async () => {
      const settled = await lookupMany(['cloudflare.com', '1.1.1.1', 'AS13335'], {
        concurrency: 3,
        timeoutMs: 15_000,
      });

      expect(settled).toHaveLength(3);
      for (const item of settled) {
        expect(item.ok).toBe(true);
      }

      // Auto-detect via lookup() on URL input
      const urlRes = await lookup('https://www.github.com/elyess', { timeoutMs: 15_000 });
      expect(urlRes.kind).toBe('domain');
      expect(urlRes.normalizedQuery).toBe('github.com');
      expect(urlRes.raw.toLowerCase()).toContain('github.com');
    },
    45_000,
  );
});
