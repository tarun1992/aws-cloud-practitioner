import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages serves the app from /<repo>/; set BASE_PATH in CI, default to / locally.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'AWS Cloud Practitioner - Visual Learning Academy',
        short_name: 'AWS Academy',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        theme_color: '#111e33',
        background_color: '#111e33',
        icons: [{ src: 'academy.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,webmanifest}'] },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
});
