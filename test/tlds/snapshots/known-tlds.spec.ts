import { describe, it, expect } from 'vitest'

import { mergeNormalizedTlds } from '../../../src/tlds/generator/merge.js'
import {
  normalizeIanaTlds,
  normalizeIanaRdap,
  normalizeCommunityWhois,
  type IanaTldData,
  type IanaRdapData,
  type CommunityWhoisData,
} from '../../../src/tlds/generator/normalize.js'
import type { TldServer } from '../../../src/tlds/schema.js'

describe('TLD Snapshots for Known Configurations', () => {
  // Common test TLDs to avoid overly large snapshots
  const COMMON_TLDS = ['com', 'net', 'org', 'io', 'dev', 'uk']

  const createTestData = () => {
    const ianaTldData: IanaTldData = {
      tlds: COMMON_TLDS,
      fetchedAt: '2023-01-01T00:00:00Z'
    }

    const ianaRdapData: IanaRdapData = {
      version: '1.0',
      services: [
        [
          ['com', 'net'],
          [
            'https://rdap.verisign.com/com/v1/',
            'https://rdap.verisign.com/net/v1/'
          ]
        ],
        [
          ['org'],
          ['https://rdap.pir.org/']
        ],
        [
          ['io'],
          ['https://rdap.identitydigital.services/rdap/']
        ],
        [
          ['dev'],
          ['https://rdap.registry.google/']
        ],
        [
          ['uk'],
          ['https://rdap.nominet.uk/']
        ]
      ],
      description: 'RDAP Bootstrap Service Registry for TLD Testing',
      publication: '2023-01-01T00:00:00Z',
      fetchedAt: '2023-01-01T00:00:00Z'
    }

    const communityWhoisData: CommunityWhoisData = [
      {
        source: 'whois-server-list',
        url: 'https://github.com/whois-server-list/whois-server-list',
        data: {
          'com': 'whois.verisign-grs.com',
          'net': 'whois.verisign-grs.com',
          'org': 'whois.pir.org',
          'io': 'whois.nic.io',
          'dev': 'whois.nic.google',
          'uk': 'whois.nic.uk'
        },
        lastUpdated: '2023-01-01T00:00:00Z'
      },
      {
        source: 'alternative-whois',
        url: 'https://example.com/alt-whois-data',
        data: {
          'com': 'whois.crsnic.net', // Alternative Verisign server
          'org': 'whois.publicinterestregistry.net' // Alternative PIR server
        },
        lastUpdated: '2023-01-01T00:00:00Z'
      }
    ]

    return { ianaTldData, ianaRdapData, communityWhoisData }
  }

  const generateTldData = () => {
    const { ianaTldData, ianaRdapData, communityWhoisData } = createTestData()

    // Normalize all data
    const normalizedIana = normalizeIanaTlds(ianaTldData)
    const normalizedRdap = normalizeIanaRdap(ianaRdapData)
    const normalizedCommunity = normalizeCommunityWhois(communityWhoisData)

    // Combine data
    const combinedTlds = new Map()

    // Start with IANA base
    for (const [tld, data] of normalizedIana) {
      combinedTlds.set(tld, data)
    }

    // Add RDAP services
    for (const [tld, services] of normalizedRdap) {
      const existing = combinedTlds.get(tld)
      if (existing) {
        existing.services.push(...services)
      }
    }

    // Add community WHOIS services
    for (const [tld, services] of normalizedCommunity) {
      const existing = combinedTlds.get(tld)
      if (existing) {
        existing.services.push(...services)
      }
    }

    // Merge with consistent options
    return mergeNormalizedTlds(combinedTlds, {
      allowMultiplePerProtocol: true,
      maxServicesPerTld: 10,
      includeDebugNotes: false // Disable debug notes for consistent snapshots
    })
  }

  // Helper to normalize TLD data for consistent snapshots
  const normalizeTldForSnapshot = (tld: TldServer): any => {
    return {
      tld: tld.tld,
      defaultServiceId: tld.defaultServiceId,
      services: tld.services.map(service => ({
        id: service.id,
        protocol: service.protocol,
        host: service.host,
        port: service.port,
        timeoutMs: service.timeoutMs,
        status: service.status,
        weight: service.weight,
        rdap: service.rdap ? {
          baseUrl: service.rdap.baseUrl,
          rdapConformance: service.rdap.rdapConformance,
          helpUrls: service.rdap.helpUrls,
          notices: service.rdap.notices,
          termsOfServiceUrl: service.rdap.termsOfServiceUrl,
          rateLimitPolicy: service.rdap.rateLimitPolicy,
          supportsSearch: service.rdap.supportsSearch,
          services: service.rdap.services
        } : undefined,
        source: {
          origin: service.source.origin,
          priority: service.source.priority,
          reliabilityScore: service.source.reliabilityScore,
          // Exclude timestamps and URLs for consistent snapshots
        },
        disabledReason: service.disabledReason
      }))
    }
  }

  describe('.com TLD Configuration', () => {
    it('should match expected .com configuration snapshot', () => {
      const tldData = generateTldData()
      const comTld = tldData.get('com')!
      const snapshot = normalizeTldForSnapshot(comTld)
      
      expect(snapshot).toMatchSnapshot('com-tld-configuration')
    })
  })

  describe('.net TLD Configuration', () => {
    it('should match expected .net configuration snapshot', () => {
      const tldData = generateTldData()
      const netTld = tldData.get('net')!
      const snapshot = normalizeTldForSnapshot(netTld)
      
      expect(snapshot).toMatchSnapshot('net-tld-configuration')
    })
  })

  describe('.org TLD Configuration', () => {
    it('should match expected .org configuration snapshot', () => {
      const tldData = generateTldData()
      const orgTld = tldData.get('org')!
      const snapshot = normalizeTldForSnapshot(orgTld)
      
      expect(snapshot).toMatchSnapshot('org-tld-configuration')
    })
  })

  describe('.io TLD Configuration', () => {
    it('should match expected .io configuration snapshot', () => {
      const tldData = generateTldData()
      const ioTld = tldData.get('io')!
      const snapshot = normalizeTldForSnapshot(ioTld)
      
      expect(snapshot).toMatchSnapshot('io-tld-configuration')
    })
  })

  describe('.dev TLD Configuration', () => {
    it('should match expected .dev configuration snapshot', () => {
      const tldData = generateTldData()
      const devTld = tldData.get('dev')!
      const snapshot = normalizeTldForSnapshot(devTld)
      
      expect(snapshot).toMatchSnapshot('dev-tld-configuration')
    })
  })

  describe('.uk TLD Configuration', () => {
    it('should match expected .uk configuration snapshot', () => {
      const tldData = generateTldData()
      const ukTld = tldData.get('uk')!
      const snapshot = normalizeTldForSnapshot(ukTld)
      
      expect(snapshot).toMatchSnapshot('uk-tld-configuration')
    })
  })

  describe('Service Prioritization Verification', () => {
    it('should maintain consistent service ordering', () => {
      const tldData = generateTldData()
      const comTld = tldData.get('com')!
      
      // Verify that services are consistently ordered by priority
      const serviceOrigins = comTld.services.map(s => s.source.origin)
      const priorities = comTld.services.map(s => s.source.priority)
      
      expect(serviceOrigins).toMatchSnapshot('com-service-origins')
      expect(priorities).toMatchSnapshot('com-service-priorities')
    })

    it('should maintain consistent protocol distribution', () => {
      const tldData = generateTldData()
      const protocolDistribution: Record<string, Record<string, number>> = {}
      
      for (const [tld, server] of tldData) {
        protocolDistribution[tld] = {}
        for (const service of server.services) {
          const protocol = service.protocol
          protocolDistribution[tld][protocol] = (protocolDistribution[tld][protocol] || 0) + 1
        }
      }
      
      expect(protocolDistribution).toMatchSnapshot('protocol-distribution')
    })
  })

  describe('Service Configuration Details', () => {
    it('should maintain consistent RDAP metadata structure', () => {
      const tldData = generateTldData()
      const rdapServices: any[] = []
      
      for (const [tld, server] of tldData) {
        for (const service of server.services) {
          if (service.protocol === 'rdap' && service.rdap) {
            rdapServices.push({
              tld,
              serviceId: service.id,
              rdapMetadata: {
                baseUrl: service.rdap.baseUrl,
                rdapConformance: service.rdap.rdapConformance,
                helpUrls: service.rdap.helpUrls,
                notices: service.rdap.notices,
                hasTermsOfService: !!service.rdap.termsOfServiceUrl,
                hasRateLimitPolicy: !!service.rdap.rateLimitPolicy,
                supportsSearch: service.rdap.supportsSearch
              }
            })
          }
        }
      }
      
      expect(rdapServices).toMatchSnapshot('rdap-metadata-structure')
    })

    it('should maintain consistent WHOIS service configuration', () => {
      const tldData = generateTldData()
      const whoisServices: any[] = []
      
      for (const [tld, server] of tldData) {
        for (const service of server.services) {
          if (service.protocol === 'whois') {
            whoisServices.push({
              tld,
              serviceId: service.id,
              host: service.host,
              port: service.port,
              timeoutMs: service.timeoutMs,
              sourceOrigin: service.source.origin,
              priority: service.source.priority,
              reliabilityScore: service.source.reliabilityScore
            })
          }
        }
      }
      
      expect(whoisServices).toMatchSnapshot('whois-service-configuration')
    })
  })

  describe('Data Consistency Verification', () => {
    it('should have consistent default service selections', () => {
      const tldData = generateTldData()
      const defaultServices: Record<string, any> = {}
      
      for (const [tld, server] of tldData) {
        if (server.defaultServiceId) {
          const defaultService = server.services.find(s => s.id === server.defaultServiceId)
          if (defaultService) {
            defaultServices[tld] = {
              serviceId: defaultService.id,
              protocol: defaultService.protocol,
              sourceOrigin: defaultService.source.origin,
              priority: defaultService.source.priority
            }
          }
        }
      }
      
      expect(defaultServices).toMatchSnapshot('default-service-selections')
    })

    it('should maintain consistent service ID patterns', () => {
      const tldData = generateTldData()
      const serviceIdPatterns: Record<string, string[]> = {}
      
      for (const [tld, server] of tldData) {
        serviceIdPatterns[tld] = server.services.map(s => {
          // Extract the pattern by removing dynamic parts
          return s.id.replace(/^[^-]+-/, 'TLD-')
        }).sort()
      }
      
      expect(serviceIdPatterns).toMatchSnapshot('service-id-patterns')
    })

    it('should maintain consistent retry policies', () => {
      const tldData = generateTldData()
      const retryPolicies = new Set<string>()
      
      for (const [, server] of tldData) {
        for (const service of server.services) {
          retryPolicies.add(JSON.stringify(service.retry))
        }
      }
      
      expect(Array.from(retryPolicies).sort()).toMatchSnapshot('retry-policies')
    })
  })

  describe('Full Dataset Structure', () => {
    it('should maintain consistent overall structure', () => {
      const tldData = generateTldData()
      const structure: Record<string, any> = {}
      
      for (const [tld, server] of tldData) {
        structure[tld] = {
          serviceCount: server.services.length,
          protocols: Array.from(new Set(server.services.map(s => s.protocol))).sort(),
          origins: Array.from(new Set(server.services.map(s => s.source.origin))).sort(),
          hasDefaultService: !!server.defaultServiceId,
          hasRdapServices: server.services.some(s => s.protocol === 'rdap'),
          hasWhoisServices: server.services.some(s => s.protocol === 'whois')
        }
      }
      
      expect(structure).toMatchSnapshot('tld-dataset-structure')
    })
  })
})