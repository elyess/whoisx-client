# TLD Generator Testing Suite

This document describes the comprehensive testing suite for the TLD data generation system.

## Overview

The testing suite provides comprehensive validation for all components of the TLD generation pipeline:

- **Schema validation**: Tests unified TLD schema types and validation functions
- **Data normalization**: Tests conversion from source formats to internal representation
- **Merging logic**: Tests combination of multiple TLD data sources with prioritization
- **Integration**: Tests the complete pipeline from source data to generated files
- **Snapshots**: Tests known TLD configurations to catch regressions

## Test Structure

```
test/tlds/
├── run-tests.ts           # Custom test runner with CLI options
├── schema.spec.ts         # Schema validation tests
├── normalization.spec.ts  # Data normalization tests
├── merging.spec.ts        # Data merging tests
├── integration.spec.ts    # End-to-end pipeline tests
└── snapshots/
    └── known-tlds.spec.ts # Snapshot tests for known TLDs
```

## Running Tests

### Basic Commands

```bash
# Run all TLD tests
npm run test:tlds

# Update snapshots
npm run test:tlds:update

# Watch mode for development
npm run test:tlds:watch

# Generate coverage report
npm run test:tlds:coverage
```

### Advanced Options

The test runner supports additional options:

```bash
# Run specific tests by filter
npm run test:tlds -- --filter "schema"
npm run test:tlds -- --filter "com"

# Verbose output
npm run test:tlds -- --verbose

# Stop on first failure
npm run test:tlds -- --bail

# Custom reporter
npm run test:tlds -- --reporter verbose

# Control threading
npm run test:tlds -- --threads 4
npm run test:tlds -- --threads false  # disable threading

# Show help
npm run test:tlds -- --help
```

## Test Categories

### 1. Schema Tests (`schema.spec.ts`)

Tests the unified TLD schema including:

- Type guards for all schema types
- Validation functions for data integrity
- Constant values and enums
- Edge cases for optional and required fields

### 2. Normalization Tests (`normalization.spec.ts`)

Tests data normalization from various sources:

- **IANA TLD normalization**: Converting official TLD lists
- **IANA RDAP normalization**: Processing RDAP bootstrap data
- **Community WHOIS normalization**: Processing community sources
- **Edge cases**: Empty data, malformed inputs, internationalized domains

### 3. Merging Tests (`merging.spec.ts`)

Tests the logic for combining normalized data:

- **Service deduplication**: Removing duplicate services
- **Priority ordering**: Correct ordering by source reliability
- **RDAP metadata merging**: Combining RDAP-specific data
- **Validation**: Ensuring merged data meets schema requirements

### 4. Integration Tests (`integration.spec.ts`)

End-to-end testing of the complete pipeline:

- **Full pipeline execution**: From source data to generated files
- **Performance validation**: Ensuring reasonable processing times
- **Error handling**: Testing with malformed or missing data
- **File generation**: Validating TypeScript output files

### 5. Snapshot Tests (`snapshots/known-tlds.spec.ts`)

Regression testing for known TLD configurations:

- **Common TLDs**: Testing `.com`, `.net`, `.org`, `.io`, `.dev`, `.uk`
- **Service prioritization**: Ensuring consistent ordering
- **Protocol distribution**: Validating WHOIS/RDAP service mix
- **Configuration consistency**: Detecting unexpected changes

## Test Data

Tests use carefully crafted mock data that:

- Represents realistic TLD configurations
- Covers edge cases and error conditions
- Maintains consistency across test runs
- Isolates tests from external network dependencies

### Mock Data Sources

- **IANA TLD data**: Official format with common TLDs
- **IANA RDAP data**: Bootstrap service registry format
- **Community WHOIS data**: Multiple source format with conflicts

## Snapshot Testing

Snapshot tests capture the expected output for known configurations. They help detect:

- Unintended changes in service prioritization
- Modifications to default service selection
- Changes in generated data structure
- Regression in merge logic

### Updating Snapshots

When expected changes occur, update snapshots:

```bash
# Update all snapshots
npm run test:tlds:update

# Update specific snapshots
npm run test:tlds -- --update --filter "com"
```

## Coverage

The test suite aims for comprehensive coverage:

- **Unit tests**: All public functions and edge cases
- **Integration tests**: Complete pipeline workflows  
- **Error paths**: Exception handling and validation failures
- **Performance tests**: Basic timing and memory usage

Generate coverage reports:

```bash
npm run test:tlds:coverage
```

## Debugging Tests

### Common Issues

1. **Snapshot mismatches**: Usually indicate changes in business logic
2. **Network timeouts**: Verify mock data is properly isolated
3. **Type errors**: Check schema definitions match test expectations

### Debug Options

```bash
# Verbose output
npm run test:tlds -- --verbose

# Focus on specific test
npm run test:tlds -- --filter "specific test name"

# Run single test file
npm run test:tlds -- --filter "schema"
```

## Writing New Tests

### Guidelines

1. **Isolation**: Tests should not depend on external services
2. **Determinism**: Results should be consistent across runs
3. **Coverage**: Test both happy paths and error conditions
4. **Performance**: Include timing assertions for critical paths
5. **Maintainability**: Use clear test names and descriptive assertions

### Test Structure

```typescript
import { describe, it, expect } from 'vitest'

describe('Feature Name', () => {
  describe('Specific Function', () => {
    it('should handle expected input correctly', () => {
      // Test implementation
    })

    it('should throw error for invalid input', () => {
      // Error testing
    })
  })
})
```

### Mock Data

Use the existing mock data patterns and extend as needed:

```typescript
const mockTldData = {
  tlds: ['com', 'net'],
  fetchedAt: '2023-01-01T00:00:00Z'
}
```

## Continuous Integration

Tests integrate with CI/CD pipelines:

- **Pre-commit**: Lint and basic validation
- **Pull requests**: Full test suite with coverage
- **Releases**: Complete validation before publishing

The test suite is designed to be fast, reliable, and comprehensive to support confident development and deployment of TLD data generation features.