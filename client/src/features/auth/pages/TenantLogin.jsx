// client/src/features/auth/pages/TenantLogin.jsx
// Member + Staff + Admin login — tenant subdomains only

import { useState }          from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm }           from 'react-hook-form'
import { yupResolver }       from '@hookform/resolvers/yup'
import * as yup              from 'yup'
import toast                 from 'react-hot-toast'
import { useAuth }           from '../../../context/AuthContext'
import { useTenant }         from '../../../context/TenantContext'
import { tenantLoginApi }    from '../services/auth.api'
import {
  UserIcon, LockIcon, EyeIcon, EyeOffIcon, AlertCircleIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'
import '../tenant.auth.styles.css'

const schema = yup.object({
  identifier: yup.string().required('Email, username or phone is required'),
  password  : yup.string().required('Password is required'),
})

const TenantLogin = () => {
  const navigate                        = useNavigate()
  const { login }                       = useAuth()
  const { tenant }                      = useTenant()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [serverError, setServerError]   = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data) => {
    setIsLoading(true)
    setServerError('')

    try {
      const response = await tenantLoginApi(data)
      const { accessToken, user } = response.data.data

      login(user, accessToken)
      toast.success('Welcome back, ' + user.name + '!')

      const redirectMap = {
        owner : '/owner/dashboard',
        staff : '/staff/dashboard',
        member: '/member/dashboard',
      }
      navigate(redirectMap[user.role] ?? '/member/dashboard')

    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const centerName   = tenant?.name ?? 'Recreation Center'
  const primaryColor = tenant?.branding?.primaryColor ?? '#4f46e5'
  const logo         = tenant?.branding?.logo ?? null

  return (
    <div className="tenant-auth-page">

      {/* ── Center Branding Header ───────────────────────────────────── */}
      <div className="tenant-auth-header" style={{ borderColor: primaryColor }}>
        {logo
          ? <img src={logo} alt={centerName} className="tenant-auth-logo" />
          : (
            <div
              className="tenant-auth-logo-placeholder"
              style={{ background: primaryColor }}
            >
              {centerName.charAt(0)}
            </div>
          )
        }
        <h2 className="tenant-auth-center-name">{centerName}</h2>
        <p className="tenant-auth-powered">Powered by RecCenterOS</p>
        <div className="tenant-auth-badge">
          <div className="tenant-auth-badge-dot" />
          Members portal
        </div>
      </div>

      {/* ── Login Card ──────────────────────────────────────────────── */}
      <div className="tenant-auth-card">

        <h1 className="auth-heading">Welcome back 👋</h1>
        <p className="auth-subheading">Sign in to {centerName}</p>

        {/* First login warning */}
        {serverError?.includes('FIRST_LOGIN') && (
          <div className="auth-alert auth-alert-warning" style={{ marginBottom: '16px' }}>
            Please change your temporary password — choose something strong and unique.
          </div>
        )}

        {serverError && !serverError.includes('FIRST_LOGIN') && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
            <span className="auth-alert-icon"><AlertCircleIcon /></span>
            {serverError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

          {/* Identifier */}
          <div className="auth-field">
            <label className="auth-label">Email, Username or Phone</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><UserIcon /></span>
              <input
                {...register('identifier')}
                type="text"
                placeholder="Enter email, username or phone"
                className={'auth-input' + (errors.identifier ? ' has-error' : '')}
                autoComplete="username"
                autoFocus
              />
            </div>
            {errors.identifier && (
              <span className="auth-field-error">
                <AlertCircleIcon />{errors.identifier.message}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label">Password</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><LockIcon /></span>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className={'auth-input' + (errors.password ? ' has-error' : '')}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
            {errors.password && (
              <span className="auth-field-error">
                <AlertCircleIcon />{errors.password.message}
              </span>
            )}
          </div>

          <div className="auth-forgot-row">
            <Link to="/auth/forgot-password" className="auth-forgot-link">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn-primary auth-btn-tenant"
            style={{ background: primaryColor }}
            disabled={isLoading}
          >
            {isLoading && <span className="auth-spinner" />}
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

        </form>

        <div className="auth-footer">
          New member?{' '}
          <Link
            to="/auth/register"
            className="auth-footer-link"
            style={{ color: primaryColor }}
          >
            Register here
          </Link>
        </div>

      </div>
    </div>
  )
}

export default TenantLogin