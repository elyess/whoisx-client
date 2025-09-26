#!/usr/bin/env tsx

import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

interface TestOptions {
  update?: boolean
  watch?: boolean
  coverage?: boolean
  filter?: string
  verbose?: boolean
  bail?: boolean
  reporter?: string
  threads?: boolean | number
}

const VALID_REPORTERS = ['default', 'verbose', 'dot', 'junit', 'json', 'html']

function parseTestArgs(): TestOptions {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      update: { type: 'boolean', short: 'u' },
      watch: { type: 'boolean', short: 'w' },
      coverage: { type: 'boolean', short: 'c' },
      filter: { type: 'string', short: 'f' },
      verbose: { type: 'boolean', short: 'v' },
      bail: { type: 'boolean', short: 'b' },
      reporter: { type: 'string', short: 'r' },
      threads: { type: 'string', short: 't' },
      help: { type: 'boolean', short: 'h' }
    },
    allowPositionals: true
  })

  if (values.help) {
    console.log(`
TLD Generator Test Runner

Usage: npm run test:tlds [options] [filter]

Options:
  -u, --update     Update snapshots
  -w, --watch      Watch for changes and re-run tests
  -c, --coverage   Generate coverage report
  -f, --filter     Filter tests by pattern
  -v, --verbose    Verbose output
  -b, --bail       Stop on first failure
  -r, --reporter   Test reporter (${VALID_REPORTERS.join(', ')})
  -t, --threads    Number of threads (true/false/number)
  -h, --help       Show this help

Examples:
  npm run test:tlds                    # Run all TLD tests
  npm run test:tlds -- --update       # Update snapshots
  npm run test:tlds -- --watch        # Watch mode
  npm run test:tlds -- --filter com   # Test only .com TLD
  npm run test:tlds -- --coverage     # Generate coverage
  npm run test:tlds schema             # Test only schema module
    `)
    process.exit(0)
  }

  const options: TestOptions = {
    update: values.update,
    watch: values.watch,
    coverage: values.coverage,
    filter: values.filter || positionals[0],
    verbose: values.verbose,
    bail: values.bail,
    reporter: values.reporter
  }

  // Handle threads option
  if (values.threads !== undefined) {
    if (values.threads === 'true') options.threads = true
    else if (values.threads === 'false') options.threads = false
    else options.threads = parseInt(values.threads, 10)
  }

  // Validate reporter
  if (options.reporter && !VALID_REPORTERS.includes(options.reporter)) {
    console.error(`Invalid reporter: ${options.reporter}`)
    console.error(`Valid reporters: ${VALID_REPORTERS.join(', ')}`)
    process.exit(1)
  }

  return options
}

function buildVitestCommand(options: TestOptions): string[] {
  const cmd = ['npx', 'vitest']
  
  // Add run command if not in watch mode
  if (!options.watch) {
    cmd.push('run')
  }

  // Test pattern - focus on TLD tests
  const tldTestPattern = 'tests/tlds/**/*.spec.ts'
  cmd.push(tldTestPattern)

  // Add options
  if (options.update) cmd.push('--update-snapshots')
  if (options.coverage) cmd.push('--coverage')
  if (options.verbose) cmd.push('--verbose')
  if (options.bail) cmd.push('--bail')
  if (options.reporter) cmd.push('--reporter', options.reporter)
  
  if (options.threads !== undefined) {
    if (typeof options.threads === 'boolean') {
      cmd.push('--no-threads')
    } else {
      cmd.push('--threads', options.threads.toString())
    }
  }

  // Add filter if provided
  if (options.filter) {
    cmd.push('--grep', options.filter)
  }

  return cmd
}

function checkPrerequisites(): boolean {
  const requiredFiles = [
    'vitest.config.ts',
    'src/tlds/schema.ts',
    'src/tlds/generator/normalize.ts',
    'src/tlds/generator/merge.ts'
  ]

  for (const file of requiredFiles) {
    const fullPath = resolve(process.cwd(), file)
    if (!existsSync(fullPath)) {
      console.error(`❌ Required file not found: ${file}`)
      return false
    }
  }

  return true
}

async function runTests(options: TestOptions): Promise<number> {
  console.log('🧪 Running TLD Generator Tests...\n')

  if (!checkPrerequisites()) {
    console.error('\n❌ Prerequisites check failed. Please ensure all required files exist.')
    return 1
  }

  const command = buildVitestCommand(options)
  
  if (options.verbose) {
    console.log('Command:', command.join(' '))
    console.log('')
  }

  return new Promise((resolve) => {
    const proc = spawn(command[0], command.slice(1), {
      stdio: 'inherit',
      cwd: process.cwd()
    })

    proc.on('close', (code) => {
      if (code === 0) {
        console.log('\n✅ All TLD tests passed!')
      } else {
        console.log(`\n❌ Tests failed with exit code: ${code}`)
      }
      resolve(code || 0)
    })

    proc.on('error', (error) => {
      console.error(`\n❌ Failed to start test runner: ${error.message}`)
      resolve(1)
    })
  })
}

// Handle process signals
process.on('SIGINT', () => {
  console.log('\n⚡ Test run interrupted')
  process.exit(130)
})

process.on('SIGTERM', () => {
  console.log('\n⚡ Test run terminated')
  process.exit(143)
})

// Run the tests (ES module equivalent of require.main === module)
if (import.meta.url === `file://${process.argv[1]}`) {
  const options = parseTestArgs()
  
  runTests(options)
    .then(code => process.exit(code))
    .catch(error => {
      console.error('❌ Unexpected error:', error)
      process.exit(1)
    })
}

export { runTests, parseTestArgs, buildVitestCommand }
