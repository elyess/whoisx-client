import { defineConfig } from "tsup";

export default defineConfig({
  // Main entry stays bundled as ESM only output
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  dts: true,
  sourcemap: true,
  splitting: false,
  clean: true,
  treeshake: true,
  outDir: "dist",
  tsconfig: "tsconfig.build.json",
  bundle: true,
  minify: false,
  keepNames: true,
});
