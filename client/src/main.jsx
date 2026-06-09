import { StrictMode }  from 'react'
import { createRoot }  from 'react-dom/client'
import App             from './App.jsx'
import { registerSW }  from 'virtual:pwa-register'

// ─── Register Service Worker ──────────────────────────────────
registerSW({
  onNeedRefresh() {
    console.log('[PWA] New content available — update prompt will show')
  },
  onOfflineReady() {
    console.log('[PWA] App ready for offline use')
  },
  onRegistered(r) {
    console.log('[PWA] Service worker registered:', r)
  },
  onRegisterError(error) {
    console.error('[PWA] Service worker registration failed:', error)
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)