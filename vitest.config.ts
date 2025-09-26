import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [
    tsconfigPaths(),
  ],
  test: {
    environment: 'node',
    include: ['test/**/*.spec.ts', 'tests/**/*.spec.ts'],
    exclude: ['dist/**', 'node_modules/**'],
    setupFiles: ['test/setup.ts'],
    globals: false,
    testTimeout: 15_000,
    hookTimeout: 15_000,
    coverage: {
      provider: 'v8',
      enabled: true,
      all: true,
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: './coverage',
      include: [
        'src/api/**',
        'src/transports/**',
        'src/util/**',
        'src/whois/**',
        'src/core/**'
      ],
      exclude: [
        'test/**',
        'tests/**',
        'scripts/**',
        '**/*.d.ts',
        '**/__mocks__/**',
        'src/legacy/**',
        'src/data/**',
      ],
      thresholds: {
        lines: 85,
        branches: 80,
        functions: 85,
        statements: 85
      }
    },
  },
  resolve: {
    conditions: ['import', 'module', 'default', 'node'],
  },
  esbuild: {
    target: 'node18',
  },
})