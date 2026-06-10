import { StrictMode }  from 'react'
import { createRoot }  from 'react-dom/client'
import App             from './App.jsx'
import { registerSW }  from 'virtual:pwa-register'

// Register service worker
const updateSW = registerSW({
  onNeedRefresh() {
    console.log('[PWA] New content available')
  },
  onOfflineReady() {
    console.log('[PWA] App ready for offline use')
  },
  onRegistered(r) {
    console.log('[PWA] Service worker registered:', r)

    // Auto-update SW every 60 seconds
    setInterval(() => {
      r?.update?.()
    }, 60 * 1000)
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)