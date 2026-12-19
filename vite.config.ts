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
      includeAssets: ['icons/icon.svg'],
      manifest: {
        name: "The Devil's Plan — Solo",
        short_name: "Devil's Plan",
        description: 'A solo strategy and deduction campaign.',
        theme_color: '#101311',
        background_color: '#101311',
        display: 'standalone',
        start_url: base,
        scope: base,
        icons: [{ src: `${base}icons/icon.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
      },
      workbox: { navigateFallback: `${base}index.html` }
    })
  ]
});