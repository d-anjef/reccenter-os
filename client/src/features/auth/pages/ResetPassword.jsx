// client/src/features/auth/pages/ResetPassword.jsx

import { useState }                           from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useForm }                            from 'react-hook-form'
import { yupResolver }                        from '@hookform/resolvers/yup'
import * as yup                               from 'yup'
import toast                                  from 'react-hot-toast'
import { resetPasswordApi }                   from '../services/auth.api'
import AuthLayout                             from '../components/AuthLayout'
import {
  FloatingInput,
  PrimaryButton,
  Alert,
} from '../components/AuthFormElements'
import { LockIcon } from '../components/AuthIcons'
import '../auth.styles.css'

const schema = yup.object({
  newPassword: yup.string()
    .min(8, 'Minimum 8 characters')
    .matches(/[A-Z]/, 'Must contain an uppercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('New password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your password'),
})

// ─── Password Strength ─────────────────────────────────
const PasswordStrength = ({ password }) => {
  if (!password) return null
  let score = 0
  if (password.length >= 8)           score++
  if (password.length >= 12)          score++
  if (/[A-Z]/.test(password))         score++
  if (/[0-9]/.test(password))         score++
  if (/[^A-Za-z0-9]/.test(password))  score++

  const levels = [
    { label: 'Weak',   color: '#dc2626' },
    { label: 'Fair',   color: '#f59e0b' },
    { label: 'Good',   color: '#3b82f6' },
    { label: 'Strong', color: '#16a34a' },
  ]
  const level = score <= 1 ? 0 : score <= 2 ? 1 : score <= 3 ? 2 : 3
  const { label, color } = levels[level]

  return (
    <div className="pwd-strength">
      <div className="pwd-bars">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="pwd-bar"
            style={{ background: i <= level ? color : 'var(--auth-gray-100)' }}
          />
        ))}
      </div>
      <span className="pwd-label" style={{ color }}>{label}</span>
    </div>
  )
}

// ─── Brand Panel ────────────────────────────────────────
const ResetVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Set your new<br />
        <span className="bp-headline-soft">secure password.</span>
      </h2>
      <p className="bp-sub">
        Choose a strong password to protect your account.
        After reset, all previous sessions will be signed out.
      </p>
    </div>

    <div className="bp-trial-card">
      <div className="bp-trial-label">SECURITY</div>
      <div className="bp-trial-days" style={{ fontSize: 36 }}>🔒</div>
      <div className="bp-trial-meta">All sessions will be invalidated</div>

      <div className="bp-trial-divider" />

      <ul className="bp-trial-list">
        <li><span className="bp-check">✓</span> Minimum 8 characters</li>
        <li><span className="bp-check">✓</span> Include uppercase + numbers</li>
        <li><span className="bp-check">✓</span> Old sessions terminated</li>
        <li><span className="bp-check">✓</span> Single-use link</li>
      </ul>
    </div>
  </>
)

const SuccessVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Password<br />
        <span className="bp-headline-soft">updated!</span>
      </h2>
      <p className="bp-sub">
        Your password has been changed. All old sessions have been signed out
        for security.
      </p>
    </div>
    <div className="bp-features">
      <div className="bp-feature"><span className="bp-check">✓</span><span>Password encrypted</span></div>
      <div className="bp-feature"><span className="bp-check">✓</span><span>All sessions cleared</span></div>
      <div className="bp-feature"><span className="bp-check">✓</span><span>Redirecting to login...</span></div>
    </div>
  </>
)

// ─── Main Component ─────────────────────────────────────
const ResetPassword = () => {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()

  const email = searchParams.get('email') ?? ''
  const otp   = searchParams.get('otp')   ?? ''

  const [isLoading, setIsLoading]       = useState(false)
  const [serverError, setServerError]   = useState('')
  const [isSuccess, setIsSuccess]       = useState(false)
  const [passwordValue, setPasswordValue] = useState('')

  const isValidLink = !!(email && otp)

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
      await resetPasswordApi({ email, otp, newPassword: data.newPassword })
      setIsSuccess(true)
      toast.success('Password reset successfully!')
      setTimeout(() => navigate('/auth/login'), 3000)
    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Reset failed. The link may have expired.')
    } finally {
      setIsLoading(false)
    }
  }

  // ── Success ────────────────────────────────────────────
  if (isSuccess) {
    return (
      <AuthLayout brandPanel={<SuccessVisual />}>
        <div className="auth-success-state">
          <div className="auth-success-ring">
            <svg viewBox="0 0 52 52" className="auth-success-svg">
              <circle className="auth-success-circle" cx="26" cy="26" r="24" />
              <path className="auth-success-check" d="M15 26l7 7 15-15" />
            </svg>
          </div>
          <h1 className="auth-heading" style={{ textAlign: 'center' }}>
            Password reset!
          </h1>
          <p className="auth-subheading" style={{ textAlign: 'center' }}>
            Your password has been updated. Redirecting to login...
          </p>
          <Link
            to="/auth/login"
            className="auth-link"
            style={{ display: 'block', textAlign: 'center', marginTop: 8, fontSize: 14 }}
          >
            Go to Login →
          </Link>
        </div>
      </AuthLayout>
    )
  }

  // ── Form ───────────────────────────────────────────────
  return (
    <AuthLayout brandPanel={<ResetVisual />}>
      <div className="auth-eyebrow">Password reset</div>

      <h1 className="auth-heading">
        Create new<br />
        <span className="auth-heading-accent">password</span>
      </h1>

      <p className="auth-subheading">
        Your new password must be different from your previous one.
      </p>

      {!isValidLink && (
        <Alert>
          Invalid or expired reset link.{' '}
          <Link to="/auth/forgot-password" className="auth-link">
            Request a new one
          </Link>
        </Alert>
      )}

      {serverError && <Alert>{serverError}</Alert>}

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <FloatingInput
            label="New password"
            type="password"
            icon={<LockIcon />}
            autoComplete="new-password"
            autoFocus={isValidLink}
            error={errors.newPassword?.message}
            {...register('newPassword', {
              onChange: (e) => setPasswordValue(e.target.value),
            })}
          />
          <PasswordStrength password={passwordValue} />
        </div>

        <FloatingInput
          label="Confirm new password"
          type="password"
          icon={<LockIcon />}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <PrimaryButton type="submit" loading={isLoading} disabled={!isValidLink}>
          Reset Password
        </PrimaryButton>
      </form>

      <p className="auth-footer-text">
        <Link to="/auth/login" className="auth-link">
          ← Back to Login
        </Link>
      </p>
    </AuthLayout>
  )
}

export default ResetPassword