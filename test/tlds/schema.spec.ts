import { describe, it, expect } from 'vitest'

import { 
  SCHEMA_VERSION,
  DEFAULT_RETRY_POLICY,
  type TldServer,
  type TldService,
  type RdapMetadata,
  type GenerationMetadata
} from '../../src/tlds/schema.js'

describe('TLD Schema', () => {
  describe('Schema Constants', () => {
    it('should export schema version', () => {
      expect(SCHEMA_VERSION).toBeDefined()
      expect(typeof SCHEMA_VERSION).toBe('number')
      expect(SCHEMA_VERSION).toBeGreaterThan(0)
    })

    it('should export default retry policy', () => {
      expect(DEFAULT_RETRY_POLICY).toEqual({
        maxAttempts: 3,
        initialDelayMs: 1000,
        maxDelayMs: 8000,
        backoffStrategy: 'exponential',
        jitter: true
      })
    })
  })

  describe('TldService Validation', () => {
    const createValidTldService = (overrides: Partial<TldService> = {}): TldService => ({
      id: 'com-whois-iana',
      protocol: 'whois',
      host: 'whois.verisign-grs.com',
      port: 43,
      timeoutMs: 8000,
      retry: DEFAULT_RETRY_POLICY,
      status: 'unknown',
      source: {
        origin: 'iana',
        priority: 100,
        retrievedAt: '2023-01-01T00:00:00Z',
        verificationStatus: "unknown",
      reliabilityScore: 1.0
      },
      ...overrides
    })

    it('should validate a complete WHOIS service', () => {
      const service = createValidTldService()
      
      expect(service.id).toBe('com-whois-iana')
      expect(service.protocol).toBe('whois')
      expect(service.host).toBe('whois.verisign-grs.com')
      expect(service.port).toBe(43)
      expect(service.timeoutMs).toBe(8000)
      expect(service.status).toBe('unknown')
      expect(service.source.origin).toBe('iana')
      expect(service.source.reliabilityScore).toBe(1.0)
    })

    it('should validate a complete RDAP service', () => {
      const rdapMetadata: RdapMetadata = {
        baseUrl: 'https://rdap.verisign.com/com/v1/',
        rdapConformance: ['rdap_level_0'],
        helpUrls: ['https://rdap.verisign.com/help'],
        notices: ['Rate limits apply']
      }

      const service = createValidTldService({
        id: 'com-rdap-iana',
        protocol: 'rdap',
        host: 'https://rdap.verisign.com/com/v1/',
        port: undefined,
        rdap: rdapMetadata
      })

      expect(service.protocol).toBe('rdap')
      expect(service.rdap).toEqual(rdapMetadata)
      expect(service.rdap?.baseUrl).toBe('https://rdap.verisign.com/com/v1/')
      expect(service.rdap?.rdapConformance).toEqual(['rdap_level_0'])
    })

    it('should validate service with optional fields', () => {
      const service = createValidTldService({
        weight: 0.8,
        disabledReason: 'Temporarily unavailable',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verifiedAt: '2023-01-01T01:00:00Z',
          reliabilityScore: 0.7,
          sourceUrl: 'https://example.com/whois-servers.json',
          notes: 'Community maintained dataset'
        }
      })

      expect(service.weight).toBe(0.8)
      expect(service.disabledReason).toBe('Temporarily unavailable')
      expect(service.source.verifiedAt).toBe('2023-01-01T01:00:00Z')
      expect(service.source.sourceUrl).toBe('https://example.com/whois-servers.json')
      expect(service.source.notes).toBe('Community maintained dataset')
    })

    it('should handle different protocol types', () => {
      const protocols: Array<TldService['protocol']> = ['whois', 'rdap', 'http']
      
      protocols.forEach(protocol => {
        const service = createValidTldService({ protocol })
        expect(service.protocol).toBe(protocol)
      })
    })

    it('should handle different source origins', () => {
      const origins: Array<TldService['source']['origin']> = [
        'iana', 'rdap', 'community', 'manual', 'heuristic'
      ]
      
      origins.forEach(origin => {
        const service = createValidTldService({
          source: {
            origin,
            priority: 50,
            retrievedAt: '2023-01-01T00:00:00Z',
            verificationStatus: "unknown",
      reliabilityScore: 0.5
          }
        })
        expect(service.source.origin).toBe(origin)
      })
    })

    it('should handle different verification statuses', () => {
      const statuses: Array<TldService['status']> = [
        'unknown', 'verified', 'unreachable', 'deprecated'
      ]
      
      statuses.forEach(status => {
        const service = createValidTldService({ status })
        expect(service.status).toBe(status)
      })
    })
  })

  describe('TldServer Validation', () => {
    const createValidTldServer = (overrides: Partial<TldServer> = {}): TldServer => ({
      tld: 'com',
      services: [
        {
          id: 'com-whois-iana',
          protocol: 'whois',
          host: 'whois.verisign-grs.com',
          port: 43,
          timeoutMs: 8000,
          retry: DEFAULT_RETRY_POLICY,
          status: 'unknown',
          source: {
            origin: 'iana',
            priority: 100,
            retrievedAt: '2023-01-01T00:00:00Z',
            verificationStatus: "unknown",
      reliabilityScore: 1.0
          }
        }
      ],
      lastUpdated: '2023-01-01T00:00:00Z',
      ...overrides
    })

    it('should validate a complete TLD server', () => {
      const server = createValidTldServer()
      
      expect(server.tld).toBe('com')
      expect(server.services).toHaveLength(1)
      expect(server.services[0]!.protocol).toBe('whois')
      expect(server.lastUpdated).toBe('2023-01-01T00:00:00Z')
    })

    it('should validate TLD server with multiple services', () => {
      const server = createValidTldServer({
        services: [
          {
            id: 'com-whois-iana',
            protocol: 'whois',
            host: 'whois.verisign-grs.com',
            port: 43,
            timeoutMs: 8000,
            retry: DEFAULT_RETRY_POLICY,
            status: 'verified',
            source: {
              origin: 'iana',
              priority: 100,
              retrievedAt: '2023-01-01T00:00:00Z',
              verificationStatus: "unknown",
      reliabilityScore: 1.0
            }
          },
          {
            id: 'com-rdap-iana',
            protocol: 'rdap',
            host: 'https://rdap.verisign.com/com/v1/',
            timeoutMs: 8000,
            retry: DEFAULT_RETRY_POLICY,
            status: 'verified',
            rdap: {
              baseUrl: 'https://rdap.verisign.com/com/v1/',
              rdapConformance: ['rdap_level_0'],
              helpUrls: [],
              notices: []
            },
            source: {
              origin: 'iana',
              priority: 95,
              retrievedAt: '2023-01-01T00:00:00Z',
              verificationStatus: "unknown",
      reliabilityScore: 0.95
            }
          }
        ],
        defaultServiceId: 'com-rdap-iana'
      })

      expect(server.services).toHaveLength(2)
      expect(server.services[0]!.protocol).toBe('whois')
      expect(server.services[1]!.protocol).toBe('rdap')
      expect(server.defaultServiceId).toBe('com-rdap-iana')
    })

    it('should validate TLD server with optional fields', () => {
      const server = createValidTldServer({
        defaultServiceId: 'com-whois-iana',
        notes: 'Generated with verification data'
      })

      expect(server.defaultServiceId).toBe('com-whois-iana')
      expect(server.notes).toBe('Generated with verification data')
    })

    it('should handle empty services array', () => {
      const server = createValidTldServer({
        services: []
      })

      expect(server.services).toEqual([])
      expect(server.defaultServiceId).toBeUndefined()
    })
  })

  describe('GenerationMetadata Validation', () => {
    const createValidMetadata = (overrides: Partial<GenerationMetadata> = {}): GenerationMetadata => ({
      schemaVersion: SCHEMA_VERSION,
      generatedAt: '2023-01-01T00:00:00Z',
      totalTlds: 1500,
      totalServices: 3000,
      perProtocolCoverage: {
        whois: 1200,
        rdap: 1500,
        http: 300
      },
      perOriginCounts: {
        iana: 1500,
        rdap: 1000,
        community: 500,
        manual: 10,
        heuristic: 0
      },
      verifiedCounts: {
        verified: 2000,
        unknown: 800,
        unreachable: 150,
        deprecated: 50
      },
      lastSourceRefresh: {
        'iana-tlds': '2023-01-01T00:00:00Z',
        'iana-rdap': '2023-01-01T00:00:00Z',
        'community-whois': '2023-01-01T00:00:00Z'
      },
      warnings: [],
      ...overrides
    })

    it('should validate complete generation metadata', () => {
      const metadata = createValidMetadata()
      
      expect(metadata.schemaVersion).toBe(SCHEMA_VERSION)
      expect(metadata.generatedAt).toBe('2023-01-01T00:00:00Z')
      expect(metadata.totalTlds).toBe(1500)
      expect(metadata.totalServices).toBe(3000)
      expect(metadata.warnings).toEqual([])
    })

    it('should validate protocol coverage counts', () => {
      const metadata = createValidMetadata()
      
      expect(metadata.perProtocolCoverage).toHaveProperty('whois', 1200)
      expect(metadata.perProtocolCoverage).toHaveProperty('rdap', 1500)
      expect(metadata.perProtocolCoverage).toHaveProperty('http', 300)
    })

    it('should validate origin counts', () => {
      const metadata = createValidMetadata()
      
      expect(metadata.perOriginCounts).toHaveProperty('iana', 1500)
      expect(metadata.perOriginCounts).toHaveProperty('rdap', 1000)
      expect(metadata.perOriginCounts).toHaveProperty('community', 500)
      expect(metadata.perOriginCounts).toHaveProperty('manual', 10)
      expect(metadata.perOriginCounts).toHaveProperty('heuristic', 0)
    })

    it('should validate verification status counts', () => {
      const metadata = createValidMetadata()
      
      expect(metadata.verifiedCounts).toHaveProperty('verified', 2000)
      expect(metadata.verifiedCounts).toHaveProperty('unknown', 800)
      expect(metadata.verifiedCounts).toHaveProperty('unreachable', 150)
      expect(metadata.verifiedCounts).toHaveProperty('deprecated', 50)
    })

    it('should validate source refresh timestamps', () => {
      const metadata = createValidMetadata()
      
      expect(metadata.lastSourceRefresh).toHaveProperty('iana-tlds')
      expect(metadata.lastSourceRefresh).toHaveProperty('iana-rdap')
      expect(metadata.lastSourceRefresh).toHaveProperty('community-whois')
      
      // All should be valid ISO timestamps
      Object.values(metadata.lastSourceRefresh).forEach(timestamp => {
        expect(new Date(timestamp).toISOString()).toBe(timestamp)
      })
    })

    it('should handle warnings array', () => {
      const warnings = [
        'Community WHOIS data for unknown TLD: invalid-tld',
        'RDAP service timeout for .example TLD'
      ]
      
      const metadata = createValidMetadata({ warnings })
      
      expect(metadata.warnings).toEqual(warnings)
      expect(metadata.warnings).toHaveLength(2)
    })
  })

  describe('RdapMetadata Validation', () => {
    it('should validate minimal RDAP metadata', () => {
      const rdap: RdapMetadata = {
        baseUrl: 'https://rdap.example.com/',
        rdapConformance: [],
        helpUrls: [],
        notices: []
      }

      expect(rdap.baseUrl).toBe('https://rdap.example.com/')
      expect(rdap.rdapConformance).toEqual([])
      expect(rdap.helpUrls).toEqual([])
      expect(rdap.notices).toEqual([])
    })

    it('should validate complete RDAP metadata', () => {
      const rdap: RdapMetadata = {
        baseUrl: 'https://rdap.verisign.com/com/v1/',
        rdapConformance: ['rdap_level_0', 'rdap_level_1'],
        helpUrls: [
          'https://rdap.verisign.com/help',
          'https://www.verisign.com/en_US/channel-resources/domain-registry-products/rdap/index.xhtml'
        ],
        notices: [
          'Rate limits apply',
          'This service is provided as-is'
        ],
        termsOfServiceUrl: 'https://www.verisign.com/en_US/legal/repository/index.xhtml',
        rateLimitPolicy: '1000 requests per day per IP',
        supportsSearch: true,
        services: ['domain', 'nameserver', 'entity']
      }

      expect(rdap.baseUrl).toBe('https://rdap.verisign.com/com/v1/')
      expect(rdap.rdapConformance).toEqual(['rdap_level_0', 'rdap_level_1'])
      expect(rdap.helpUrls).toHaveLength(2)
      expect(rdap.notices).toHaveLength(2)
      expect(rdap.termsOfServiceUrl).toBe('https://www.verisign.com/en_US/legal/repository/index.xhtml')
      expect(rdap.rateLimitPolicy).toBe('1000 requests per day per IP')
      expect(rdap.supportsSearch).toBe(true)
      expect(rdap.services).toEqual(['domain', 'nameserver', 'entity'])
    })
  })

  describe('Data Integrity', () => {
    it('should maintain referential integrity for defaultServiceId', () => {
      const server: TldServer = {
        tld: 'com',
        services: [
          {
            id: 'com-whois-iana',
            protocol: 'whois',
            host: 'whois.verisign-grs.com',
            port: 43,
            timeoutMs: 8000,
            retry: DEFAULT_RETRY_POLICY,
            status: 'verified',
            source: {
              origin: 'iana',
              priority: 100,
              retrievedAt: '2023-01-01T00:00:00Z',
              verificationStatus: "unknown",
      reliabilityScore: 1.0
            }
          }
        ],
        defaultServiceId: 'com-whois-iana',
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const defaultService = server.services.find(s => s.id === server.defaultServiceId)
      expect(defaultService).toBeDefined()
      expect(defaultService?.id).toBe('com-whois-iana')
    })

    it('should handle unique service IDs within a TLD', () => {
      const serviceIds = ['com-whois-iana', 'com-rdap-iana', 'com-whois-community']
      const services: TldService[] = serviceIds.map(id => ({
        id,
        protocol: 'whois',
        host: 'whois.example.com',
        port: 43,
        timeoutMs: 8000,
        retry: DEFAULT_RETRY_POLICY,
        status: 'unknown',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        }
      }))

      const uniqueIds = new Set(services.map(s => s.id))
      expect(uniqueIds.size).toBe(services.length)
    })

    it('should validate ISO timestamp formats', () => {
      const timestamps = [
        '2023-01-01T00:00:00Z',
        '2023-12-31T23:59:59.999Z',
        '2024-02-29T12:30:45.123Z' // Leap year
      ]

      timestamps.forEach(timestamp => {
        expect(() => new Date(timestamp)).not.toThrow()
        expect(new Date(timestamp).toISOString()).toBe(timestamp)
      })
    })

    it('should validate reliability score ranges', () => {
      const validScores = [0, 0.5, 0.7, 0.95, 1.0]
      const invalidScores = [-0.1, 1.1, 2.0]

      validScores.forEach(score => {
        expect(score).toBeGreaterThanOrEqual(0)
        expect(score).toBeLessThanOrEqual(1)
      })

      invalidScores.forEach(score => {
        expect(score < 0 || score > 1).toBe(true)
      })
    })
  })
})