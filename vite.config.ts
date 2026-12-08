import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // scripts/startup-budget.mjs reads dist/.vite/manifest.json.
  build: {manifest: true},
  plugins: [
    react(),
    tailwindcss(),
    // Installable app that keeps working without a connection once opened.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/icon.svg'],
      manifest: {
        name: 'IkasiGune',
        short_name: 'IkasiGune',
        description: 'Matemáticas, música y euskera jugando, de 8 a 14 años.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F8FAFC',
        theme_color: '#3730A3',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App code, styles, fonts and the small image variants are stored on install.
        globPatterns: ['**/*.{js,css,html,woff2,svg,png}', 'assets/*-640-*.webp'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/privacidad\.html$/, /^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            // Full-size illustrations: kept after the first view.
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'ikasigune-images',
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 90 },
            },
          },
          {
            // MusikaLab instrument samples (own mirror and original hosts): kept after first use.
            urlPattern: ({ url }) =>
              url.pathname.startsWith('/storage/v1/object/public/ikasigune-sounds/') ||
              ['smpldsnds.github.io', 'gleitz.github.io', 'goldst.dev'].includes(url.hostname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'ikasigune-sounds',
              expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 180 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
});
