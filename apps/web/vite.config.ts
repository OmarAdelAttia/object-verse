import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { licensesPlugin } from './licenses.ts';
import { responseHeadersPlugin } from './responseHeaders.ts';

const fromHere = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react(), responseHeadersPlugin(fromHere('./index.html')), licensesPlugin()],
  resolve: {
    alias: { '@': fromHere('./src'), '@content': fromHere('../../content') },
  },
  server: { port: 5173, fs: { allow: [fromHere('../..')] } },
  preview: { port: 4173 },
  build: { target: 'baseline-widely-available' },
});
