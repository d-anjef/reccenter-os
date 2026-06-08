// client/src/features/superadmin/pages/ImpersonatePage.jsx

import { useEffect }            from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth }              from '../../../context/AuthContext'
import axiosInstance            from '../../../services/axiosInstance'

export default function ImpersonatePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const token = params.get('token')
    const name  = params.get('name')

    if (!token) {
      navigate('/auth/login', { replace: true })
      return
    }

    async function doImpersonate() {
      try {
        // Decode JWT payload (no verification needed — server already verified)
        const payload = JSON.parse(atob(token.split('.')[1]))

        const userData = {
          _id:            payload.userId || payload._id,
          role:           payload.role,
          centerId:       payload.centerId,
          name:           name || 'Owner',
          impersonatedBy: payload.impersonatedBy,
        }

        // Use AuthContext login — sets token + user + axios header
        login(userData, token)

        // Then fetch full user profile
        try {
          const res      = await axiosInstance.get('/users/me')
          const fullUser = res.data.data
          login(fullUser, token)
        } catch {
          // Profile fetch failed — proceed with decoded payload
        }

        navigate('/owner/dashboard', { replace: true })
      } catch {
        navigate('/auth/login', { replace: true })
      }
    }

    doImpersonate()
  }, [])

  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      height:         '100vh',
      color:          '#666',
      fontSize:       '16px',
    }}>
      Entering owner session...
    </div>
  )
}