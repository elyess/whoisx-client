/**
 * Error handling example
 * 
 * This example demonstrates comprehensive error handling patterns
 * with the whoisx-client library, including typed errors and recovery strategies.
 */

import { lookupDomain, lookupIp, isWhoisError, type LookupOptions } from '@elyess/whoisx-client';

async function errorHandlingExample() {
  console.log('🛡️ Error Handling Examples\n');

  // Example 1: Basic error handling with type checking
  console.log('1️⃣ Basic error handling with type checking');
  try {
    const result = await lookupDomain('example.com', {
      timeoutMs: 5000
    });
    console.log(`   ✅ Success: ${result.query} via ${result.protocol}`);
  } catch (error) {
    if (isWhoisError(error)) {
      // Structured error with code, server, and attempt info
      console.error(`   🔍 WHOIS error [${error.code}]: ${error.message}`);
      
      switch (error.code) {
        case 'timeout':
          console.log('   ⏰ Request timed out, try again later');
          break;
        case 'transport_failure':
          console.log('   🌐 Network error, check connectivity');
          break;
        case 'rdap_unavailable':
          console.log('   📡 RDAP service down, falling back to WHOIS');
          break;
        default:
          console.log(`   ❓ Other WHOIS error: ${error.message}`);
      }
    } else {
      console.error(`   ❌ Unexpected error: ${error.message}`);
    }
  }

  // Example 2: Timeout handling with retry strategy
  console.log('\n2️⃣ Timeout handling with retry strategy');
  const attemptLookupWithRetry = async (domain: string, maxAttempts: number = 3): Promise<any> => {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        console.log(`   🔄 Attempt ${attempt}/${maxAttempts} for ${domain}`);
        
        const result = await lookupDomain(domain, {
          timeoutMs: 3000, // Short timeout to trigger failures
          retries: 0       // Disable internal retries for this demo
        });
        
        console.log(`   ✅ Success on attempt ${attempt}: ${result.protocol}`);
        return result;
        
      } catch (error) {
        if (isWhoisError(error) && error.code === 'timeout') {
          console.log(`   ⏰ Attempt ${attempt} timed out`);
          
          if (attempt === maxAttempts) {
            console.log(`   ❌ All ${maxAttempts} attempts failed`);
            throw error;
          }
          
          // Exponential backoff
          const delay = Math.pow(2, attempt - 1) * 1000;
          console.log(`   ⏳ Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          // Non-timeout error, don't retry
          throw error;
        }
      }
    }
  };

  try {
    await attemptLookupWithRetry('example.org');
  } catch (error) {
    console.log('   💀 Final failure after all retries');
  }

  // Example 3: Handling different error types
  console.log('\n3️⃣ Handling different error types');
  const testCases = [
    { domain: 'nonexistent-domain-12345.invalid', description: 'Invalid TLD' },
    { domain: 'example.com', options: { timeoutMs: 1 }, description: 'Very short timeout' },
    // Note: We can't easily simulate network failures in examples, 
    // but the error handling patterns remain the same
  ];

  for (const testCase of testCases) {
    console.log(`   🧪 Testing: ${testCase.description}`);
    try {
      const result = await lookupDomain(testCase.domain, testCase.options || {});
      console.log(`   ✅ Unexpected success: ${result.protocol}`);
    } catch (error) {
      if (isWhoisError(error)) {
        console.log(`   📋 Error code: ${error.code}`);
        console.log(`   💬 Message: ${error.message}`);
        
        // Handle specific error scenarios
        switch (error.code) {
          case 'timeout':
          case 'connect_timeout':
          case 'response_timeout':
            console.log('   💡 Suggestion: Increase timeout or check network');
            break;
          case 'transport_failure':
            console.log('   💡 Suggestion: Check network connectivity and firewall');
            break;
          case 'retry_exhausted':
            console.log('   💡 Suggestion: Server may be temporarily unavailable');
            break;
          case 'referral_limit':
            console.log('   💡 Suggestion: Too many WHOIS server redirects');
            break;
          default:
            console.log('   💡 Check error details for more information');
        }
      } else {
        console.log(`   ⚠️ Non-WHOIS error: ${error.message}`);
      }
    }
  }

  // Example 4: Graceful degradation pattern
  console.log('\n4️⃣ Graceful degradation pattern');
  const lookupWithFallback = async (domain: string) => {
    const strategies = [
      { name: 'RDAP preferred', options: { preferRdap: true, timeoutMs: 5000 } },
      { name: 'WHOIS only', options: { preferRdap: false, timeoutMs: 10000 } },
      { name: 'Offline mode', options: { offline: true } }
    ];

    for (const strategy of strategies) {
      try {
        console.log(`   🎯 Trying strategy: ${strategy.name}`);
        const result = await lookupDomain(domain, strategy.options);
        console.log(`   ✅ Success with ${strategy.name}: ${result.protocol}`);
        return result;
      } catch (error) {
        console.log(`   ❌ ${strategy.name} failed: ${error.message}`);
      }
    }
    
    console.log('   💀 All strategies failed');
    return null;
  };

  const fallbackResult = await lookupWithFallback('example.com');
  if (fallbackResult) {
    console.log(`   🎉 Final result: ${fallbackResult.source}`);
  }

  // Example 5: Batch operations with error tolerance
  console.log('\n5️⃣ Batch operations with error tolerance');
  const domains = ['example.com', 'google.com', 'nonexistent.invalid'];
  const results = [];
  
  console.log('   📦 Processing batch of domains...');
  for (const domain of domains) {
    try {
      const result = await lookupDomain(domain, { timeoutMs: 5000 });
      results.push({ domain, success: true, data: result });
      console.log(`   ✅ ${domain}: Success`);
    } catch (error) {
      results.push({ 
        domain, 
        success: false, 
        error: isWhoisError(error) ? error.code : 'unknown' 
      });
      console.log(`   ❌ ${domain}: Failed (${isWhoisError(error) ? error.code : 'unknown'})`);
    }
  }

  console.log('\n   📊 Batch results summary:');
  const successful = results.filter(r => r.success).length;
  console.log(`   ✅ Successful: ${successful}/${results.length}`);
  console.log(`   ❌ Failed: ${results.length - successful}/${results.length}`);
}

// Run the example if this file is executed directly
if (require.main === module) {
  errorHandlingExample().catch(console.error);
}

export { errorHandlingExample };