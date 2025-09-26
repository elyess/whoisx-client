import js from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';
import prettierConfig from 'eslint-config-prettier';

export default [
  // Base JavaScript recommendations
  js.configs.recommended,
  
  // Apply to all TypeScript files
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        // Node.js globals
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        URL: 'readonly',
        URLSearchParams: 'readonly',
        fetch: 'readonly',
        AbortSignal: 'readonly',
        AbortController: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        module: 'readonly',
        exports: 'readonly',
        global: 'readonly',
      },
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: process.cwd(),
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
      'import': importPlugin,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
        node: true,
      },
    },
    rules: {
      // TypeScript-specific rules
      ...tseslint.configs.recommended.rules,
      ...tseslint.configs['recommended-type-checked'].rules,
      
      // Disable rules that conflict with TypeScript
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { 
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_'
      }],
      
      // Allow any type in specific cases (like legacy compat)
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      
      // Allow require imports for legacy compatibility
      '@typescript-eslint/no-require-imports': 'warn',
      
      // Allow functions without await (stubs)
      '@typescript-eslint/require-await': 'warn',
      
      // Control regex is sometimes needed
      'no-control-regex': 'warn',
      
      // Import ordering and organization
      'import/order': ['error', {
        groups: [
          'builtin',        // Node.js built-ins (fs, path, etc.)
          'external',       // npm packages
          'internal',       // Internal aliases
          'parent',         // ../
          'sibling',        // ./
          'index'           // ./index
        ],
        pathGroups: [
          // Treat type-only imports separately
          {
            pattern: '**/*.js',
            group: 'internal',
            position: 'after'
          }
        ],
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true
        }
      }],
      
      // Import validation
      'import/no-unresolved': 'error',
      'import/no-cycle': 'error',
      'import/no-self-import': 'error',
      'import/no-duplicates': 'error',
      
      // Node.js and ESM specific - require .js extensions for imports
      'import/extensions': ['error', 'always', {
        ignorePackages: true,
        pattern: {
          ts: 'never',
          js: 'always'
        }
      }],
      
      // Code quality
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',
      
      // Async/await best practices
      'no-return-await': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      
      // Function and variable naming
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'variableLike',
          format: ['camelCase', 'UPPER_CASE'],
          leadingUnderscore: 'allow'
        },
        {
          selector: 'function',
          format: ['camelCase']
        },
        {
          selector: 'typeLike',
          format: ['PascalCase']
        }
      ]
    },
  },
  
  // Specific overrides for different file types
  {
    files: ['**/*.spec.ts', '**/*.test.ts', 'test/**/*.ts'],
    rules: {
      // Allow any in tests for mocking
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      
      // Allow non-null assertion in tests
      '@typescript-eslint/no-non-null-assertion': 'off',
    }
  },
  
  // Script files may have looser rules
  {
    files: ['scripts/**/*.ts'],
    rules: {
      // Scripts often use console
      'no-console': 'off',
      
      // Scripts may have dynamic imports
      '@typescript-eslint/no-var-requires': 'off',
      
      // Allow any for CLI argument parsing
      '@typescript-eslint/no-explicit-any': 'warn',
    }
  },
  
  // Legacy compatibility files
  {
    files: ['src/legacy/**/*.ts'],
    rules: {
      // Legacy files may need deprecated APIs
      '@typescript-eslint/no-deprecated': 'warn',
      
      // May need explicit any for compatibility
      '@typescript-eslint/no-explicit-any': 'warn',
    }
  },
  
  // Disable rules that conflict with Prettier
  prettierConfig,
  
  // Global ignores (replaces .eslintignore)
  {
    ignores: [
      // Generated and build artifacts
      'dist/**/*',
      'node_modules/**/*',
      '*.tsbuildinfo',
      
      // Generated TypeScript files
      'src/tlds/index.ts',
      
      // Cache directories
      'scripts/.cache/**/*',
      '.husky/_/**/*',
      
      // Large data files that would slow down linting
      'src/data/**/*.json',
      'scripts/data/**/*',
      'data/**/*',
      
      // Coverage reports
      'coverage/**/*',
      
      // Temporary files
      '**/*.tmp',
      '**/.DS_Store'
    ]
  }
];