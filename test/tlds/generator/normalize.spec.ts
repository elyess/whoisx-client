import { describe, it, expect } from 'vitest'

import {
  normalizeIanaTlds,
  normalizeIanaRdap,
  normalizeCommunityWhois,
  DEFAULT_RETRY_POLICY,
  type IanaTldData,
  type IanaRdapData,
  type CommunityWhoisData,
} from '../../../src/tlds/generator/normalize.js'

describe('Data Normalization', () => {
  describe('normalizeIanaTlds', () => {
    it('should normalize IANA TLD list correctly', () => {
      const input: IanaTldData = {
        tlds: ['com', 'net', 'org', 'info'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.size).toBe(4)
      expect(result.has('com')).toBe(true)
      expect(result.has('net')).toBe(true)
      expect(result.has('org')).toBe(true)
      expect(result.has('info')).toBe(true)

      const comEntry = result.get('com')!
      expect(comEntry.tld).toBe('com')
      expect(comEntry.services).toEqual([])
      expect(comEntry.lastUpdated).toBe('2023-01-01T00:00:00Z')
    })

    it('should handle empty TLD list', () => {
      const input: IanaTldData = {
        tlds: [],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.size).toBe(0)
    })

    it('should normalize TLD names to lowercase', () => {
      const input: IanaTldData = {
        tlds: ['COM', 'Net', 'ORG'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.has('com')).toBe(true)
      expect(result.has('net')).toBe(true)
      expect(result.has('org')).toBe(true)
      expect(result.has('COM')).toBe(false)
    })

    it('should handle internationalized TLDs', () => {
      const input: IanaTldData = {
        tlds: ['xn--node', 'xn--p1ai', '测试'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.size).toBe(3)
      expect(result.has('xn--node')).toBe(true)
      expect(result.has('xn--p1ai')).toBe(true)
      expect(result.has('测试')).toBe(true)
    })
  })

  describe('normalizeIanaRdap', () => {
    it('should normalize IANA RDAP bootstrap data correctly', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['com', 'net'],
            ['https://rdap.verisign.com/com/v1/', 'https://rdap.verisign.com/net/v1/']
          ],
          [
            ['org'],
            ['https://rdap.pir.org/']
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)

      expect(result.size).toBe(3)
      expect(result.has('com')).toBe(true)
      expect(result.has('net')).toBe(true)
      expect(result.has('org')).toBe(true)

      // Check .com services
      const comServices = result.get('com')!
      expect(comServices).toHaveLength(2)
      expect(comServices[0].protocol).toBe('rdap')
      expect(comServices[0].host).toBe('https://rdap.verisign.com/com/v1/')
      expect(comServices[0].source.origin).toBe('rdap')
      expect(comServices[0].source.priority).toBe(95)
      expect(comServices[0].rdap?.baseUrl).toBe('https://rdap.verisign.com/com/v1/')

      // Check .org services
      const orgServices = result.get('org')!
      expect(orgServices).toHaveLength(1)
      expect(orgServices[0].host).toBe('https://rdap.pir.org/')
    })

    it('should handle wildcard patterns', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['*'],
            ['https://rdap.iana.org/']
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)

      expect(result.size).toBe(1)
      expect(result.has('*')).toBe(true)

      const wildcardServices = result.get('*')!
      expect(wildcardServices).toHaveLength(1)
      expect(wildcardServices[0].host).toBe('https://rdap.iana.org/')
      expect(wildcardServices[0].rdap?.baseUrl).toBe('https://rdap.iana.org/')
    })

    it('should handle empty services array', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)

      expect(result.size).toBe(0)
    })

    it('should generate correct service IDs', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['example'],
            ['https://rdap1.example.com/', 'https://rdap2.example.com/']
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)
      const services = result.get('example')!

      expect(services[0].id).toBe('example-rdap-iana-0')
      expect(services[1].id).toBe('example-rdap-iana-1')
    })

    it('should set correct reliability scores and priorities', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['test'],
            ['https://rdap.test.com/']
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)
      const service = result.get('test')![0]

      expect(service.source.origin).toBe('rdap')
      expect(service.source.priority).toBe(95)
      expect(service.source.reliabilityScore).toBe(0.95)
      expect(service.source.retrievedAt).toBe('2023-01-01T00:00:00Z')
      expect(service.status).toBe('unknown')
    })
  })

  describe('normalizeCommunityWhois', () => {
    it('should normalize community WHOIS data correctly', () => {
      const input: CommunityWhoisData = [
        {
          source: 'whois-server-list',
          url: 'https://github.com/whois-server-list/whois-server-list',
          data: {
            'com': 'whois.verisign-grs.com',
            'net': 'whois.verisign-grs.com',
            'org': 'whois.pir.org'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        },
        {
          source: 'weppos-whois',
          url: 'https://github.com/weppos/whois',
          data: {
            'info': 'whois.afilias.net',
            'biz': 'whois.neulevel.biz'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)

      expect(result.size).toBe(5)
      expect(result.has('com')).toBe(true)
      expect(result.has('info')).toBe(true)
      expect(result.has('biz')).toBe(true)

      // Check .com service
      const comServices = result.get('com')!
      expect(comServices).toHaveLength(1)
      expect(comServices[0].protocol).toBe('whois')
      expect(comServices[0].host).toBe('whois.verisign-grs.com')
      expect(comServices[0].port).toBe(43)
      expect(comServices[0].source.origin).toBe('community')

      // Check .info service
      const infoServices = result.get('info')!
      expect(infoServices[0].host).toBe('whois.afilias.net')
      expect(infoServices[0].source.sourceUrl).toBe('https://github.com/weppos/whois')
    })

    it('should handle WHOIS servers with custom ports', () => {
      const input: CommunityWhoisData = [
        {
          source: 'custom-source',
          url: 'https://example.com/whois-data',
          data: {
            'test': 'whois.test.com:8043'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)
      const service = result.get('test')![0]

      expect(service.host).toBe('whois.test.com')
      expect(service.port).toBe(8043)
    })

    it('should handle empty data objects', () => {
      const input: CommunityWhoisData = [
        {
          source: 'empty-source',
          url: 'https://example.com/empty',
          data: {},
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)

      expect(result.size).toBe(0)
    })

    it('should deduplicate TLDs across sources', () => {
      const input: CommunityWhoisData = [
        {
          source: 'source1',
          url: 'https://example.com/source1',
          data: {
            'com': 'whois1.com',
            'net': 'whois1.net'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        },
        {
          source: 'source2',
          url: 'https://example.com/source2',
          data: {
            'com': 'whois2.com', // Different server for same TLD
            'org': 'whois2.org'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)

      expect(result.size).toBe(3)

      // .com should have services from both sources
      const comServices = result.get('com')!
      expect(comServices).toHaveLength(2)
      expect(comServices[0].host).toBe('whois1.com')
      expect(comServices[1].host).toBe('whois2.com')

      // Different source URLs
      expect(comServices[0].source.sourceUrl).toBe('https://example.com/source1')
      expect(comServices[1].source.sourceUrl).toBe('https://example.com/source2')
    })

    it('should generate correct service IDs for community sources', () => {
      const input: CommunityWhoisData = [
        {
          source: 'test-source',
          url: 'https://example.com/test',
          data: {
            'example': 'whois.example.com'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)
      const service = result.get('example')![0]

      expect(service.id).toBe('example-whois-community-test-source')
    })

    it('should set correct default values', () => {
      const input: CommunityWhoisData = [
        {
          source: 'test-source',
          url: 'https://example.com/test',
          data: {
            'test': 'whois.test.com'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)
      const service = result.get('test')![0]

      expect(service.timeoutMs).toBe(8000)
      expect(service.retry).toEqual(DEFAULT_RETRY_POLICY)
      expect(service.status).toBe('unknown')
      expect(service.source.origin).toBe('community')
      expect(service.source.priority).toBe(70)
      expect(service.source.reliabilityScore).toBe(0.7)
    })

    it('should handle malformed WHOIS server entries', () => {
      const input: CommunityWhoisData = [
        {
          source: 'malformed-source',
          url: 'https://example.com/malformed',
          data: {
            'valid': 'whois.valid.com',
            'invalid1': '', // Empty string
            'invalid2': '   ', // Whitespace only
            'invalid3': 'not-a-valid-host:invalid-port'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      const result = normalizeCommunityWhois(input)

      // Should only include valid entries
      expect(result.size).toBe(1)
      expect(result.has('valid')).toBe(true)
      expect(result.has('invalid1')).toBe(false)
      expect(result.has('invalid2')).toBe(false)
      expect(result.has('invalid3')).toBe(false)
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle TLDs with special characters', () => {
      const input: IanaTldData = {
        tlds: ['xn--node', 'xn--p1ai', '测试', '한국'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.size).toBe(4)
      // Should preserve internationalized TLD names
      expect(result.has('测试')).toBe(true)
      expect(result.has('한국')).toBe(true)
    })

    it('should handle very long TLD names', () => {
      const longTld = 'a'.repeat(63) // Maximum label length
      const input: IanaTldData = {
        tlds: [longTld],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaTlds(input)

      expect(result.size).toBe(1)
      expect(result.has(longTld)).toBe(true)
    })

    it('should handle RDAP URLs with different formats', () => {
      const input: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['test1'],
            ['https://rdap.test1.com/'] // Trailing slash
          ],
          [
            ['test2'],
            ['https://rdap.test2.com'] // No trailing slash
          ],
          [
            ['test3'],
            ['https://rdap.test3.com/rdap/'] // Path component
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const result = normalizeIanaRdap(input)

      expect(result.size).toBe(3)

      // Should preserve URL formats
      expect(result.get('test1')![0].host).toBe('https://rdap.test1.com/')
      expect(result.get('test2')![0].host).toBe('https://rdap.test2.com')
      expect(result.get('test3')![0].host).toBe('https://rdap.test3.com/rdap/')
    })

    it('should handle timestamps with different formats', () => {
      const timestamps = [
        '2023-01-01T00:00:00Z',
        '2023-01-01T00:00:00.000Z',
        '2023-01-01T00:00:00+00:00'
      ]

      timestamps.forEach(timestamp => {
        const input: IanaTldData = {
          tlds: ['test'],
          fetchedAt: timestamp
        }

        const result = normalizeIanaTlds(input)
        const entry = result.get('test')!

        expect(entry.lastUpdated).toBe(timestamp)
      })
    })

    it('should maintain data consistency across normalization functions', () => {
      // Ensure that all normalizers produce consistent data structures
      const ianaTlds = normalizeIanaTlds({
        tlds: ['com'],
        fetchedAt: '2023-01-01T00:00:00Z'
      })

      const ianaRdap = normalizeIanaRdap({
        version: '1.0',
        services: [
          [['com'], ['https://rdap.verisign.com/com/v1/']]
        ],
        description: 'Test',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      })

      const communityWhois = normalizeCommunityWhois([
        {
          source: 'test',
          url: 'https://test.com',
          data: { 'com': 'whois.verisign-grs.com' },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ])

      // All should have the same TLD
      expect(ianaTlds.has('com')).toBe(true)
      expect(ianaRdap.has('com')).toBe(true)
      expect(communityWhois.has('com')).toBe(true)

      // All services should have consistent required fields
      const rdapService = ianaRdap.get('com')![0]
      const whoisService = communityWhois.get('com')![0]

      // Required fields should be present
      expect(rdapService.id).toBeDefined()
      expect(rdapService.protocol).toBeDefined()
      expect(rdapService.host).toBeDefined()
      expect(rdapService.timeoutMs).toBeDefined()
      expect(rdapService.retry).toBeDefined()
      expect(rdapService.status).toBeDefined()
      expect(rdapService.source).toBeDefined()

      expect(whoisService.id).toBeDefined()
      expect(whoisService.protocol).toBeDefined()
      expect(whoisService.host).toBeDefined()
      expect(whoisService.timeoutMs).toBeDefined()
      expect(whoisService.retry).toBeDefined()
      expect(whoisService.status).toBeDefined()
      expect(whoisService.source).toBeDefined()
    })
  })
})