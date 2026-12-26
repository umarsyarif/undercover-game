import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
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
