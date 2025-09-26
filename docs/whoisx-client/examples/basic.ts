/**
 * Basic domain lookup example
 * 
 * This example demonstrates the simplest usage of the whoisx-client library
 * for performing domain lookups with automatic normalization and UTF-8 output.
 */

import { lookupDomain } from '@elyess/whoisx-client';

async function basicExample() {
  try {
    console.log('🔍 Looking up example.com...');
    
    // Simple domain lookup - automatically detects and normalizes
    const result = await lookupDomain('example.com');
    
    console.log('\n✅ Lookup successful!');
    console.log('📋 Results:');
    console.log(`  Protocol: ${result.protocol}`); // "rdap" or "whois"
    console.log(`  Source: ${result.source}`); // Server/registry used
    console.log(`  Encoding: ${result.encoding}`); // Always "utf-8"
    console.log(`  Query: ${result.query}`); // Original query
    
    if (result.tld) {
      console.log(`  TLD: ${result.tld}`);
    }
    
    console.log('\n📄 Raw response (first 200 chars):');
    console.log(result.raw.substring(0, 200) + '...');
    
  } catch (error) {
    console.error('❌ Error during lookup:', error.message);
    process.exit(1);
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  basicExample().catch(console.error);
}

export { basicExample };