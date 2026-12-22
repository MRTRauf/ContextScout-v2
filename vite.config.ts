import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Apply the exact Vercel release security headers during local static preview as well.
const config = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const headers = Object.fromEntries(
  config.headers[0].headers.map((h: { key: string; value: string }) => [h.key, h.value])
);

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
  preview: { host: '127.0.0.1', port: 4174, strictPort: true, cors: false, headers },
});
