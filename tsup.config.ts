import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  target: "node18",
  dts: true,
  sourcemap: true,
  splitting: false,
  clean: true,
  treeshake: true,
  outDir: "dist",
});