import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
  // scripts/startup-budget.mjs reads dist/.vite/manifest.json.
  build: {manifest: true},
  plugins: [react(), tailwindcss()],
  define: {
    // Short commit id on Vercel, so error reports say which deploy they come from.
    'import.meta.env.VITE_APP_VERSION': JSON.stringify((process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7)),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
});
