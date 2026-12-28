import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Public files the running app uses. Browsers fetch the icons themselves. */
const STORED_PUBLIC_FILES = ['favicon.svg', 'manifest.webmanifest'];

/** Builds sw.js from src/service-worker.js and the list of files in this build. */
const serviceWorker = (): Plugin => {
  let base = '/';
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const files: Record<string, string | Uint8Array> = {};
        for (const [name, file] of Object.entries(bundle)) {
          // The host redirects /index.html to /, and a stored redirect would not open.
          files[name === 'index.html' ? base : base + name] = file.type === 'chunk' ? file.code : file.source;
        }
        for (const name of STORED_PUBLIC_FILES) {
          files[base + name] = readFileSync(path.resolve(__dirname, 'public', name));
        }

        const source = readFileSync(path.resolve(__dirname, 'src/service-worker.js'), 'utf8');
        const hash = createHash('sha256').update(source);
        for (const [name, content] of Object.entries(files)) hash.update(name).update(content);
        const cache = `undercover-${hash.digest('hex').slice(0, 12)}`;

        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: `const CACHE = ${JSON.stringify(cache)};\nconst FILES = ${JSON.stringify(Object.keys(files))};\n${source}`,
        });
      },
    },
  };
};

export default defineConfig({
  plugins: [react(), serviceWorker()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // The CSP in public/_headers only allows same-origin files, so a small font
    // inlined as a data: URL would be blocked.
    assetsInlineLimit: 0,
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
