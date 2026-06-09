// client/src/routes/TenantGate.jsx

import { useLocation } from 'react-router-dom'
import { useTenant }   from '../context/TenantContext'
import { useAuth }     from '../context/AuthContext'
import './TenantGate.css'

const AUTHENTICATED_PATHS = ['/staff', '/owner', '/member']

const TenantGate = ({ children }) => {
  const { tenant, isLoading, error } = useTenant()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const location = useLocation()

  const isAuthPath = AUTHENTICATED_PATHS.some(
    (p) => location.pathname.startsWith(p)
  )

  if (isAuthPath && isAuthenticated) {
    console.log('[TenantGate] Authenticated path, bypassing tenant gate')
    return children
  }

  // ✅ FIX 2: While auth or tenant is loading, show spinner (don't reject)
  if (isLoading || authLoading) {
    return (
      <div className="tenant-gate-loading">
        <div className="spinner" />
        <p>Loading center...</p>
      </div>
    )
  }

  if (isAuthenticated) {
    console.log('[TenantGate] User authenticated, bypassing public center lookup')
    return children
  }
  if (error || !tenant) {
    return (
      <div className="tenant-gate-error">
        <div className="tenant-gate-error-icon">🏢</div>
        <h2>Center Not Found</h2>
        <p>
          {error ?? 'This center does not exist or has been deactivated.'}
        </p>
        <a href="https://reccenteros.xyz" className="tenant-gate-link">
          ← Back to RecCenterOS
        </a>
      </div>
    )
  }

  return children
}

export default TenantGate