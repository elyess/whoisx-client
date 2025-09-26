import { defineConfig } from "tsup";

export default defineConfig({
  // Entry point as specified - src/index.ts:23 contains lookupIp function
  entry: ["src/index.ts"],
  
  // Dual format outputs: ESM (.mjs) and CJS (.cjs)
  format: ["esm", "cjs"],
  
  // Target Node.js 18+ as per package.json engines
  target: "node18",
  
  // Generate TypeScript declaration files (.d.ts/.d.cts)
  dts: true,
  
  // Generate sourcemaps for debugging
  sourcemap: true,
  
  // Disable code splitting to keep single file output
  splitting: false,
  
  // Clean dist/ before each build
  clean: true,
  
  // Enable tree-shaking for ESM output
  treeshake: true,
  
  // Output directory
  outDir: "dist",
  
  // Use build-specific tsconfig that includes utility modules
  tsconfig: "tsconfig.build.json",
  
  // Ensure correct file extensions to match package.json exports
  outExtension({ format }) {
    return {
      js: format === "esm" ? ".mjs" : ".cjs"
    };
  },
  
  // Bundle configuration for optimal output
  bundle: true,
  minify: false, // Keep readable for better debugging
  keepNames: true, // Preserve function names for stack traces
});
