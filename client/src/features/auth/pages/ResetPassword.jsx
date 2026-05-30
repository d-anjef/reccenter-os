import { useState }                                from 'react'
import { useSearchParams, useNavigate, Link }      from 'react-router-dom'
import { useForm }                                 from 'react-hook-form'
import { yupResolver }                             from '@hookform/resolvers/yup'
import * as yup                                    from 'yup'
import toast                                       from 'react-hot-toast'
import { resetPasswordApi }                        from '../services/auth.api'
import {
  LockIcon, EyeIcon, EyeOffIcon,
  AlertCircleIcon, CheckCircleIcon,
  ArrowLeftIcon, ShieldIcon,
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

const PasswordStrength = ({ password }) => {
  const getStrength = () => {
    let score = 0
    if (!password) return { score: 0, label: '', color: '' }
    if (password.length >= 8)    score++
    if (password.length >= 12)   score++
    if (/[A-Z]/.test(password))  score++
    if (/[0-9]/.test(password))  score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 1) return { score, label: 'Weak',   color: 'var(--color-danger)'  }
    if (score <= 2) return { score, label: 'Fair',   color: 'var(--color-warning)' }
    if (score <= 3) return { score, label: 'Good',   color: 'var(--color-info)'    }
    return              { score, label: 'Strong', color: 'var(--color-success)' }
  }

  const strength = getStrength()
  if (!password) return null

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{
        display       : 'flex',
        gap           : '4px',
        marginBottom  : '4px',
      }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              flex         : 1,
              height       : '3px',
              borderRadius : '2px',
              background   : i <= strength.score
                ? strength.color
                : 'var(--color-border)',
              transition   : 'background 0.3s ease',
            }}
          />
        ))}
      </div>
      <span style={{
        fontSize  : '11px',
        fontWeight: 600,
        color     : strength.color,
      }}>
        {strength.label}
      </span>
    </div>
  )
}

const ResetPassword = () => {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()

  const email = searchParams.get('email') ?? ''
  const otp   = searchParams.get('otp')   ?? ''

  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [serverError, setServerError]   = useState('')
  const [isSuccess, setIsSuccess]       = useState(false)
  const [passwordValue, setPasswordValue] = useState('')

  const isValidLink = email && otp

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    if (!isValidLink) {
      setServerError('Invalid reset link. Please request a new one.')
      return
    }

    setIsLoading(true)
    setServerError('')

    try {
      await resetPasswordApi({
        email,
        otp,
        newPassword: data.newPassword,
      })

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
      <div className="auth-page" style={{ display: 'flex' }}>
        <div className="auth-form-panel" style={{ flex: 1 }}>
          <div className="auth-card" style={{ textAlign: 'center' }}>

            <div className="auth-success-icon">✓</div>

            <h1 className="auth-heading">Password Reset!</h1>
            <p className="auth-subheading">
              Your password has been updated successfully.
              All previous sessions have been invalidated.
              Redirecting to login...
            </p>

            <div className="auth-alert auth-alert-success" style={{ textAlign: 'left' }}>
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
    <div className="auth-page" style={{ display: 'flex' }}>

      {/* Hero */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-hero-badge">🔐 Secure Reset</div>
          <h1>Set your<br />new password</h1>
          <p>
            Choose a strong password to protect your account.
            After reset, all your previous sessions will be invalidated.
          </p>
          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔑</div>
              <span className="auth-hero-feature-text">Minimum 8 characters</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔠</div>
              <span className="auth-hero-feature-text">Include uppercase & numbers</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🛡️</div>
              <span className="auth-hero-feature-text">All old sessions are terminated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="auth-form-panel">
        <div className="auth-card">

          <div className="auth-brand">
            <div className="auth-brand-icon">🏋️</div>
            <div className="auth-brand-name">RecCenter</div>
          </div>

          <h1 className="auth-heading">Create new password</h1>
          <p className="auth-subheading">
            Your new password must be different from your previous one
          </p>

          {/* Invalid link error */}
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

            {/* Submit */}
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
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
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