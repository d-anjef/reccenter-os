import { BrowserRouter }         from 'react-router-dom'
import { Toaster }               from 'react-hot-toast'
import AppRoutes                 from './routes/AppRoutes'
import { AuthProvider }          from './context/AuthContext'
import { TenantProvider }        from './context/TenantContext'
import { NotificationProvider }  from './context/NotificationContext'
import PWAUpdatePrompt           from './components/PWAUpdatePrompt'
import PWAInstallPrompt          from './components/PWAInstallPrompt'
import './styles/global.css'
import PushNotificationPrompt from './components/shared/PushNotificationPrompt'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TenantProvider>
        <NotificationProvider>

          <AppRoutes />

          {/* ── Toast Notifications ── */}
          <Toaster
            position="top-right"
            gutter={8}
            toastOptions={{
              duration: 3500,
              style: {
                background   : '#0a0a0a',
                color        : '#ffffff',
                border       : '1px solid #262626',
                borderRadius : '10px',
                fontSize     : '13px',
                fontWeight   : '500',
                padding      : '10px 14px',
                boxShadow    : '0 4px 24px rgba(0,0,0,0.15)',
                fontFamily   : 'Inter, -apple-system, sans-serif',
                letterSpacing: '-0.01em',
              },
              success: {
                iconTheme: { primary: '#4ade80', secondary: '#0a0a0a' },
              },
              error: {
                iconTheme: { primary: '#f87171', secondary: '#0a0a0a' },
              },
              loading: {
                iconTheme: { primary: '#ffffff', secondary: '#0a0a0a' },
              },
            }}
          />

          {/* ── PWA ── */}
          <PWAUpdatePrompt />
          <PWAInstallPrompt />
          <PushNotificationPrompt/>
        </NotificationProvider>
      </TenantProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App