// prettier.config.cjs
// Prettier configuration matching .editorconfig:3 (2-space indentation)

module.exports = {
  // Core formatting - match .editorconfig
  semi: true,
  trailingComma: 'es5',
  singleQuote: true,
  printWidth: 80,
  tabWidth: 2,               // Match .editorconfig indent_size
  useTabs: false,            // Match .editorconfig indent_style = space
  endOfLine: 'lf',           // Match .editorconfig end_of_line = lf
  
  // TypeScript specific
  arrowParens: 'avoid',
  bracketSpacing: true,
  bracketSameLine: false,
  
  // String formatting
  quoteProps: 'as-needed',
  
  // JSX settings (if needed in future)
  jsxSingleQuote: true,
  
  // Prose formatting
  proseWrap: 'preserve',
  
  // File-specific overrides
  overrides: [
    {
      files: '*.md',
      options: {
        printWidth: 100,
        proseWrap: 'always',
        // Match .editorconfig: don't trim trailing whitespace in markdown
        trailingComma: 'none',
      },
    },
    {
      files: '*.json',
      options: {
        printWidth: 120,
        tabWidth: 2,
      },
    },
    {
      files: '*.yml',
      options: {
        tabWidth: 2,
        singleQuote: false,
      },
    },
    {
      files: '*.yaml',
      options: {
        tabWidth: 2,
        singleQuote: false,
      },
    },
  ],
};