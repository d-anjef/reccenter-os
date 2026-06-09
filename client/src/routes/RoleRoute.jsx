import { Navigate, Outlet } from 'react-router-dom'
import { useAuth }          from '../context/AuthContext'

const ROLE_DASHBOARDS = {
  superadmin: '/admin/overview',
  owner     : '/owner/dashboard',
  staff     : '/staff/dashboard',
  member    : '/member/dashboard',
}

const getLoginUrl = () => {
  const tenantSlug = sessionStorage.getItem('tenantSlug')
                  ?? localStorage.getItem('tenantSlug')

  return tenantSlug
    ? `/auth/login?tenant=${tenantSlug}`
    : '/auth/login'
}

const RoleRoute = ({ allowedRoles }) => {
  const { user, isLoading } = useAuth()

  if (isLoading) return null

  // Not logged in
  if (!user) {
    return <Navigate to={getLoginUrl()} replace />
  }

  // Wrong role → their correct dashboard
  if (!allowedRoles.includes(user.role)) {
    const target = ROLE_DASHBOARDS[user.role] ?? getLoginUrl()
    return <Navigate to={target} replace />
  }

  return <Outlet />
}

export default RoleRoute