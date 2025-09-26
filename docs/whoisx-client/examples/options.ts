/**
 * Configuration options example
 * 
 * This example demonstrates various configuration options available
 * in the whoisx-client library, including timeouts, retries, and preferences.
 */

import { lookupDomain, lookupIp, type LookupOptions } from '@elyess/whoisx-client';

async function optionsExample() {
  console.log('🎛️ Configuration Options Example\n');

  // Example 1: Custom timeout and retries
  console.log('1️⃣ Custom timeout and retries');
  try {
    const options: LookupOptions = {
      timeoutMs: 5000,  // 5 second timeout
      retries: 3,       // 3 retries on failure
      preferRdap: true  // Prefer RDAP over WHOIS
    };

    const result1 = await lookupDomain('example.com', options);
    console.log(`   ✅ ${result1.query} lookup via ${result1.protocol} (${result1.source})`);
  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }

  // Example 2: WHOIS-only mode (disable RDAP)
  console.log('\n2️⃣ WHOIS-only mode (disable RDAP)');
  try {
    const whoisOnlyResult = await lookupDomain('example.com', {
      preferRdap: false,    // Force WHOIS usage
      timeoutMs: 15000      // Longer timeout for WHOIS
    });
    console.log(`   ✅ ${whoisOnlyResult.query} lookup via ${whoisOnlyResult.protocol}`);
  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }

  // Example 3: Offline mode (static server data only)
  console.log('\n3️⃣ Offline mode (uses static server data only)');
  try {
    const offlineResult = await lookupDomain('example.com', {
      offline: true       // Uses only static TLD-to-server mappings
    });
    console.log(`   ✅ ${offlineResult.query} resolved to server: ${offlineResult.source}`);
  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }

  // Example 4: IP lookup with custom options
  console.log('\n4️⃣ IP lookup with custom options');
  try {
    const ipResult = await lookupIp('8.8.8.8', {
      timeoutMs: 8000,
      retries: 2,
      maxResponseSize: 32768  // Limit response size to 32KB
    });
    console.log(`   ✅ ${ipResult.query} lookup via ${ipResult.protocol}`);
    console.log(`   📊 Response length: ${ipResult.raw.length} chars`);
  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }

  // Example 5: AbortSignal for cancellation
  console.log('\n5️⃣ Request cancellation with AbortSignal');
  try {
    const controller = new AbortController();
    
    // Cancel request after 2 seconds
    setTimeout(() => {
      console.log('   ⏰ Cancelling request...');
      controller.abort();
    }, 2000);

    const cancelResult = await lookupDomain('example.org', {
      signal: controller.signal,
      timeoutMs: 10000  // This won't be reached due to abort
    });
    console.log(`   ✅ ${cancelResult.query} completed before cancellation`);
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('   🚫 Request was cancelled successfully');
    } else {
      console.error('   ❌ Error:', error.message);
    }
  }

  // Example 6: International domain with IDN support
  console.log('\n6️⃣ International domain (IDN support)');
  try {
    const idnResult = await lookupDomain('тест.рф', {  // Russian domain
      timeoutMs: 10000,
      preferRdap: true
    });
    console.log(`   ✅ ${idnResult.query} lookup successful`);
    console.log(`   🌐 Always UTF-8 encoded: ${idnResult.encoding}`);
    console.log(`   📝 Response preview: ${idnResult.raw.substring(0, 100)}...`);
  } catch (error) {
    console.error('   ❌ Error:', error.message);
  }
}

// Run the example if this file is executed directly
if (require.main === module) {
  optionsExample().catch(console.error);
}

export { optionsExample };