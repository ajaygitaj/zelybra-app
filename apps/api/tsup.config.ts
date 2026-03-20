import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs'],
  outDir: 'dist',
  clean: true,
  // Bundle ALL deps (including hono, drizzle, etc.) into a single file
  // so the Docker runner stage needs no node_modules
  noExternal: [/.*/],
  // Fix __dirname usage in bundled code
  define: {
    __filename: '"index.js"',
    __dirname: '"."',
  },
});
