import { useState }          from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm }           from 'react-hook-form'
import { yupResolver }       from '@hookform/resolvers/yup'
import * as yup              from 'yup'
import toast                 from 'react-hot-toast'
import { useAuth }           from '../../../context/AuthContext'
import { loginApi }          from '../services/auth.api'
import {
  MailIcon, LockIcon, EyeIcon, EyeOffIcon,
  AlertCircleIcon, GoogleIcon, FacebookIcon,
  ShieldIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const schema = yup.object({
  email   : yup.string().email('Enter a valid email address').required('Email is required'),
  password: yup.string().required('Password is required'),
})

const API_BASE          = import.meta.env.VITE_API_URL ?? '/api'
const GOOGLE_AUTH_URL   = API_BASE + '/auth/oauth/google'
const FACEBOOK_AUTH_URL = API_BASE + '/auth/oauth/facebook'

const Login = () => {
  const navigate                        = useNavigate()
  const { login }                       = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [serverError, setServerError]   = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setIsLoading(true)
    setServerError('')

    try {
      const response = await loginApi(data)
      const { accessToken, user, requires2FA, tempToken } = response.data.data

      if (requires2FA) {
        navigate('/auth/verify-2fa', { state: { tempToken } })
        return
      }

      login(user, accessToken)
      toast.success('Welcome back, ' + user.name + '!')

      const redirectMap = {
        superadmin: '/admin/dashboard',
        owner     : '/owner/dashboard',
        staff     : '/staff/dashboard',
        member    : '/member/dashboard',
      }
      navigate(redirectMap[user.role] ?? '/member/dashboard')
    } catch (error) {
      const message = error.response?.data?.message ?? 'Login failed. Please try again.'

      if (error.response?.data?.errors?.[0]?.code === 'FIRST_LOGIN') {
        navigate('/auth/change-password')
        return
      }

      setServerError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">

      {/* ── Left Hero Panel ──────────────────────────────────────────────────── */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-hero-badge">
            <ShieldIcon /> Trusted by 500+ centers
          </div>
          <h1>Manage your<br />recreational center<br />effortlessly</h1>
          <p>
            One platform to manage bookings, memberships, attendance, payments,
            and staff — all in one place.
          </p>
          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">⚽</div>
              <span className="auth-hero-feature-text">Futsal, Gym, Swimming, Cardio & Zumba</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">💳</div>
              <span className="auth-hero-feature-text">Esewa & Khalti payments built-in</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">📊</div>
              <span className="auth-hero-feature-text">Real-time analytics & reports</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">📱</div>
              <span className="auth-hero-feature-text">QR check-in & attendance tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ─────────────────────────────────────────────────── */}
      <div className="auth-form-panel">
        <div className="auth-card">

          <div className="auth-brand">
            <div className="auth-brand-icon">🏋️</div>
            <div className="auth-brand-name">RecCenter</div>
          </div>

          <h1 className="auth-heading">Welcome back</h1>
          <p className="auth-subheading">Sign in to your account to continue</p>

          {/* OAuth buttons */}
          <div className="auth-oauth-row">
            <a href={GOOGLE_AUTH_URL} className="auth-oauth-btn">
              <span className="auth-oauth-icon"><GoogleIcon /></span>
              Google
            </a>
            <a href={FACEBOOK_AUTH_URL} className="auth-oauth-btn">
              <span className="auth-oauth-icon"><FacebookIcon /></span>
              Facebook
            </a>
          </div>

          <div className="auth-divider">
            <div className="auth-divider-line" />
            <span className="auth-divider-text">or continue with email</span>
            <div className="auth-divider-line" />
          </div>

          {serverError && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '20px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

            {/* Email */}
            <div className="auth-field">
              <label className="auth-label">Email</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><MailIcon /></span>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className={'auth-input' + (errors.email ? ' has-error' : '')}
                  autoComplete="email"
                  autoFocus
                />
              </div>
              {errors.email && (
                <span className="auth-field-error">
                  <AlertCircleIcon />{errors.email.message}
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

            {/* Forgot */}
            <div className="auth-forgot-row">
              <Link to="/auth/forgot-password" className="auth-forgot-link">
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={isLoading}
            >
              {isLoading && <span className="auth-spinner" />}
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>

          </form>

          <div className="auth-footer">
            Don&apos;t have an account?{' '}
            <Link to="/auth/register" className="auth-footer-link">
              Create one
            </Link>
          </div>

          <div className="auth-extra-link">
            Are you a business?{' '}
            <Link to="/auth/register?type=company" className="auth-footer-link">
              Register your center
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Login