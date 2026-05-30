import { BrowserRouter }         from 'react-router-dom'
import { Toaster }               from 'react-hot-toast'
import AppRoutes                 from './routes/AppRoutes'
import { AuthProvider }          from './context/AuthContext'
import { TenantProvider }        from './context/TenantContext'
import { NotificationProvider }  from './context/NotificationContext'
import './styles/global.css'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TenantProvider>
        <NotificationProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color     : '#f1f5f9',
                border    : '1px solid #334155',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#1e293b' } },
              error  : { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
            }}
          />
        </NotificationProvider>
      </TenantProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App