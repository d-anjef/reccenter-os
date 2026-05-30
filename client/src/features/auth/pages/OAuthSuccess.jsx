import { useEffect }       from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth }         from '../../../context/AuthContext'
import axiosInstance        from '../../../services/axiosInstance'

/**
 * Landing page after OAuth redirect.
 * Backend redirects to /auth/oauth-success?token=xxx
 * We store the token and fetch user profile.
 */
const OAuthSuccess = () => {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()
  const { login }      = useAuth()

  useEffect(() => {
    const token = searchParams.get('token')

    if (!token) {
      navigate('/auth/login')
      return
    }

    const fetchUserAndLogin = async () => {
      try {
        localStorage.setItem('accessToken', token)

        const response = await axiosInstance.get('/users/me')
        const user     = response.data.data

        login(user, token)

        const redirectMap = {
          superadmin: '/admin/dashboard',
          owner     : '/owner/dashboard',
          staff     : '/staff/dashboard',
          member    : '/member/dashboard',
        }

        navigate(redirectMap[user.role] ?? '/member/dashboard')
      } catch {
        localStorage.removeItem('accessToken')
        navigate('/auth/login')
      }
    }

    fetchUserAndLogin()
  }, [])

  return (
    <div style={{
      minHeight      : '100vh',
      display        : 'flex',
      alignItems     : 'center',
      justifyContent : 'center',
      background     : 'var(--color-bg)',
      flexDirection  : 'column',
      gap            : '16px',
    }}>
      <div className="spinner spinner-primary" style={{ width: 40, height: 40 }} />
      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>
        Completing sign in...
      </p>
    </div>
  )
}

export default OAuthSuccess