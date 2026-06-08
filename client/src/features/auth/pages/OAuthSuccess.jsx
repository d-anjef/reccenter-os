// client/src/features/auth/pages/OAuthSuccess.jsx

import { useEffect }       from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth }         from '../../../context/AuthContext'
import axiosInstance        from '../../../services/axiosInstance'
import '../auth.styles.css'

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
          superadmin: '/admin/overview',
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
    <div className="oauth-success-page">
      <div className="oauth-success-card">
        <div className="oauth-success-brand">
          <div className="oauth-success-mark">R</div>
          <span>RecCenterOS</span>
        </div>

        <div className="oauth-success-spinner-wrap">
          <div className="oauth-success-spinner" />
          <div className="oauth-success-pulse" />
        </div>

        <h2 className="oauth-success-title">Signing you in...</h2>
        <p className="oauth-success-sub">
          We&apos;re verifying your account and preparing your dashboard.
        </p>

        <div className="oauth-success-steps">
          <div className="oauth-step oauth-step-done">
            <span className="oauth-step-dot">✓</span>
            <span>Authenticated with Google</span>
          </div>
          <div className="oauth-step oauth-step-active">
            <span className="oauth-step-dot">
              <span className="oauth-step-loader" />
            </span>
            <span>Loading your profile</span>
          </div>
          <div className="oauth-step">
            <span className="oauth-step-dot">○</span>
            <span>Redirecting to dashboard</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OAuthSuccess