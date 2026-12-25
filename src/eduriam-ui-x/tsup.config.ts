import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  sourcemap: true,
  clean: true,
  loader: { ".svg": "dataurl" },
  outExtension: () => ({
    js: ".mjs",
  }),
});
