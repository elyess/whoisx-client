#!/usr/bin/env node

/**
 * TLD Classifier/Merger CLI
 * 
 * Command-line interface for TLD data merging operations with progress reporting
 * and various output options.
 */

import * as fs from 'fs/promises';
import * as path from 'path';

import { stableStringify } from '../../src/tlds/utils.js';

import { TldClassifierMerger } from './classifyMerge.js';

/**
 * CLI configuration
 */
interface CliConfig {
  command: 'merge' | 'validate' | 'diff';
  outputDir: string;
  reportDir: string;
  dataDir: string;
  pretty: boolean;
  dryRun: boolean;
  noLegacy: boolean;
  strict: boolean;
  baseline?: string;
  verbose: boolean;
}

/**
 * Progress tracker for CLI operations
 */
class ProgressTracker {
  private steps: Array<{ name: string; completed: boolean; startTime?: number; endTime?: number }> = [];
  private verbose: boolean;

  constructor(verbose = false) {
    this.verbose = verbose;
  }

  addStep(name: string): void {
    this.steps.push({ name, completed: false });
  }

  startStep(name: string): void {
    const step = this.steps.find(s => s.name === name);
    if (step) {
      step.startTime = Date.now();
      if (this.verbose) {
        console.log(`🔄 ${name}...`);
      }
    }
  }

  completeStep(name: string): void {
    const step = this.steps.find(s => s.name === name);
    if (step) {
      step.completed = true;
      step.endTime = Date.now();
      const duration = step.startTime ? step.endTime - step.startTime : 0;
      if (this.verbose) {
        console.log(`✅ ${name} (${duration}ms)`);
      }
    }
  }

  failStep(name: string, error: string): void {
    const step = this.steps.find(s => s.name === name);
    if (step) {
      step.endTime = Date.now();
      const duration = step.startTime ? step.endTime - step.startTime : 0;
      console.error(`❌ ${name} failed (${duration}ms): ${error}`);
    }
  }

  printSummary(): void {
    const completed = this.steps.filter(s => s.completed).length;
    const total = this.steps.length;
    const totalTime = this.steps.reduce((sum, step) => {
      if (step.startTime && step.endTime) {
        return sum + (step.endTime - step.startTime);
      }
      return sum;
    }, 0);

    console.log();
    console.log(`📊 Summary: ${completed}/${total} steps completed in ${totalTime}ms`);
    
    if (this.verbose) {
      for (const step of this.steps) {
        const status = step.completed ? '✅' : '❌';
        const duration = step.startTime && step.endTime 
          ? `(${step.endTime - step.startTime}ms)` 
          : '';
        console.log(`  ${status} ${step.name} ${duration}`);
      }
    }
  }
}

/**
 * Parse command line arguments
 */
function parseArgs(args: string[]): CliConfig {
  const config: CliConfig = {
    command: 'merge',
    outputDir: 'build/out',
    reportDir: 'build/reports',
    dataDir: 'data',
    pretty: false,
    dryRun: false,
    noLegacy: false,
    strict: false,
    verbose: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case 'merge':
      case 'validate':
      case 'diff':
        config.command = arg;
        break;
        
      case '--output-dir':
        config.outputDir = args[++i];
        break;
        
      case '--report-dir':
        config.reportDir = args[++i];
        break;
        
      case '--data-dir':
        config.dataDir = args[++i];
        break;
        
      case '--baseline':
        config.baseline = args[++i];
        break;
        
      case '--pretty':
        config.pretty = true;
        break;
        
      case '--dry-run':
        config.dryRun = true;
        break;
        
      case '--no-legacy':
        config.noLegacy = true;
        break;
        
      case '--strict':
        config.strict = true;
        break;
        
      case '--verbose':
      case '-v':
        config.verbose = true;
        break;
        
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
        break;
    }
  }

  return config;
}

/**
 * Print CLI usage help
 */
function printHelp(): void {
  console.log(`
TLD Classifier/Merger CLI

Usage: tsx scripts/tlds/cli.ts [command] [options]

Commands:
  merge      Run end-to-end merge and write outputs (default)
  validate   Validate existing merged files
  diff       Compare with previous outputs for sanity checks

Options:
  --output-dir DIR     Output directory (default: build/out)
  --report-dir DIR     Report directory (default: build/reports)
  --data-dir DIR       Data directory (default: data)
  --baseline FILE      Baseline file for diff command
  --pretty             Pretty-print JSON output
  --dry-run            Don't write files, just validate
  --no-legacy          Skip legacy format output
  --strict             Fail fast on any errors
  --verbose, -v        Verbose progress reporting
  --help, -h           Show this help message

Examples:
  tsx scripts/tlds/cli.ts merge --verbose
  tsx scripts/tlds/cli.ts merge --output-dir dist --pretty --no-legacy
  tsx scripts/tlds/cli.ts validate --strict
  tsx scripts/tlds/cli.ts diff --baseline build/out/tlds.merged.json
`);
}

/**
 * Execute merge command
 */
async function executeMerge(config: CliConfig): Promise<void> {
  const progress = new ProgressTracker(config.verbose);
  
  // Set up progress steps
  progress.addStep('Initialize merger');
  progress.addStep('Load data sources');
  progress.addStep('Classify and merge');
  progress.addStep('Generate reports');
  if (!config.dryRun) {
    progress.addStep('Write outputs');
  }

  try {
    // Initialize merger
    progress.startStep('Initialize merger');
    const merger = new TldClassifierMerger({
      dataDir: config.dataDir,
      outputDir: config.outputDir,
      reportDir: config.reportDir,
      strict: config.strict,
      log: config.verbose ? console.log : () => {},
    });
    progress.completeStep('Initialize merger');

    // Load sources
    progress.startStep('Load data sources');
    await merger.loadAllSources();
    progress.completeStep('Load data sources');

    // Perform merge
    progress.startStep('Classify and merge');
    const merged = merger.classifyAndMerge();
    progress.completeStep('Classify and merge');

    // Generate conflict report
    progress.startStep('Generate reports');
    const conflictReport = merger.generateConflictReport(merged);
    progress.completeStep('Generate reports');

    // Print summary
    console.log();
    console.log('📊 Merge Summary:');
    console.log(`  TLDs processed: ${merged.meta.totalTlds}`);
    console.log(`  Services generated: ${merged.meta.totalServices}`);
    console.log(`  Conflicts detected: ${conflictReport.summary.totalConflicts}`);
    console.log(`  WHOIS coverage: ${merged.meta.perProtocolCoverage.whois}`);
    console.log(`  RDAP coverage: ${merged.meta.perProtocolCoverage.rdap}`);
    
    if (merged.meta.warnings.length > 0) {
      console.log(`  Warnings: ${merged.meta.warnings.length}`);
      if (config.verbose) {
        for (const warning of merged.meta.warnings) {
          console.log(`    ⚠️  ${warning}`);
        }
      }
    }

    // Write outputs unless dry run
    if (!config.dryRun) {
      progress.startStep('Write outputs');
      
      const outputs: any = {
        mergedJsonPath: path.join(config.outputDir, 'tlds.merged.json'),
      };
      
      if (!config.noLegacy) {
        outputs.legacyJsonPath = path.join(config.outputDir, 'tlds.legacy.json');
      }

      await merger.writeOutputs(outputs);
      progress.completeStep('Write outputs');

      console.log();
      console.log('📝 Output Files:');
      console.log(`  Merged data: ${outputs.mergedJsonPath}`);
      if (!config.noLegacy) {
        console.log(`  Legacy format: ${outputs.legacyJsonPath}`);
      }
      console.log(`  Conflict report: ${config.reportDir}/tld-conflicts-latest.json`);
    } else {
      console.log();
      console.log('🔍 Dry run - no files written');
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌ Merge failed: ${message}`);
    if (config.verbose && error instanceof Error && error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  } finally {
    progress.printSummary();
  }
}

/**
 * Execute validate command
 */
async function executeValidate(config: CliConfig): Promise<void> {
  const progress = new ProgressTracker(config.verbose);
  
  progress.addStep('Load merged file');
  progress.addStep('Validate schema');
  progress.addStep('Check integrity');

  try {
    const mergedPath = path.join(config.outputDir, 'tlds.merged.json');
    
    progress.startStep('Load merged file');
    const content = await fs.readFile(mergedPath, 'utf-8');
    const merged = JSON.parse(content);
    progress.completeStep('Load merged file');

    progress.startStep('Validate schema');
    // Basic schema validation
    if (!merged.meta || !merged.tlds) {
      throw new Error('Invalid merged file structure');
    }
    
    if (typeof merged.meta.schemaVersion !== 'number') {
      throw new Error('Missing or invalid schema version');
    }
    
    if (typeof merged.meta.totalTlds !== 'number' || merged.meta.totalTlds <= 0) {
      throw new Error('Invalid TLD count');
    }
    progress.completeStep('Validate schema');

    progress.startStep('Check integrity');
    
    // Use the comprehensive validator
    const { validateTldDatabase } = await import('./validator.js');
    const validationResult = validateTldDatabase(merged);
    
    if (!validationResult.valid) {
      console.log();
      console.log('❌ Validation errors found:');
      
      for (const error of validationResult.errors.slice(0, 10)) {
        console.log(`  ❌ ${error.type}: ${error.message}`);
        if (error.path) {
          console.log(`     Path: ${error.path}`);
        }
        if (error.value !== undefined) {
          console.log(`     Value: ${JSON.stringify(error.value)}`);
        }
      }
      
      if (validationResult.errors.length > 10) {
        console.log(`  ... and ${validationResult.errors.length - 10} more errors`);
      }
      
      if (validationResult.warnings.length > 0) {
        console.log();
        console.log('⚠️  Validation warnings:');
        for (const warning of validationResult.warnings.slice(0, 5)) {
          console.log(`  ⚠️  ${warning.type}: ${warning.message}`);
          if (warning.path) {
            console.log(`     Path: ${warning.path}`);
          }
        }
        
        if (validationResult.warnings.length > 5) {
          console.log(`  ... and ${validationResult.warnings.length - 5} more warnings`);
        }
      }
      
      throw new Error(`Validation failed with ${validationResult.summary.totalErrors} errors and ${validationResult.summary.totalWarnings} warnings`);
    }
    
    progress.completeStep('Check integrity');

    console.log();
    console.log('✅ Validation successful');
    console.log(`  File: ${mergedPath}`);
    console.log(`  Schema version: ${merged.meta.schemaVersion}`);
    console.log(`  TLDs: ${merged.meta.totalTlds} (${validationResult.summary.validTlds} valid)`);
    console.log(`  Services: ${merged.meta.totalServices}`);
    console.log(`  Generated: ${merged.meta.generatedAt}`);
    
    if (validationResult.warnings.length > 0) {
      console.log(`  Warnings: ${validationResult.warnings.length}`);
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌ Validation failed: ${message}`);
    process.exit(1);
  } finally {
    progress.printSummary();
  }
}

/**
 * Execute diff command
 */
async function executeDiff(config: CliConfig): Promise<void> {
  const progress = new ProgressTracker(config.verbose);
  
  progress.addStep('Load baseline');
  progress.addStep('Load current');
  progress.addStep('Compare data');

  try {
    if (!config.baseline) {
      throw new Error('--baseline option is required for diff command');
    }

    const currentPath = path.join(config.outputDir, 'tlds.merged.json');

    progress.startStep('Load baseline');
    const baselineContent = await fs.readFile(config.baseline, 'utf-8');
    const baseline = JSON.parse(baselineContent);
    progress.completeStep('Load baseline');

    progress.startStep('Load current');
    const currentContent = await fs.readFile(currentPath, 'utf-8');
    const current = JSON.parse(currentContent);
    progress.completeStep('Load current');

    progress.startStep('Compare data');
    
    const baselineTlds = new Set(Object.keys(baseline.tlds || {}));
    const currentTlds = new Set(Object.keys(current.tlds || {}));
    
    const added = Array.from(currentTlds).filter(tld => !baselineTlds.has(tld));
    const removed = Array.from(baselineTlds).filter(tld => !currentTlds.has(tld));
    const changed: string[] = [];
    
    // Check for changes in existing TLDs
    for (const tld of baselineTlds) {
      if (currentTlds.has(tld)) {
        const baselineRecord = JSON.stringify(baseline.tlds[tld]);
        const currentRecord = JSON.stringify(current.tlds[tld]);
        if (baselineRecord !== currentRecord) {
          changed.push(tld);
        }
      }
    }
    
    progress.completeStep('Compare data');

    console.log();
    console.log('📊 Diff Summary:');
    console.log(`  Baseline: ${config.baseline}`);
    console.log(`  Current: ${currentPath}`);
    console.log(`  Added TLDs: ${added.length}`);
    console.log(`  Removed TLDs: ${removed.length}`);
    console.log(`  Changed TLDs: ${changed.length}`);
    
    if (config.verbose) {
      if (added.length > 0) {
        console.log(`\n➕ Added TLDs (${added.length}):`);
        for (const tld of added.sort()) {
          console.log(`  + ${tld}`);
        }
      }
      
      if (removed.length > 0) {
        console.log(`\n➖ Removed TLDs (${removed.length}):`);
        for (const tld of removed.sort()) {
          console.log(`  - ${tld}`);
        }
      }
      
      if (changed.length > 0) {
        console.log(`\n🔄 Changed TLDs (${changed.length}):`);
        for (const tld of changed.sort()) {
          console.log(`  ~ ${tld}`);
        }
      }
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`❌ Diff failed: ${message}`);
    process.exit(1);
  } finally {
    progress.printSummary();
  }
}

/**
 * Main CLI entry point
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }

  const config = parseArgs(args);
  
  console.log(`🚀 TLD Classifier/Merger CLI - ${config.command} command`);
  
  if (config.verbose) {
    console.log('📋 Configuration:');
    console.log(`  Command: ${config.command}`);
    console.log(`  Data directory: ${config.dataDir}`);
    console.log(`  Output directory: ${config.outputDir}`);
    console.log(`  Report directory: ${config.reportDir}`);
    console.log(`  Options: ${JSON.stringify({
      pretty: config.pretty,
      dryRun: config.dryRun,
      noLegacy: config.noLegacy,
      strict: config.strict,
    })}`);
    console.log();
  }

  switch (config.command) {
    case 'merge':
      await executeMerge(config);
      break;
    case 'validate':
      await executeValidate(config);
      break;
    case 'diff':
      await executeDiff(config);
      break;
    default:
      console.error(`❌ Unknown command: ${config.command}`);
      process.exit(1);
  }
}

// Run CLI if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('❌ CLI failed:', error);
    process.exit(1);
  });
}