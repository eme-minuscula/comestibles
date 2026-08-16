/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

// Deployed to GitHub Pages at https://eme-minuscula.github.io/comestibles/
// so production assets must be served from the /comestibles/ sub-path.
const BASE = process.env.NODE_ENV === 'production' ? '/comestibles/' : '/';

export default defineConfig({
  base: BASE,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Split large, rarely-changing vendors into their own long-cached chunks so
    // the app-code chunk stays small and updates independently (good for a PWA).
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: [
            'firebase/app',
            'firebase/app-check',
            'firebase/auth',
            'firebase/firestore',
          ],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Comestibles',
        short_name: 'Comestibles',
        description: 'Gestió de comandes entre sala i cuina',
        lang: 'ca',
        theme_color: '#606C38',
        background_color: '#FEFAE0',
        display: 'standalone',
        orientation: 'portrait',
        start_url: BASE,
        scope: BASE,
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    // Unit/component tests always use the deterministic in-memory backends.
    env: { VITE_USE_MOCK: 'true' },
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['**/*.test.{ts,tsx}', 'src/main.tsx', '**/*.d.ts'],
    },
  },
});
