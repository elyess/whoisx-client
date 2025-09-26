import { describe, it, expect } from 'vitest'

import {
  mergeNormalizedTlds,
  getMergeStats,
  validateMergedTld,
  type MergeOptions
} from '../../../src/tlds/generator/merge.js'
import type { NormalizedTld } from '../../../src/tlds/generator/normalize.js'
import { DEFAULT_RETRY_POLICY, type TldService } from '../../../src/tlds/schema.js'

describe('Service Merging and Conflict Resolution', () => {
  const createTestService = (overrides: Partial<TldService> = {}): TldService => ({
    id: 'test-whois-iana',
    protocol: 'whois',
    host: 'whois.test.com',
    port: 43,
    timeoutMs: 8000,
    retry: DEFAULT_RETRY_POLICY,
    status: 'unknown',
    source: {
      origin: 'iana',
      priority: 100,
      retrievedAt: '2023-01-01T00:00:00Z',
      verificationStatus: 'unknown',
      reliabilityScore: 1.0
    },
    ...overrides
  })

  const createNormalizedTld = (tld: string, services: TldService[] = []): NormalizedTld => ({
    tld,
    services,
    lastUpdated: '2023-01-01T00:00:00Z'
  })

  describe('Basic Merging', () => {
    it('should merge normalized TLD data correctly', () => {
      const normalizedTlds = new Map([
        ['com', createNormalizedTld('com', [
          createTestService({
            id: 'com-whois-iana',
            host: 'whois.verisign-grs.com'
          })
        ])],
        ['net', createNormalizedTld('net', [
          createTestService({
            id: 'net-whois-iana',
            host: 'whois.verisign-grs.com'
          })
        ])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)

      expect(result.size).toBe(2)
      expect(result.has('com')).toBe(true)
      expect(result.has('net')).toBe(true)

      const comServer = result.get('com')!
      expect(comServer.tld).toBe('com')
      expect(comServer.services).toHaveLength(1)
      expect(comServer.defaultServiceId).toBe('com-whois-iana')
    })

    it('should handle TLDs with no services', () => {
      const normalizedTlds = new Map([
        ['empty', createNormalizedTld('empty', [])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const emptyServer = result.get('empty')!

      expect(emptyServer.services).toHaveLength(0)
      expect(emptyServer.defaultServiceId).toBeUndefined()
    })

    it('should preserve TLD metadata during merge', () => {
      const normalizedTlds = new Map([
        ['test', {
          tld: 'test',
          services: [createTestService()],
          lastUpdated: '2023-12-31T23:59:59Z'
        }]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      expect(testServer.tld).toBe('test')
      expect(testServer.lastUpdated).toBe('2023-12-31T23:59:59Z')
    })
  })

  describe('Service Deduplication', () => {
    it('should deduplicate identical services', () => {
      const service1 = createTestService({
        id: 'test-whois-source1',
        host: 'whois.test.com',
        port: 43
      })
      
      const service2 = createTestService({
        id: 'test-whois-source2', // Different ID
        host: 'whois.test.com',   // Same host
        port: 43,                 // Same port
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: 'unknown',
          reliabilityScore: 0.7
        }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [service1, service2])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // Should keep only the higher priority service (IANA)
      expect(testServer.services).toHaveLength(1)
      expect(testServer.services[0]!.id).toBe('test-whois-source1')
      expect(testServer.services[0]!.source.origin).toBe('iana')
    })

    it('should keep different services for same protocol on different hosts', () => {
      const service1 = createTestService({
        id: 'test-whois-primary',
        host: 'whois1.test.com'
      })
      
      const service2 = createTestService({
        id: 'test-whois-secondary',
        host: 'whois2.test.com' // Different host
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [service1, service2])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // Should keep both services as they're on different hosts
      expect(testServer.services).toHaveLength(2)
      expect(testServer.services[0]!.host).toBe('whois1.test.com')
      expect(testServer.services[1]!.host).toBe('whois2.test.com')
    })

    it('should keep different services for same host on different ports', () => {
      const service1 = createTestService({
        id: 'test-whois-port43',
        host: 'whois.test.com',
        port: 43
      })
      
      const service2 = createTestService({
        id: 'test-whois-port8043',
        host: 'whois.test.com',
        port: 8043 // Different port
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [service1, service2])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // Should keep both services as they're on different ports
      expect(testServer.services).toHaveLength(2)
      expect(testServer.services[0]!.port).toBe(43)
      expect(testServer.services[1]!.port).toBe(8043)
    })

    it('should normalize hosts for comparison', () => {
      const service1 = createTestService({
        id: 'test-whois-1',
        host: 'WHOIS.TEST.COM', // Uppercase
        port: 43
      })
      
      const service2 = createTestService({
        id: 'test-whois-2',
        host: 'whois.test.com',  // Lowercase
        port: 43
      })

      const service3 = createTestService({
        id: 'test-whois-3',
        host: 'www.whois.test.com', // With www prefix
        port: 43
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [service1, service2, service3])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // Should deduplicate service1 and service2 (same normalized host)
      // But keep service3 (different after www removal)
      expect(testServer.services).toHaveLength(2)
    })
  })

  describe('Service Prioritization', () => {
    it('should prioritize services by source origin', () => {
      const ianaService = createTestService({
        id: 'test-iana',
        source: {
          origin: 'iana',
          priority: 100,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 1.0
        }
      })

      const communityService = createTestService({
        id: 'test-community',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        }
      })

      const heuristicService = createTestService({
        id: 'test-heuristic',
        source: {
          origin: 'heuristic',
          priority: 20,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.4
        }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [heuristicService, communityService, ianaService])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // Should be sorted by priority (highest first)
      expect(testServer.services[0]!.source.origin).toBe('iana')
      expect(testServer.services[1]!.source.origin).toBe('community') 
      expect(testServer.services[2]!.source.origin).toBe('heuristic')
      expect(testServer.defaultServiceId).toBe('test-iana')
    })

    it('should prioritize verified services over unknown', () => {
      const verifiedService = createTestService({
        id: 'test-verified',
        status: 'verified',
        source: {
          origin: 'community', // Lower origin priority
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        }
      })

      const unknownService = createTestService({
        id: 'test-unknown',
        status: 'unknown',
        source: {
          origin: 'iana', // Higher origin priority
          priority: 100,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 1.0
        }
      })

      // Make services different enough to avoid deduplication
      verifiedService.host = 'verified.test.com'
      unknownService.host = 'unknown.test.com'

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [unknownService, verifiedService])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      // IANA source should still win due to higher origin priority
      expect(testServer.services[0]!.source.origin).toBe('iana')
      expect(testServer.services[1]!.source.origin).toBe('community')
    })

    it('should prioritize by reliability score when origins are equal', () => {
      const highReliability = createTestService({
        id: 'test-high',
        host: 'high.test.com',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.9
        }
      })

      const lowReliability = createTestService({
        id: 'test-low',
        host: 'low.test.com',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.5
        }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [lowReliability, highReliability])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      expect(testServer.services[0]!.source.reliabilityScore).toBe(0.9)
      expect(testServer.services[1]!.source.reliabilityScore).toBe(0.5)
    })

    it('should prioritize by weight when other factors are equal', () => {
      const heavyService = createTestService({
        id: 'test-heavy',
        host: 'heavy.test.com',
        weight: 0.9
      })

      const lightService = createTestService({
        id: 'test-light',
        host: 'light.test.com',
        weight: 0.3
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [lightService, heavyService])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      expect(testServer.services[0]!.weight).toBe(0.9)
      expect(testServer.services[1]!.weight).toBe(0.3)
    })

    it('should prioritize by recency when all other factors are equal', () => {
      const recentService = createTestService({
        id: 'test-recent',
        host: 'recent.test.com',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-12-31T00:00:00Z', // More recent
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        }
      })

      const oldService = createTestService({
        id: 'test-old',
        host: 'old.test.com',
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z', // Older
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [oldService, recentService])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds)
      const testServer = result.get('test')!

      expect(testServer.services[0]!.source.retrievedAt).toBe('2023-12-31T00:00:00Z')
      expect(testServer.services[1]!.source.retrievedAt).toBe('2023-01-01T00:00:00Z')
    })
  })

  describe('RDAP Metadata Merging', () => {
    it('should merge RDAP metadata from similar services', () => {
      const rdapService1 = createTestService({
        id: 'test-rdap-1',
        protocol: 'rdap',
        host: 'rdap.test.com',
        rdap: {
          baseUrl: 'https://rdap.test.com/',
          rdapConformance: ['rdap_level_0'],
          helpUrls: ['https://help1.test.com'],
          notices: ['Notice 1']
        }
      })

      const rdapService2 = createTestService({
        id: 'test-rdap-2',
        protocol: 'rdap',
        host: 'rdap.test.com', // Same host - will be deduplicated
        source: {
          origin: 'community',
          priority: 70,
          retrievedAt: '2023-01-01T00:00:00Z',
          verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 0.7
        },
        rdap: {
          baseUrl: 'https://rdap.test.com/',
          rdapConformance: ['rdap_level_1'],
          helpUrls: ['https://help2.test.com'],
          notices: ['Notice 2'],
          termsOfServiceUrl: 'https://terms.test.com'
        }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [rdapService1, rdapService2])]
      ])

      const result = mergeNormalizedTlds(normalizedTlds, {
        includeDebugNotes: true
      })
      const testServer = result.get('test')!

      expect(testServer.services).toHaveLength(1)
      const mergedService = testServer.services[0]
      
      // Should merge metadata from both services
      expect(mergedService.rdap?.rdapConformance).toEqual(['rdap_level_0', 'rdap_level_1'])
      expect(mergedService.rdap?.helpUrls).toEqual(['https://help1.test.com', 'https://help2.test.com'])
      expect(mergedService.rdap?.notices).toEqual(['Notice 1', 'Notice 2'])
      expect(mergedService.rdap?.termsOfServiceUrl).toBe('https://terms.test.com')
    })
  })

  describe('Merge Options', () => {
    it('should respect maxServicesPerTld option', () => {
      const services = Array.from({ length: 5 }, (_, i) => 
        createTestService({
          id: `test-service-${i}`,
          host: `whois${i}.test.com` // Different hosts to avoid deduplication
        })
      )

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', services)]
      ])

      const result = mergeNormalizedTlds(normalizedTlds, {
        maxServicesPerTld: 3
      })
      const testServer = result.get('test')!

      expect(testServer.services).toHaveLength(3)
    })

    it('should respect allowMultiplePerProtocol option', () => {
      const whoisService1 = createTestService({
        id: 'test-whois-1',
        host: 'whois1.test.com'
      })
      
      const whoisService2 = createTestService({
        id: 'test-whois-2',
        host: 'whois2.test.com'
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [whoisService1, whoisService2])]
      ])

      // Test with allowMultiplePerProtocol: false
      const result = mergeNormalizedTlds(normalizedTlds, {
        allowMultiplePerProtocol: false
      })
      const testServer = result.get('test')!

      // Should keep only one WHOIS service
      expect(testServer.services).toHaveLength(1)
      expect(testServer.services[0]!.protocol).toBe('whois')
    })

    it('should handle source priority overrides', () => {
      const ianaService = createTestService({
        id: 'test-iana',
        host: 'iana.test.com',
        source: { origin: 'iana', priority: 100, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: "unknown", verificationStatus: "unknown", reliabilityScore: 1.0 }
      })

      const communityService = createTestService({
        id: 'test-community',
        host: 'community.test.com',
        source: { origin: 'community', priority: 70, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: "unknown", verificationStatus: "unknown", reliabilityScore: 0.7 }
      })

      const normalizedTlds = new Map([
        ['test', createNormalizedTld('test', [ianaService, communityService])]
      ])

      // Override to make community higher priority than IANA
      const result = mergeNormalizedTlds(normalizedTlds, {
        sourcePriorityOverrides: {
          community: 150
        }
      })
      const testServer = result.get('test')!

      // Community service should now be first due to override
      expect(testServer.services[0]!.source.origin).toBe('community')
      expect(testServer.services[1]!.source.origin).toBe('iana')
      expect(testServer.defaultServiceId).toBe('test-community')
    })
  })

  describe('getMergeStats', () => {
    it('should compute merge statistics correctly', () => {
      const mergedTlds = new Map([
        ['com', {
          tld: 'com',
          services: [
            createTestService({ protocol: 'whois', source: { origin: 'iana', priority: 100, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: "unknown", verificationStatus: "unknown", reliabilityScore: 1.0 } }),
            createTestService({ protocol: 'rdap', source: { origin: 'rdap', priority: 95, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: "unknown", verificationStatus: "unknown", reliabilityScore: 0.95 } })
          ],
          defaultServiceId: 'test-whois-iana',
          lastUpdated: '2023-01-01T00:00:00Z'
        }],
        ['net', {
          tld: 'net',
          services: [
            createTestService({ protocol: 'whois', source: { origin: 'community', priority: 70, retrievedAt: '2023-01-01T00:00:00Z', verificationStatus: "unknown", verificationStatus: "unknown", reliabilityScore: 0.7 } })
          ],
          defaultServiceId: 'test-whois-iana',
          lastUpdated: '2023-01-01T00:00:00Z'
        }],
        ['empty', {
          tld: 'empty',
          services: [],
          lastUpdated: '2023-01-01T00:00:00Z'
        }]
      ])

      const stats = getMergeStats(mergedTlds)

      expect(stats.totalTlds).toBe(3)
      expect(stats.totalServices).toBe(3)
      expect(stats.averageServicesPerTld).toBeCloseTo(1.0)
      expect(stats.servicesByProtocol.whois).toBe(2)
      expect(stats.servicesByProtocol.rdap).toBe(1)
      expect(stats.servicesByOrigin.iana).toBe(1)
      expect(stats.servicesByOrigin.rdap).toBe(1)
      expect(stats.servicesByOrigin.community).toBe(1)
      expect(stats.tldsWithDefaultService).toBe(2)
      expect(stats.tldsWithoutServices).toBe(1)
    })
  })

  describe('validateMergedTld', () => {
    it('should validate a correct TLD server', () => {
      const tldServer = {
        tld: 'com',
        services: [createTestService({ id: 'com-whois-iana' })],
        defaultServiceId: 'com-whois-iana',
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(true)
      expect(validation.errors).toHaveLength(0)
    })

    it('should detect missing required fields', () => {
      const tldServer = {
        tld: '',
        services: 'not-an-array' as any,
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain('TLD name is required')
      expect(validation.errors).toContain('Services must be an array')
    })

    it('should detect duplicate service IDs', () => {
      const tldServer = {
        tld: 'test',
        services: [
          createTestService({ id: 'duplicate-id' }),
          createTestService({ id: 'duplicate-id' })
        ],
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(false)
      expect(validation.errors.some(error => error.includes('Duplicate service ID'))).toBe(true)
    })

    it('should detect invalid default service ID', () => {
      const tldServer = {
        tld: 'test',
        services: [createTestService({ id: 'valid-id' })],
        defaultServiceId: 'invalid-id',
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(false)
      expect(validation.errors.some(error => error.includes('Default service ID invalid-id not found'))).toBe(true)
    })

    it('should detect missing service fields', () => {
      const tldServer = {
        tld: 'test',
        services: [
          {
            id: 'test-service',
            protocol: 'whois',
            host: '', // Missing host
            timeoutMs: 8000,
            retry: DEFAULT_RETRY_POLICY,
            status: 'unknown',
            source: {
              origin: 'iana',
              priority: 100,
              retrievedAt: '2023-01-01T00:00:00Z',
              verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 1.0
            }
          }
        ],
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(false)
      expect(validation.errors.some(error => error.includes('host is required'))).toBe(true)
    })

    it('should detect missing WHOIS port', () => {
      const tldServer = {
        tld: 'test',
        services: [
          {
            id: 'test-whois',
            protocol: 'whois',
            host: 'whois.test.com',
            // port: undefined, // Missing port for WHOIS
            timeoutMs: 8000,
            retry: DEFAULT_RETRY_POLICY,
            status: 'unknown',
            source: {
              origin: 'iana',
              priority: 100,
              retrievedAt: '2023-01-01T00:00:00Z',
              verificationStatus: "unknown",
          verificationStatus: "unknown",
      reliabilityScore: 1.0
            }
          }
        ],
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const validation = validateMergedTld(tldServer)

      expect(validation.isValid).toBe(false)
      expect(validation.errors.some(error => error.includes('WHOIS service requires port'))).toBe(true)
    })
  })
})