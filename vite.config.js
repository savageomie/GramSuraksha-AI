import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/auth': 'http://localhost:8000',
      '/voice': 'http://localhost:8000',
      '/kyc': 'http://localhost:8000',
      '/policy': 'http://localhost:8000',
      '/chat': 'http://localhost:8000',
      '/survey': 'http://localhost:8000',
      '/system': 'http://localhost:8000',
      '/ai': 'http://localhost:8000',
      '/claims': 'http://localhost:8000',
      '/profile': 'http://localhost:8000',
      '/status': 'http://localhost:8000',
      '/recommendations': 'http://localhost:8000',
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'GramSuraksha AI',
        short_name: 'GramSuraksha',
        description: 'Rural insurance assistant for India',
        theme_color: '#2563eb',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
