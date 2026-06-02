// client/src/features/auth/pages/ResetPassword.jsx

import { useState }                           from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useForm }                            from 'react-hook-form'
import { yupResolver }                        from '@hookform/resolvers/yup'
import * as yup                               from 'yup'
import toast                                  from 'react-hot-toast'
import { resetPasswordApi }                   from '../services/auth.api'
import {
  LockIcon, EyeIcon, EyeOffIcon,
  AlertCircleIcon, CheckCircleIcon, ArrowLeftIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const schema = yup.object({
  newPassword: yup
    .string()
    .min(8, 'Minimum 8 characters')
    .matches(/[A-Z]/, 'Must contain an uppercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your password'),
})

// ── Password Strength Meter ───────────────────────────────────────────────────
const PasswordStrength = ({ password }) => {
  if (!password) return null

  let score = 0
  if (password.length >= 8)              score++
  if (password.length >= 12)             score++
  if (/[A-Z]/.test(password))            score++
  if (/[0-9]/.test(password))            score++
  if (/[^A-Za-z0-9]/.test(password))    score++

  const levels = [
    { label: 'Weak',   color: 'var(--auth-danger)'  },
    { label: 'Fair',   color: '#f59e0b'              },
    { label: 'Good',   color: '#3b82f6'              },
    { label: 'Strong', color: 'var(--auth-success)'  },
  ]
  const level = score <= 1 ? 0 : score <= 2 ? 1 : score <= 3 ? 2 : 3
  const { label, color } = levels[level]

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '5px' }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              flex        : 1,
              height      : '3px',
              borderRadius: '2px',
              background  : i <= level ? color : '#e5e7eb',
              transition  : 'background 0.25s ease',
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: '11.5px', fontWeight: 700, color }}>
        {label}
      </span>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
const ResetPassword = () => {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()

  const email = searchParams.get('email') ?? ''
  const otp   = searchParams.get('otp')   ?? ''

  const [showPassword, setShowPassword]     = useState(false)
  const [isLoading, setIsLoading]           = useState(false)
  const [serverError, setServerError]       = useState('')
  const [isSuccess, setIsSuccess]           = useState(false)
  const [passwordValue, setPasswordValue]   = useState('')

  const isValidLink = !!(email && otp)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const onSubmit = async (data) => {
    if (!isValidLink) {
      setServerError('Invalid reset link. Please request a new one.')
      return
    }

    setIsLoading(true)
    setServerError('')

    try {
      await resetPasswordApi({ email, otp, newPassword: data.newPassword })
      setIsSuccess(true)
      toast.success('Password reset successfully!')
      setTimeout(() => navigate('/auth/login'), 3000)
    } catch (error) {
      setServerError(
        error.response?.data?.message ?? 'Reset failed. The link may have expired.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  // ── Success State ─────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <div className="auth-page">
        <div className="auth-hero">
          <div className="auth-hero-orb-mid" />
          <div className="auth-hero-brand">
            <div className="auth-hero-brand-icon">🏋️</div>
            <div className="auth-hero-brand-name">RecCenterOS</div>
          </div>
          <div className="auth-hero-content">
            <div className="auth-hero-badge">
              <div className="auth-hero-badge-dot" />
              All done
            </div>
            <h1>Password<br /><span>updated!</span></h1>
            <p>
              Your password has been changed successfully. All previous sessions
              have been signed out for your security.
            </p>
            <div className="auth-hero-features">
              <div className="auth-hero-feature">
                <div className="auth-hero-feature-icon">🔒</div>
                <span className="auth-hero-feature-text">All sessions invalidated</span>
              </div>
              <div className="auth-hero-feature">
                <div className="auth-hero-feature-icon">✅</div>
                <span className="auth-hero-feature-text">Sign in with your new password</span>
              </div>
            </div>
          </div>
          <div className="auth-hero-stats">
            <div className="auth-hero-stat">
              <div className="auth-hero-stat-num">✓</div>
              <div className="auth-hero-stat-label">Secured</div>
            </div>
            <div className="auth-hero-stat">
              <div className="auth-hero-stat-num">3s</div>
              <div className="auth-hero-stat-label">Redirecting</div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <div className="auth-brand" style={{ justifyContent: 'center' }}>
              <div className="auth-brand-icon">🏋️</div>
              <div className="auth-brand-name">RecCenterOS</div>
            </div>

            <div className="auth-success-icon" style={{ marginBottom: '20px' }}>✓</div>

            <h1 className="auth-heading">Password reset!</h1>
            <p className="auth-subheading">
              Your password has been updated. All previous sessions have been
              signed out. Redirecting to login...
            </p>

            <div className="auth-alert auth-alert-success" style={{ textAlign: 'left', marginBottom: '24px' }}>
              <span className="auth-alert-icon"><CheckCircleIcon /></span>
              You can now sign in with your new password.
            </div>

            <div className="auth-footer">
              <Link to="/auth/login" className="auth-footer-link">
                Go to Login →
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Form State ────────────────────────────────────────────────────────────
  return (
    <div className="auth-page">

      {/* Hero */}
      <div className="auth-hero">
        <div className="auth-hero-orb-mid" />

        <div className="auth-hero-brand">
          <div className="auth-hero-brand-icon">🏋️</div>
          <div className="auth-hero-brand-name">RecCenterOS</div>
        </div>

        <div className="auth-hero-content">
          <div className="auth-hero-badge">
            <div className="auth-hero-badge-dot" />
            Secure reset
          </div>
          <h1>Set your<br /><span>new password</span></h1>
          <p>
            Choose a strong password to protect your account.
            After reset, all your previous sessions will be signed out.
          </p>
          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔑</div>
              <span className="auth-hero-feature-text">Minimum 8 characters</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔠</div>
              <span className="auth-hero-feature-text">Include uppercase &amp; numbers</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🛡️</div>
              <span className="auth-hero-feature-text">All old sessions terminated</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-stats">
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">AES</div>
            <div className="auth-hero-stat-label">Encrypted</div>
          </div>
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">1×</div>
            <div className="auth-hero-stat-label">Link use</div>
          </div>
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">All</div>
            <div className="auth-hero-stat-label">Sessions out</div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="auth-form-panel">
        <div className="auth-card">

          <div className="auth-brand">
            <div className="auth-brand-icon">🏋️</div>
            <div className="auth-brand-name">RecCenterOS</div>
          </div>

          <h1 className="auth-heading">Create new password</h1>
          <p className="auth-subheading">
            Your new password must be different from your previous one
          </p>

          {/* Invalid link */}
          {!isValidLink && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '20px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              <div>
                Invalid or expired reset link.{' '}
                <Link to="/auth/forgot-password" className="auth-inline-link">
                  Request a new one
                </Link>
              </div>
            </div>
          )}

          {/* Server error */}
          {serverError && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '20px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

            {/* New password */}
            <div className="auth-field">
              <label className="auth-label">New Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><LockIcon /></span>
                <input
                  {...register('newPassword')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  className={'auth-input' + (errors.newPassword ? ' has-error' : '')}
                  autoComplete="new-password"
                  autoFocus={isValidLink}
                  onChange={(e) => {
                    setPasswordValue(e.target.value)
                    register('newPassword').onChange(e)
                  }}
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
              {errors.newPassword && (
                <span className="auth-field-error">
                  <AlertCircleIcon />{errors.newPassword.message}
                </span>
              )}
              <PasswordStrength password={passwordValue} />
            </div>

            {/* Confirm */}
            <div className="auth-field">
              <label className="auth-label">Confirm New Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><LockIcon /></span>
                <input
                  {...register('confirmPassword')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  className={'auth-input' + (errors.confirmPassword ? ' has-error' : '')}
                  autoComplete="new-password"
                />
              </div>
              {errors.confirmPassword && (
                <span className="auth-field-error">
                  <AlertCircleIcon />{errors.confirmPassword.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={isLoading || !isValidLink}
            >
              {isLoading && <span className="auth-spinner" />}
              {isLoading ? 'Resetting password...' : 'Reset Password'}
            </button>

          </form>

          <div className="auth-footer">
            <Link
              to="/auth/login"
              className="auth-footer-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ArrowLeftIcon /> Back to Login
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default ResetPassword