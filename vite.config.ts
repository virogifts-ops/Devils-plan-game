import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
const base = process.env.GITHUB_ACTIONS ? '/Devils-plan-game/' : '/';
export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon-64.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: "The Devil's Plan — Solo",
        short_name: "Devil's Plan",
        description: 'A solo strategy and deduction campaign.',
        theme_color: '#050304',
        background_color: '#050304',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: `${base}icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: `${base}icons/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: { globIgnores: ['**/og-image.png'], globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,mp4}'], maximumFileSizeToCacheInBytes: 3 * 1024 * 1024, navigateFallback: `${base}index.html`, clientsClaim: true, skipWaiting: true, cleanupOutdatedCaches: true }
    })
  ]
});