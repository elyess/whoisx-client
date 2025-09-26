/**
 * RDAP/WHOIS Coordinator Demo
 * 
 * Demonstrates the capabilities of the new coordinator system that provides
 * intelligent RDAP-first lookups with WHOIS fallback and metadata analysis.
 */

import { 
  unifiedLookup, 
  rdapLookup, 
  whoisLookup, 
  metadataLookup,
  batchLookup,
  getTldCapabilities,
  analyzeTldCapabilities,
  isResourceActive,
  extractSimpleSummary,
  createConfiguredCoordinator 
} from '../src/coordinator/integration.js';

// ============================================================================
// Basic Usage Examples
// ============================================================================

async function basicUsageExample() {
  console.log('\n=== Basic Usage Examples ===');

  try {
    // Simple RDAP-first lookup with fallback to WHOIS
    console.log('\n1. Basic unified lookup:');
    const result1 = await unifiedLookup('example.com');
    console.log(`Protocol used: ${result1.protocol}`);
    console.log(`Server: ${result1.server}`);
    console.log(`Success: ${result1.success}`);
    console.log(`Active: ${isResourceActive(result1)}`);
    console.log(`Time taken: ${result1.totalTime}ms`);

    // Domain with TLD eligibility check
    console.log('\n2. Domain with TLD capabilities:');
    const capabilities = getTldCapabilities('google.co.uk');
    console.log(`TLD: ${capabilities.tld}`);
    console.log(`RDAP available: ${capabilities.rdapAvailable}`);
    console.log(`WHOIS available: ${capabilities.whoisAvailable}`);
    console.log(`Recommended protocol: ${capabilities.recommendedProtocol}`);
    console.log(`Special handling: ${capabilities.specialHandling ? 'Yes' : 'No'}`);

    const result2 = await unifiedLookup('google.co.uk');
    console.log(`Actual protocol used: ${result2.protocol}`);

  } catch (error) {
    console.error('Basic usage error:', error);
  }
}

// ============================================================================
// Protocol-Specific Examples
// ============================================================================

async function protocolSpecificExamples() {
  console.log('\n=== Protocol-Specific Examples ===');

  const domain = 'github.com';

  try {
    // RDAP-only lookup
    console.log('\n1. RDAP-only lookup:');
    const rdapResult = await rdapLookup(domain);
    console.log(`RDAP success: ${rdapResult.success}`);
    if (rdapResult.success) {
      console.log(`Name: ${rdapResult.data.name}`);
      console.log(`Status: ${rdapResult.data.status?.join(', ')}`);
      console.log(`Events: ${rdapResult.data.events?.length || 0} events`);
    }

    // WHOIS-only lookup
    console.log('\n2. WHOIS-only lookup:');
    const whoisResult = await whoisLookup(domain);
    console.log(`WHOIS success: ${whoisResult.success}`);
    if (whoisResult.success) {
      console.log(`Registrar: ${whoisResult.data.registrar}`);
      console.log(`Created: ${whoisResult.data.created}`);
      console.log(`Expires: ${whoisResult.data.expires}`);
    }

    // Metadata-only lookup (DNS analysis)
    console.log('\n3. Metadata-only lookup:');
    const metadataResult = await metadataLookup(domain);
    console.log(`Metadata success: ${metadataResult.success}`);
    if (metadataResult.success) {
      console.log(`DNS active: ${metadataResult.data.isDnsActive}`);
      console.log(`A records: ${metadataResult.data.dns?.a?.length || 0}`);
      console.log(`MX records: ${metadataResult.data.dns?.mx?.length || 0}`);
    }

  } catch (error) {
    console.error('Protocol-specific error:', error);
  }
}

// ============================================================================
// Different Query Types
// ============================================================================

async function queryTypeExamples() {
  console.log('\n=== Different Query Types ===');

  const queries = [
    { type: 'Domain', value: 'stackoverflow.com' },
    { type: 'IPv4', value: '8.8.8.8' },
    { type: 'IPv6', value: '2001:4860:4860::8888' },
    { type: 'ASN', value: 'AS15169' },
  ];

  for (const query of queries) {
    try {
      console.log(`\n${query.type}: ${query.value}`);
      const result = await unifiedLookup(query.value, { timeout: 15000 });
      
      console.log(`  Success: ${result.success}`);
      console.log(`  Protocol: ${result.protocol}`);
      console.log(`  Query type detected: ${result.query.type}`);
      
      const summary = extractSimpleSummary(result);
      console.log(`  Summary:`, JSON.stringify(summary, null, 2));

    } catch (error) {
      console.error(`  Error for ${query.value}:`, error);
    }
  }
}

// ============================================================================
// Batch Processing Examples
// ============================================================================

async function batchProcessingExample() {
  console.log('\n=== Batch Processing Examples ===');

  try {
    const domains = [
      'example.com',
      'google.com',
      'github.com',
      'stackoverflow.com',
      'reddit.com',
    ];

    console.log('\n1. Batch domain lookup:');
    const results = await batchLookup(domains, { timeout: 10000 });
    
    results.forEach((result, index) => {
      console.log(`${domains[index]}: ${result.success ? result.protocol : 'FAILED'} (${result.totalTime}ms)`);
    });

    console.log('\n2. TLD capability analysis:');
    const analysis = analyzeTldCapabilities(domains);
    console.log(`Total domains: ${analysis.totalDomains}`);
    console.log(`RDAP supported: ${analysis.rdapSupported}/${analysis.totalDomains}`);
    console.log(`WHOIS supported: ${analysis.whoisSupported}/${analysis.totalDomains}`);
    console.log(`Unique TLDs: ${analysis.uniqueTlds}`);
    console.log(`Recommended protocols:`, analysis.recommendedProtocols);

  } catch (error) {
    console.error('Batch processing error:', error);
  }
}

// ============================================================================
// Advanced Configuration Examples
// ============================================================================

async function advancedConfigurationExample() {
  console.log('\n=== Advanced Configuration Examples ===');

  try {
    // Custom configuration
    console.log('\n1. Custom fallback order (WHOIS first):');
    const result1 = await unifiedLookup('example.com', {
      preferRdap: false,
      fallbackOrder: ['whois', 'rdap', 'metadata'],
      timeout: 20000,
      maxAttempts: 2,
    });
    console.log(`Protocol used: ${result1.protocol}`);

    // Metadata collection disabled
    console.log('\n2. Minimal metadata collection:');
    const result2 = await unifiedLookup('example.com', {
      collectMetadata: false,
    });
    console.log(`Metadata present: ${!!result2.metadata}`);

    // Legacy mode for backward compatibility
    console.log('\n3. Legacy compatibility mode:');
    const result3 = await unifiedLookup('example.com', {
      legacyMode: true,
    });
    console.log(`Has legacy fields: ${!!(result3.raw && result3.server_used)}`);
    console.log(`Raw data type: ${typeof result3.raw}`);

    // Reusable coordinator instance
    console.log('\n4. Reusable coordinator:');
    const coordinator = createConfiguredCoordinator({
      timeout: 15000,
      preferRdap: true,
      enableFallback: true,
    });
    
    const result4 = await coordinator.lookup('example.com');
    console.log(`Coordinator result protocol: ${result4.protocol}`);

  } catch (error) {
    console.error('Advanced configuration error:', error);
  }
}

// ============================================================================
// Error Handling Examples
// ============================================================================

async function errorHandlingExample() {
  console.log('\n=== Error Handling Examples ===');

  try {
    // Invalid domain
    console.log('\n1. Invalid query:');
    const result1 = await unifiedLookup('invalid..domain');
    console.log(`Success: ${result1.success}`);
    console.log(`Error type: ${result1.error?.type}`);
    console.log(`Error message: ${result1.error?.message}`);

    // Non-existent domain
    console.log('\n2. Non-existent domain:');
    const result2 = await unifiedLookup('thisdoesnotexist12345.com');
    console.log(`Success: ${result2.success}`);
    console.log(`Protocol used: ${result2.protocol}`);
    console.log(`Active: ${isResourceActive(result2)}`);

    // Timeout example
    console.log('\n3. Short timeout:');
    const result3 = await unifiedLookup('example.com', { timeout: 1 }); // Very short timeout
    console.log(`Success: ${result3.success}`);
    console.log(`Error type: ${result3.error?.type}`);

    // Transport fallback demonstration
    console.log('\n4. RDAP-only on WHOIS-only TLD:');
    const result4 = await rdapLookup('example.edu', { timeout: 5000 });
    console.log(`RDAP-only success: ${result4.success}`);
    if (!result4.success) {
      // Try with fallback enabled
      const result4b = await unifiedLookup('example.edu', { timeout: 5000 });
      console.log(`With fallback - protocol: ${result4b.protocol}`);
    }

  } catch (error) {
    console.error('Error handling example error:', error);
  }
}

// ============================================================================
// Performance and Metadata Examples
// ============================================================================

async function performanceExample() {
  console.log('\n=== Performance and Metadata Examples ===');

  try {
    const domain = 'example.com';
    
    console.log('\n1. Performance comparison:');
    const start = Date.now();
    
    const result = await unifiedLookup(domain, { 
      collectMetadata: true 
    });
    
    const end = Date.now();
    
    console.log(`Total coordinator time: ${result.totalTime}ms`);
    console.log(`Wall clock time: ${end - start}ms`);
    console.log(`Protocol: ${result.protocol}`);
    console.log(`Attempts made: ${result.attempts.length}`);
    
    if (result.metadata) {
      result.metadata.attempts.forEach((attempt, index) => {
        console.log(`  Attempt ${index + 1}: ${attempt.protocol} - ${attempt.success ? 'SUCCESS' : 'FAILED'}`);
      });
    }

    console.log('\n2. TLD eligibility details:');
    if (result.eligibility) {
      console.log(`TLD: ${result.eligibility.tld}`);
      console.log(`Fallback order: ${result.eligibility.fallbackOrder.join(' → ')}`);
      console.log(`RDAP endpoints: ${result.eligibility.rdapEndpoints.length}`);
      console.log(`WHOIS servers: ${result.eligibility.whoisServers.length}`);
    }

  } catch (error) {
    console.error('Performance example error:', error);
  }
}

// ============================================================================
// Main Demo Runner
// ============================================================================

async function runCoordinatorDemo() {
  console.log('🚀 RDAP/WHOIS Coordinator Demo');
  console.log('==============================');

  try {
    await basicUsageExample();
    await protocolSpecificExamples(); 
    await queryTypeExamples();
    await batchProcessingExample();
    await advancedConfigurationExample();
    await errorHandlingExample();
    await performanceExample();

    console.log('\n✅ Demo completed successfully!');
    console.log('\nKey takeaways:');
    console.log('- RDAP-first strategy with intelligent fallback');
    console.log('- Support for domains, IPs, and ASNs');
    console.log('- Comprehensive TLD eligibility checking');
    console.log('- Rich metadata and performance tracking');
    console.log('- Batch operations and flexible configuration');
    console.log('- Backward compatibility with legacy systems');

  } catch (error) {
    console.error('\n❌ Demo failed:', error);
    process.exit(1);
  }
}

// Run the demo if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runCoordinatorDemo().catch(console.error);
}

export { runCoordinatorDemo };