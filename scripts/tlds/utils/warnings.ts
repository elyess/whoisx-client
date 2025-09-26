/**
 * Warning collection and reporting utilities for community source validation
 */

import type { 
  Warning, 
  WarningCategory, 
  WarningsCollector, 
  WarningsSummary 
} from '../sources/community/types.js';

/**
 * Create a new warnings collector
 */
export function createWarningsCollector(): WarningsCollector {
  const warnings: Warning[] = [];

  const getCountsByCategory = () => {
    const counts: Record<WarningCategory, number> = {
      'invalid-hostname': 0,
      'invalid-port': 0,
      'invalid-tld': 0,
      'unknown-format': 0,
      'empty-service': 0,
      'normalization': 0,
      'duplicate-service': 0,
      'skipped-entry': 0,
    };
    
    for (const warning of warnings) {
      counts[warning.category] = (counts[warning.category] || 0) + 1;
    }
    
    return counts;
  };

  const getCountsBySource = () => {
    const counts: Record<string, number> = {};
    
    for (const warning of warnings) {
      if (warning.sourceId) {
        counts[warning.sourceId] = (counts[warning.sourceId] || 0) + 1;
      }
    }
    
    return counts;
  };

  const getSummary = () => {
    const byCategory = getCountsByCategory();
    const bySource = getCountsBySource();
    const examples: Record<WarningCategory, Warning[]> = {
      'invalid-hostname': [],
      'invalid-port': [],
      'invalid-tld': [],
      'unknown-format': [],
      'empty-service': [],
      'normalization': [],
      'duplicate-service': [],
      'skipped-entry': [],
    };
    
    // Collect up to 3 examples per category
    for (const warning of warnings) {
      if (examples[warning.category].length < 3) {
        examples[warning.category].push(warning);
      }
    }
    
    return {
      total: warnings.length,
      byCategory,
      bySource,
      examples,
    };
  };

  return {
    warnings,
    
    addWarning: (warning: Omit<Warning, 'sourceId'>, sourceId?: string) => {
      warnings.push({
        ...warning,
        sourceId,
      });
    },
    
    getCountsByCategory,
    getCountsBySource,
    getSummary,
    
    clear: () => {
      warnings.length = 0;
    },
  };
}

/**
 * Print warnings summary to console
 */
export function printWarningsSummary(summary: WarningsSummary, options: {
  showExamples?: boolean;
  maxExamplesPerCategory?: number;
} = {}): void {
  const { showExamples = true, maxExamplesPerCategory = 3 } = options;
  
  if (summary.total === 0) {
    console.log('✅ No validation warnings');
    return;
  }
  
  console.log(`⚠️  Validation warnings: ${summary.total} total`);
  console.log('');
  
  // Print by category
  console.log('By category:');
  for (const [category, count] of Object.entries(summary.byCategory)) {
    if (count > 0) {
      console.log(`  ${category}: ${count}`);
    }
  }
  console.log('');
  
  // Print by source
  if (Object.keys(summary.bySource).length > 0) {
    console.log('By source:');
    for (const [source, count] of Object.entries(summary.bySource)) {
      console.log(`  ${source}: ${count}`);
    }
    console.log('');
  }
  
  // Print examples if requested
  if (showExamples) {
    for (const [category, warnings] of Object.entries(summary.examples)) {
      if (warnings.length > 0) {
        console.log(`Examples for ${category}:`);
        const displayCount = Math.min(warnings.length, maxExamplesPerCategory);
        for (let i = 0; i < displayCount; i++) {
          const warning = warnings[i];
          const context = warning.tld ? ` (${warning.tld})` : '';
          console.log(`  • ${warning.message}${context}`);
        }
        if (warnings.length > displayCount) {
          console.log(`  • ... and ${warnings.length - displayCount} more`);
        }
        console.log('');
      }
    }
  }
}