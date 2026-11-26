import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Served from the domain root on Cloudflare Pages; set BASE_PATH only when hosting under a subpath.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Cloud Visual Academy',
        short_name: 'Cloud Academy',
        description: 'Free, visual and interactive AWS certification prep.',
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
