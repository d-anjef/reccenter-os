import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Inside PrivateRoute.jsx & RoleRoute.jsx change getLoginUrl to look like this:
const getLoginUrl = () => {
  const tenantSlug = sessionStorage.getItem('tenantSlug')
                  ?? localStorage.getItem('tenantSlug')

  // If you are on a tenant dashboard path, ensure redirection targets /tenant-auth/login
  const isTenantPath = window.location.pathname.startsWith('/staff') || window.location.pathname.startsWith('/member')

  if (isTenantPath || tenantSlug) {
    return tenantSlug ? `/tenant-auth/login?tenant=${tenantSlug}` : '/tenant-auth/login'
  }
  return '/auth/login'
}

const PrivateRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div
        style={{
          display       : 'flex',
          alignItems    : 'center',
          justifyContent: 'center',
          height        : '100vh',
          background    : '#fafafa',
        }}
      >
        <div
          style={{
            width        : 28,
            height       : 28,
            border       : '3px solid #e8e8e8',
            borderTopColor: '#0a0a0a',
            borderRadius : '50%',
            animation    : 'spin 0.7s linear infinite',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  // After loading: not authenticated → tenant-aware redirect
  if (!isAuthenticated) {
    const loginUrl = getLoginUrl()
    const returnTo = location.pathname + location.search
    const separator = loginUrl.includes('?') ? '&' : '?'
    const finalUrl = `${loginUrl}${separator}returnTo=${encodeURIComponent(returnTo)}`
    return <Navigate to={finalUrl} replace />
  }

  return <Outlet />
}

export default PrivateRoute