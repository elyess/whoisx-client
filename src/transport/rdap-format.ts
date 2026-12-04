import { WhoisError } from '../errors.js';
import type { DecodeResult, RdapEntity, RdapResponse } from '../types.js';
import { decodeToUtf8 } from '../util/encoding.js';

export interface ParsedRdapPayload {
  readonly data: RdapResponse;
  readonly decoded: DecodeResult;
}

/** Decodes the RDAP HTTP Buffer to UTF-8 before parsing JSON; retries without the header charset if parsing fails. */
export function parseRdapJson(
  buffer: Buffer,
  options?: { readonly httpContentType?: string; readonly server?: string },
): ParsedRdapPayload {
  const decoded = decodeToUtf8(buffer, {
    ...(options?.httpContentType !== undefined && { httpContentType: options.httpContentType }),
    profile: 'rdap',
  });

  try {
    const parsed: unknown = JSON.parse(decoded.text);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new WhoisError('transport_failure', 'RDAP response JSON is not an object', {
        ...(options?.server !== undefined && { server: options.server }),
      });
    }
    return { data: parsed as RdapResponse, decoded };
  } catch (firstError) {
    if (firstError instanceof WhoisError) {
      throw firstError;
    }

    // Retry decoding without the HTTP charset header in case the server misdeclared it
    if (options?.httpContentType) {
      const fallbackDecoded = decodeToUtf8(buffer, { profile: 'rdap' });
      try {
        const parsed: unknown = JSON.parse(fallbackDecoded.text);
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          return { data: parsed as RdapResponse, decoded: fallbackDecoded };
        }
      } catch {
        // ignore and throw below
      }
    }

    throw new WhoisError('transport_failure', 'Failed to parse RDAP JSON response', {
      ...(options?.server !== undefined && { server: options.server }),
      cause: firstError,
    });
  }
}

function extractVcardField(vcardArray: readonly unknown[] | undefined, fieldName: string): string | undefined {
  if (!Array.isArray(vcardArray) || vcardArray.length < 2) return undefined;
  const entries: unknown = vcardArray[1];
  if (!Array.isArray(entries)) return undefined;

  for (const entry of entries as readonly unknown[]) {
    if (!Array.isArray(entry) || entry.length < 4) continue;
    const key = typeof entry[0] === 'string' ? entry[0].toLowerCase() : '';
    if (key !== fieldName) continue;
    const val: unknown = entry[3];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
    if (Array.isArray(val)) {
      const joined = val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).join(', ');
      if (joined) return joined;
    }
  }
  return undefined;
}

function findEntityByRole(entities: readonly RdapEntity[] | undefined, role: string): RdapEntity | undefined {
  if (!entities) return undefined;
  const target = role.toLowerCase();
  for (const entity of entities) {
    if (entity.roles?.some((r) => r.toLowerCase() === target)) {
      return entity;
    }
  }
  return undefined;
}

function findEventDate(rdap: RdapResponse, actions: readonly string[]): string | undefined {
  if (!rdap.events) return undefined;
  const targets = new Set(actions.map((a) => a.toLowerCase()));
  for (const ev of rdap.events) {
    if (ev.eventAction && targets.has(ev.eventAction.toLowerCase()) && ev.eventDate) {
      return ev.eventDate;
    }
  }
  return undefined;
}

function extractCidrList(rdap: RdapResponse): string[] {
  if (!rdap.cidr0_cidrs) return [];
  const cidrs: string[] = [];
  for (const entry of rdap.cidr0_cidrs) {
    const prefix = entry.v4prefix ?? entry.v6prefix;
    if (prefix && entry.length !== undefined) {
      cidrs.push(`${prefix}/${entry.length}`);
    }
  }
  return cidrs;
}

/** Renders an RDAP JSON object as sorted WHOIS-style plain text. */
export function formatRdapAsText(rdap: RdapResponse, serverUrl?: string): string {
  const lines: string[] = [];
  const push = (label: string, value: string | number | undefined): void => {
    if (value !== undefined && String(value).trim() !== '') {
      lines.push(`${label}: ${String(value).trim()}`);
    }
  };

  const objectClass = rdap.objectClassName?.toLowerCase();

  if (objectClass === 'ip network' || rdap.startAddress || rdap.endAddress) {
    if (rdap.startAddress && rdap.endAddress) {
      push('NetRange', `${rdap.startAddress} - ${rdap.endAddress}`);
    }
    const cidrs = extractCidrList(rdap);
    if (cidrs.length > 0) {
      push('CIDR', cidrs.join(', '));
    }
    push('NetName', rdap.name);
    push('NetHandle', rdap.handle);
    push('NetType', rdap.type);
    const orgEntity =
      findEntityByRole(rdap.entities, 'registrant') ??
      findEntityByRole(rdap.entities, 'administrative') ??
      rdap.entities?.[0];
    push('Organization', extractVcardField(orgEntity?.vcardArray, 'fn') ?? orgEntity?.handle);
    push('Country', rdap.country);
    push('Registration Date', findEventDate(rdap, ['registration']));
    push('Updated Date', findEventDate(rdap, ['last changed', 'last update of rdap database']));
  } else if (objectClass === 'autnum' || rdap.startAutnum !== undefined) {
    if (rdap.startAutnum !== undefined && rdap.endAutnum !== undefined && rdap.startAutnum !== rdap.endAutnum) {
      push('ASNumber', `AS${rdap.startAutnum} - AS${rdap.endAutnum}`);
    } else if (rdap.startAutnum !== undefined) {
      push('ASNumber', `AS${rdap.startAutnum}`);
    }
    push('ASName', rdap.name);
    push('ASHandle', rdap.handle);
    const orgEntity =
      findEntityByRole(rdap.entities, 'registrant') ??
      findEntityByRole(rdap.entities, 'administrative') ??
      rdap.entities?.[0];
    push('Organization', extractVcardField(orgEntity?.vcardArray, 'fn') ?? orgEntity?.handle);
    push('Country', rdap.country);
    push('Registration Date', findEventDate(rdap, ['registration']));
    push('Updated Date', findEventDate(rdap, ['last changed', 'last update of rdap database']));
  } else {
    push('Domain Name', rdap.ldhName?.toUpperCase() ?? rdap.unicodeName);
    if (rdap.unicodeName && rdap.unicodeName.toLowerCase() !== rdap.ldhName?.toLowerCase()) {
      push('Unicode Domain Name', rdap.unicodeName);
    }
    push('Registry Domain ID', rdap.handle);

    const registrar = findEntityByRole(rdap.entities, 'registrar');
    if (registrar) {
      const registrarName = extractVcardField(registrar.vcardArray, 'fn') ?? registrar.handle;
      push('Registrar', registrarName);
      const ianaId = registrar.publicIds?.find((p) => p.type?.toLowerCase() === 'iana registrar id')?.identifier;
      push('Registrar IANA ID', ianaId);
    }

    push('Updated Date', findEventDate(rdap, ['last changed']));
    push('Creation Date', findEventDate(rdap, ['registration']));
    push('Registry Expiry Date', findEventDate(rdap, ['expiration']));

    if (rdap.status && rdap.status.length > 0) {
      const sortedStatuses = [...rdap.status].sort((a, b) => a.localeCompare(b));
      for (const status of sortedStatuses) {
        push('Domain Status', status);
      }
    }

    if (rdap.nameservers && rdap.nameservers.length > 0) {
      const nsNames = rdap.nameservers
        .map((ns) => ns.ldhName ?? ns.unicodeName)
        .filter((name): name is string => Boolean(name))
        .map((name) => name.toLowerCase())
        .sort((a, b) => a.localeCompare(b));
      for (const ns of nsNames) {
        push('Name Server', ns);
      }
    }

    if (rdap.secureDNS) {
      const signed = rdap.secureDNS.delegationSigned ?? rdap.secureDNS.zoneSigned;
      if (signed !== undefined) {
        push('DNSSEC', signed ? 'signedDelegation' : 'unsigned');
      }
    }
  }

  if (serverUrl) {
    push('RDAP Server', serverUrl);
  }

  return lines.join('\n');
}
