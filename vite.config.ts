import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const fontCache = (name: string, pattern: RegExp) => ({
  urlPattern: pattern,
  handler: 'CacheFirst' as const,
  options: {
    cacheName: name,
    expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 365 },
    cacheableResponse: { statuses: [0, 200] },
  },
})

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: '러브 하이포시스',
        short_name: '러브 하이포시스',
        description: 'Olive의 실험 노트로 읽는 러브 하이포시스',
        lang: 'ko',
        start_url: './',
        display: 'standalone',
        background_color: '#005277',
        theme_color: '#005277',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The whole book (text + images) is precached, so it reads offline after the first visit.
        globPatterns: ['**/*.{js,css,html,png,webp,json}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          fontCache('google-fonts-css', /^https:\/\/fonts\.googleapis\.com\/.*/i),
          fontCache('google-fonts-files', /^https:\/\/fonts\.gstatic\.com\/.*/i),
          fontCache('pretendard', /^https:\/\/cdn\.jsdelivr\.net\/gh\/orioncactus\/pretendard.*/i),
        ],
      },
    }),
  ],
})
