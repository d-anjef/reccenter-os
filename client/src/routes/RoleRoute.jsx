import { Navigate, Outlet } from 'react-router-dom'
import { useAuth }          from '../context/AuthContext'

const RoleRoute = ({ allowedRoles }) => {
  const { user } = useAuth()

  if (!allowedRoles.includes(user?.role)) {
    const redirectMap = {
      superadmin: '/admin/dashboard',
      owner      : '/owner/dashboard',
      staff      : '/staff/dashboard',
      member     : '/member/dashboard',
    }
    return <Navigate to={redirectMap[user?.role] ?? '/auth/login'} replace />
  }

  return <Outlet />
}

export default RoleRoute