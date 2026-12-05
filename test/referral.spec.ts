import { describe, expect, it } from 'vitest';

import { parseReferral } from '../src/transport/referral.js';

describe('transport/referral', () => {
  it('enforces strict precedence (Registrar > Registry > Whois Server > ReferralServer > refer > Referral URL)', () => {
    const response = [
      'Referral URL: http://www.example-registrar.com',
      'Whois Server: whois.fallback.example',
      'Registry WHOIS Server: whois.registry.example',
      'Registrar WHOIS Server: whois.registrar.example.',
    ].join('\r\n');

    const ref = parseReferral(response, 'whois.verisign-grs.com');
    expect(ref).toEqual({
      host: 'whois.registrar.example',
      scheme: null,
      source: 'registrar',
      rawLine: 'Registrar WHOIS Server: whois.registrar.example.',
      followable: true,
    });
  });

  it('classifies IANA referrals and strips schemes/ports', () => {
    const iana = [
      '% IANA WHOIS server',
      'refer:        whois.verisign-grs.com',
      'domain:       COM',
    ].join('\n');

    const ref = parseReferral(iana, 'whois.iana.org');
    expect(ref).toMatchObject({
      host: 'whois.verisign-grs.com',
      source: 'iana',
      followable: true,
    });

    const withPort = parseReferral('ReferralServer: whois://whois.custom.net:4343');
    expect(withPort).toMatchObject({
      host: 'whois.custom.net',
      port: 4343,
      scheme: 'whois',
      followable: false,
    });

    const withPort43 = parseReferral('ReferralServer: whois://whois.custom.net:43');
    expect(withPort43).toMatchObject({
      host: 'whois.custom.net',
      port: 43,
      scheme: 'whois',
      followable: true,
    });

    const rwhois = parseReferral('ReferralServer: rwhois://rwhois.isp.net:4321');
    expect(rwhois).toMatchObject({
      host: 'rwhois.isp.net',
      port: 4321,
      scheme: 'rwhois',
      followable: false,
    });

    const httpNotice = parseReferral('Referral URL: https://whois.example.org/lookup');
    expect(httpNotice).toMatchObject({
      host: 'whois.example.org',
      scheme: 'https',
      source: 'notice',
      followable: false,
    });
  });

  it('rejects placeholders and self-referrals', () => {
    expect(parseReferral('Registrar WHOIS Server: None')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: N/A')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: not applicable')).toBeNull();
    expect(
      parseReferral('Registrar WHOIS Server: whois.verisign-grs.com', 'whois.verisign-grs.com'),
    ).toBeNull();
  });

  it('rejects IP literals and local/internal SSRF referral targets', () => {
    expect(parseReferral('Registrar WHOIS Server: 169.254.169.254:80')).toBeNull();
    expect(parseReferral('ReferralServer: whois://127.0.0.1:6379')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: metadata.google.internal')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: printer.local')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: localhost')).toBeNull();
    expect(parseReferral('Registrar WHOIS Server: sub.localhost')).toBeNull();
  });

  it('only scans a bounded prefix of huge responses', () => {
    const padding = 'A'.repeat(20_000);
    const huge = `${padding}\nRegistrar WHOIS Server: whois.too-far.example\n`;
    expect(parseReferral(Buffer.from(huge))).toBeNull();
  });
});
