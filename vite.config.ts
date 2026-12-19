import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [],
      manifest: {
        name: "The Devil's Plan — Solo",
        short_name: "Devil's Plan",
        description: 'A solo strategy and deduction campaign.',
        theme_color: '#101311',
        background_color: '#101311',
        display: 'standalone',
        start_url: '/',
        icons: []
      },
      workbox: { navigateFallback: '/index.html' }
    })
  ]
});