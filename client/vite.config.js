import { defineConfig, loadEnv } from 'vite'
import react                     from '@vitejs/plugin-react'
import { VitePWA }               from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),

      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.svg',
          'icons.svg',
          'icons/*.png',
          'offline.html',
        ],

        // ── Web App Manifest ──────────────────────────────────
        manifest: {
          name            : 'RecCenterOS',
          short_name      : 'RecCenter',
          description     : 'All-in-one recreation center management platform',
          theme_color     : '#0a0a0a',
          background_color: '#ffffff',
          display         : 'standalone',
          orientation     : 'portrait',
          scope           : '/',
          start_url       : '/',
          icons: [
            {
              src    : '/icons/icon-72.png',
              sizes  : '72x72',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-96.png',
              sizes  : '96x96',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-128.png',
              sizes  : '128x128',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-144.png',
              sizes  : '144x144',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-152.png',
              sizes  : '152x152',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-192.png',
              sizes  : '192x192',
              type   : 'image/png',
              purpose: 'any maskable',
            },
            {
              src    : '/icons/icon-384.png',
              sizes  : '384x384',
              type   : 'image/png',
              purpose: 'any',
            },
            {
              src    : '/icons/icon-512.png',
              sizes  : '512x512',
              type   : 'image/png',
              purpose: 'any maskable',
            },
          ],
          shortcuts: [
            {
              name      : 'My Bookings',
              short_name: 'Bookings',
              url       : '/member/bookings',
              icons     : [{ src: '/icons/icon-96.png', sizes: '96x96' }],
            },
            {
              name      : 'Book Now',
              short_name: 'Book',
              url       : '/member/book',
              icons     : [{ src: '/icons/icon-96.png', sizes: '96x96' }],
            },
            {
              name      : 'Check In',
              short_name: 'Check In',
              url       : '/staff/checkins',
              icons     : [{ src: '/icons/icon-96.png', sizes: '96x96' }],
            },
          ],
          
        },

        // ── Workbox (Service Worker) ──────────────────────────
        workbox: {
          // Cache these file types on install
          globPatterns: [
            '**/*.{js,css,html,ico,png,svg,woff,woff2}',
          ],

          // ── Runtime caching strategies ──
          runtimeCaching: [

            // API calls — Network first, fallback to cache
            {
              urlPattern : /^https?:\/\/.*\/api\/.*/i,
              handler    : 'NetworkFirst',
              options    : {
                cacheName          : 'api-cache',
                networkTimeoutSeconds: 10,
                expiration         : {
                  maxEntries      : 100,
                  maxAgeSeconds   : 60 * 60 * 24, // 24 hours
                },
                cacheableResponse  : { statuses: [0, 200] },
              },
            },

            // Cloudinary images — Cache first
            {
              urlPattern: /^https:\/\/res\.cloudinary\.com\/.*/i,
              handler   : 'CacheFirst',
              options   : {
                cacheName : 'cloudinary-images',
                expiration: {
                  maxEntries   : 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // Google Fonts — Cache first
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler   : 'CacheFirst',
              options   : {
                cacheName : 'google-fonts-stylesheets',
                expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler   : 'CacheFirst',
              options   : {
                cacheName : 'google-fonts-webfonts',
                expiration: {
                  maxEntries   : 30,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },

            // Static assets — Stale while revalidate
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
              handler   : 'StaleWhileRevalidate',
              options   : {
                cacheName : 'static-images',
                expiration: {
                  maxEntries   : 100,
                  maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
                },
              },
            },
          ],

          // Offline fallback
          navigateFallback         : '/offline.html',
          navigateFallbackDenylist : [/^\/api/],

          // Skip waiting — update SW immediately
          skipWaiting   : true,
          clientsClaim  : true,
        },

        // Dev options
        devOptions: {
          enabled: true,
          type   : 'module',
        },
      }),
    ],
build: {
  outDir              : 'dist',
  sourcemap           : false,
  chunkSizeWarningLimit: 1000, // ← add this
  rollupOptions: {
    output: {
      manualChunks: (id) => {
        if (id.includes('node_modules')) {
          if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
            return 'vendor'
          }
          if (id.includes('recharts')) return 'charts'
          if (id.includes('react-hot-toast')) return 'ui'
        }
      },
    },
  },
},
    server: {
      port : 3000,
      proxy: {
        '/api': {
          target      : env.VITE_API_URL?.replace('/api', '') ?? 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },

    define: {
      __APP_NAME__: JSON.stringify(env.VITE_APP_NAME ?? 'RecCenter'),
    },
  }
})