import { readFile, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { performance } from 'perf_hooks'

import { describe, it, expect, vi, beforeEach } from 'vitest'

import { generateTldDataFile, computeGenerationStats } from '../../../src/tlds/generator/codegen.js'
import { mergeNormalizedTlds, getMergeStats } from '../../../src/tlds/generator/merge.js'
import {
  normalizeIanaTlds,
  normalizeIanaRdap,
  normalizeCommunityWhois,
  type IanaTldData,
  type IanaRdapData,
  type CommunityWhoisData,
} from '../../../src/tlds/generator/normalize.js'
import { SCHEMA_VERSION } from '../../../src/tlds/schema.js'


describe('TLD Generation Pipeline Integration', () => {
  const tempDir = tmpdir()
  const testOutputPath = join(tempDir, 'test-tld-data.ts')

  beforeEach(async () => {
    // Clean up any existing test file
    try {
      await rm(testOutputPath)
    } catch {
      // File doesn't exist, that's fine
    }
  })

  describe('Complete Pipeline Flow', () => {
    it('should run the complete pipeline successfully', async () => {
      const startTime = performance.now()

      // Mock source data
      const ianaTldData: IanaTldData = {
        tlds: ['com', 'net', 'org', 'info', 'test'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const ianaRdapData: IanaRdapData = {
        version: '1.0',
        services: [
          [
            ['com', 'net'],
            ['https://rdap.verisign.com/com/v1/', 'https://rdap.verisign.com/net/v1/']
          ],
          [
            ['org'],
            ['https://rdap.pir.org/']
          ],
          [
            ['info'],
            ['https://rdap.afilias.net/rdap/afilias/']
          ]
        ],
        description: 'RDAP Bootstrap Service Registry',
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
            'info': 'whois.afilias.net',
            'test': 'whois.test.example' // Only community data
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        },
        {
          source: 'alternative-source',
          url: 'https://example.com/alt-whois',
          data: {
            'com': 'alt.whois.com', // Alternative server
            'example': 'whois.example.com' // TLD not in IANA list
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      // Phase 1: Normalize data from all sources
      const normalizedIanaTlds = normalizeIanaTlds(ianaTldData)
      const normalizedRdap = normalizeIanaRdap(ianaRdapData)
      const normalizedCommunity = normalizeCommunityWhois(communityWhoisData)

      expect(normalizedIanaTlds.size).toBe(5)
      expect(normalizedRdap.size).toBe(4) // com, net, org, info
      expect(normalizedCommunity.size).toBe(5) // com, net, org, info, test

      // Phase 2: Combine normalized data
      const combinedTlds = new Map()

      // Start with IANA base
      for (const [tld, data] of normalizedIanaTlds) {
        combinedTlds.set(tld, data)
      }

      // Add RDAP services
      for (const [tld, services] of normalizedRdap) {
        const existing = combinedTlds.get(tld)
        if (existing) {
          existing.services.push(...services)
        } else {
          combinedTlds.set(tld, {
            tld,
            services,
            lastUpdated: new Date().toISOString()
          })
        }
      }

      // Add community WHOIS services
      for (const [tld, services] of normalizedCommunity) {
        const existing = combinedTlds.get(tld)
        if (existing) {
          existing.services.push(...services)
        } else {
          // TLD not in IANA list - this would normally be flagged as a warning
          combinedTlds.set(tld, {
            tld,
            services,
            lastUpdated: new Date().toISOString()
          })
        }
      }

      expect(combinedTlds.size).toBe(6) // 5 IANA + 1 community-only

      // Phase 3: Merge and resolve conflicts
      const mergedTlds = mergeNormalizedTlds(combinedTlds, {
        allowMultiplePerProtocol: true,
        maxServicesPerTld: 10,
        includeDebugNotes: true
      })

      expect(mergedTlds.size).toBe(6)

      // Verify .com has both WHOIS and RDAP services
      const comTld = mergedTlds.get('com')!
      expect(comTld.services.length).toBeGreaterThan(2) // RDAP + multiple WHOIS
      expect(comTld.services.some(s => s.protocol === 'rdap')).toBe(true)
      expect(comTld.services.some(s => s.protocol === 'whois')).toBe(true)
      expect(comTld.defaultServiceId).toBeDefined()

      // Verify service prioritization (IANA/RDAP should be preferred)
      const topService = comTld.services[0]
      expect(['iana', 'rdap']).toContain(topService.source.origin)

      // Verify .test has only community WHOIS (no RDAP)
      const testTld = mergedTlds.get('test')!
      expect(testTld.services).toHaveLength(1)
      expect(testTld.services[0]!.protocol).toBe('whois')
      expect(testTld.services[0]!.source.origin).toBe('community')

      // Phase 4: Compute statistics
      const mergeStats = getMergeStats(mergedTlds)
      expect(mergeStats.totalTlds).toBe(6)
      expect(mergeStats.totalServices).toBeGreaterThan(10) // Multiple services per TLD
      expect(mergeStats.servicesByProtocol.whois).toBeGreaterThan(0)
      expect(mergeStats.servicesByProtocol.rdap).toBeGreaterThan(0)

      const warnings = ['Community WHOIS data for unknown TLD: example']
      const generationStats = computeGenerationStats(
        mergedTlds,
        {
          'iana-tlds': ianaTldData.fetchedAt,
          'iana-rdap': ianaRdapData.fetchedAt,
          'community-whois': communityWhoisData[0].lastUpdated
        },
        warnings
      )

      expect(generationStats.totalTlds).toBe(6)
      expect(generationStats.totalServices).toBeGreaterThan(10)
      expect(generationStats.warnings).toEqual(warnings)
      expect(generationStats.perProtocolCoverage.whois).toBeGreaterThan(0)
      expect(generationStats.perProtocolCoverage.rdap).toBeGreaterThan(0)
      expect(generationStats.perOriginCounts.iana).toBeGreaterThan(0)
      expect(generationStats.perOriginCounts.rdap).toBeGreaterThan(0)
      expect(generationStats.perOriginCounts.community).toBeGreaterThan(0)

      // Phase 5: Generate TypeScript code
      await generateTldDataFile(mergedTlds, generationStats, {
        outputPath: testOutputPath,
        formatOutput: true,
        validateOutput: true,
        includeDebugInfo: true,
        customHeader: 'Integration test generated data'
      })

      // Verify generated file
      const generatedContent = await readFile(testOutputPath, 'utf-8')
      
      // Check file header
      expect(generatedContent).toContain('AUTO-GENERATED FILE - DO NOT EDIT MANUALLY')
      expect(generatedContent).toContain('Integration test generated data')
      expect(generatedContent).toContain(`Schema Version: ${SCHEMA_VERSION}`)
      expect(generatedContent).toContain('GENERATION WARNINGS:')
      expect(generatedContent).toContain('Community WHOIS data for unknown TLD: example')

      // Check imports
      expect(generatedContent).toContain("import type {")
      expect(generatedContent).toContain("TldServer,")
      expect(generatedContent).toContain("GenerationMetadata,")
      expect(generatedContent).toContain("} from '../tlds/schema.js';")

      // Check main export structure
      expect(generatedContent).toContain('export const TLD_DATA = {')
      expect(generatedContent).toContain('meta:')
      expect(generatedContent).toContain('tlds:')
      expect(generatedContent).toContain('} as const;')

      // Check TLD data
      expect(generatedContent).toContain('"com":')
      expect(generatedContent).toContain('"net":')
      expect(generatedContent).toContain('"org":')
      expect(generatedContent).toContain('"test":')

      // Check metadata
      expect(generatedContent).toContain(`"schemaVersion": ${SCHEMA_VERSION}`)
      expect(generatedContent).toContain('"totalTlds": 6')
      expect(generatedContent).toContain('"warnings": [')
      expect(generatedContent).toContain('Community WHOIS data for unknown TLD: example')

      // Check named exports
      expect(generatedContent).toContain('export const tldServers = TLD_DATA.tlds;')
      expect(generatedContent).toContain('export const metadata = TLD_DATA.meta;')
      expect(generatedContent).toContain('export default TLD_DATA.tlds;')

      // Check debug utilities (since includeDebugInfo is true)
      expect(generatedContent).toContain('export const DEBUG = {')
      expect(generatedContent).toContain('getProtocolStats()')
      expect(generatedContent).toContain('getOriginStats()')

      // Verify the generated file is valid TypeScript by attempting to evaluate its structure
      const tldDataMatch = generatedContent.match(/export const TLD_DATA = ({[\s\S]*?}) as const;/)
      expect(tldDataMatch).not.toBeNull()

      const endTime = performance.now()
      console.log(`Pipeline completed in ${(endTime - startTime).toFixed(2)}ms`)
    })

    it('should handle empty data sources gracefully', async () => {
      // Test with minimal data
      const ianaTldData: IanaTldData = {
        tlds: ['minimal'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const ianaRdapData: IanaRdapData = {
        version: '1.0',
        services: [],
        description: 'Empty RDAP Bootstrap Service Registry',
        publication: '2023-01-01T00:00:00Z',
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const communityWhoisData: CommunityWhoisData = []

      // Run pipeline
      const normalizedIanaTlds = normalizeIanaTlds(ianaTldData)
      const normalizedRdap = normalizeIanaRdap(ianaRdapData)
      const normalizedCommunity = normalizeCommunityWhois(communityWhoisData)

      expect(normalizedIanaTlds.size).toBe(1)
      expect(normalizedRdap.size).toBe(0)
      expect(normalizedCommunity.size).toBe(0)

      const combinedTlds = normalizedIanaTlds
      const mergedTlds = mergeNormalizedTlds(combinedTlds)

      expect(mergedTlds.size).toBe(1)
      const minimalTld = mergedTlds.get('minimal')!
      expect(minimalTld.services).toHaveLength(0)
      expect(minimalTld.defaultServiceId).toBeUndefined()

      // Should still be able to generate valid output
      const generationStats = computeGenerationStats(mergedTlds, {
        'iana-tlds': ianaTldData.fetchedAt,
        'iana-rdap': ianaRdapData.fetchedAt,
        'community-whois': '2023-01-01T00:00:00Z'
      })

      await generateTldDataFile(mergedTlds, generationStats, {
        outputPath: testOutputPath,
        formatOutput: true,
        validateOutput: true
      })

      const generatedContent = await readFile(testOutputPath, 'utf-8')
      expect(generatedContent).toContain('"minimal":')
      expect(generatedContent).toContain('"services": []')
    })

    it('should validate consistency across pipeline stages', () => {
      // Create test data with known characteristics
      const ianaTldData: IanaTldData = {
        tlds: ['validation-test'],
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const communityWhoisData: CommunityWhoisData = [
        {
          source: 'test-source',
          url: 'https://test.example.com',
          data: {
            'validation-test': 'whois.validation-test.com'
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      // Normalize
      const normalizedIana = normalizeIanaTlds(ianaTldData)
      const normalizedCommunity = normalizeCommunityWhois(communityWhoisData)

      // Combine
      const combinedTlds = new Map()
      for (const [tld, data] of normalizedIana) {
        combinedTlds.set(tld, data)
      }
      for (const [tld, services] of normalizedCommunity) {
        const existing = combinedTlds.get(tld)
        if (existing) {
          existing.services.push(...services)
        }
      }

      // Merge
      const mergedTlds = mergeNormalizedTlds(combinedTlds)

      // Validate consistency
      expect(mergedTlds.size).toBe(1)
      
      const testTld = mergedTlds.get('validation-test')!
      expect(testTld.tld).toBe('validation-test')
      expect(testTld.services).toHaveLength(1)
      
      const service = testTld.services[0]
      expect(service.protocol).toBe('whois')
      expect(service.host).toBe('whois.validation-test.com')
      expect(service.source.origin).toBe('community')
      expect(service.source.retrievedAt).toBe('2023-01-01T00:00:00Z')

      // Verify default service ID points to existing service
      if (testTld.defaultServiceId) {
        const defaultService = testTld.services.find(s => s.id === testTld.defaultServiceId)
        expect(defaultService).toBeDefined()
      }
    })
  })

  describe('Error Handling', () => {
    it('should handle malformed source data', () => {
      const malformedCommunityData: CommunityWhoisData = [
        {
          source: 'malformed-source',
          url: 'https://malformed.example.com',
          data: {
            'valid-tld': 'whois.valid.com',
            '': 'whois.empty-tld.com', // Empty TLD name
            'invalid-host': '', // Empty host
            'no-host': undefined as any, // Invalid host type
          },
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      // Should not throw, but filter out invalid entries
      const normalized = normalizeCommunityWhois(malformedCommunityData)
      
      expect(normalized.size).toBe(1) // Only valid-tld should remain
      expect(normalized.has('valid-tld')).toBe(true)
      expect(normalized.has('')).toBe(false)
      expect(normalized.has('invalid-host')).toBe(false)
      expect(normalized.has('no-host')).toBe(false)
    })

    it('should handle merge validation failures', () => {
      // Create data that will cause validation issues
      const normalizedTlds = new Map([
        ['invalid-tld', {
          tld: 'invalid-tld',
          services: [
            {
              id: 'service-1',
              protocol: 'whois' as const,
              host: 'whois.test.com',
              // Missing required port for WHOIS
              timeoutMs: 8000,
              retry: { maxAttempts: 3, initialDelayMs: 1000, maxDelayMs: 8000, backoffStrategy: 'exponential' as const, jitter: true },
              status: 'unknown' as const,
              source: {
                origin: 'community' as const,
                priority: 70,
                retrievedAt: '2023-01-01T00:00:00Z',
                verificationStatus: "unknown",
      reliabilityScore: 0.7
              }
            }
          ],
          lastUpdated: '2023-01-01T00:00:00Z'
        }]
      ])

      const mergedTlds = mergeNormalizedTlds(normalizedTlds)
      const invalidTld = mergedTlds.get('invalid-tld')!

      // Validation should catch the missing port
      const { validateMergedTld } = require('../../../src/tlds/generator/merge.js')
      const validation = validateMergedTld(invalidTld)
      
      expect(validation.isValid).toBe(false)
      expect(validation.errors.some((error: string) => error.includes('WHOIS service requires port'))).toBe(true)
    })

    it('should handle code generation validation failures', async () => {
      const invalidTld = {
        tld: '', // Invalid empty TLD name
        services: [],
        lastUpdated: '2023-01-01T00:00:00Z'
      }

      const invalidData = new Map([['', invalidTld]])
      const generationStats = computeGenerationStats(invalidData, {
        'iana-tlds': '2023-01-01T00:00:00Z'
      })

      // Should throw during validation
      await expect(generateTldDataFile(invalidData, generationStats, {
        outputPath: testOutputPath,
        validateOutput: true
      })).rejects.toThrow('Generated data validation failed')
    })
  })

  describe('Performance Characteristics', () => {
    it('should complete pipeline within reasonable time for moderate dataset', async () => {
      const startTime = performance.now()

      // Create a moderate dataset (50 TLDs)
      const tlds = Array.from({ length: 50 }, (_, i) => `test${i}`)
      
      const ianaTldData: IanaTldData = {
        tlds,
        fetchedAt: '2023-01-01T00:00:00Z'
      }

      const communityData: Record<string, string> = {}
      tlds.forEach((tld, i) => {
        communityData[tld] = `whois${i}.test.com`
      })

      const communityWhoisData: CommunityWhoisData = [
        {
          source: 'perf-test-source',
          url: 'https://perf.test.com',
          data: communityData,
          lastUpdated: '2023-01-01T00:00:00Z'
        }
      ]

      // Run pipeline
      const normalizedIana = normalizeIanaTlds(ianaTldData)
      const normalizedCommunity = normalizeCommunityWhois(communityWhoisData)

      const combinedTlds = new Map()
      for (const [tld, data] of normalizedIana) {
        combinedTlds.set(tld, data)
      }
      for (const [tld, services] of normalizedCommunity) {
        const existing = combinedTlds.get(tld)
        if (existing) {
          existing.services.push(...services)
        }
      }

      const mergedTlds = mergeNormalizedTlds(combinedTlds)
      const generationStats = computeGenerationStats(mergedTlds, {
        'iana-tlds': ianaTldData.fetchedAt,
        'community-whois': communityWhoisData[0].lastUpdated
      })

      await generateTldDataFile(mergedTlds, generationStats, {
        outputPath: testOutputPath,
        formatOutput: true,
        validateOutput: true
      })

      const endTime = performance.now()
      const duration = endTime - startTime

      // Should complete in reasonable time (under 1 second for 50 TLDs)
      expect(duration).toBeLessThan(1000)
      
      // Verify all TLDs were processed
      expect(mergedTlds.size).toBe(50)
      
      const generatedContent = await readFile(testOutputPath, 'utf-8')
      expect(generatedContent).toContain('"test0":')
      expect(generatedContent).toContain('"test49":')
    })
  })
})