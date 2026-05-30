import { useState }    from 'react'
import { Link }        from 'react-router-dom'
import { useForm }     from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup        from 'yup'
import toast           from 'react-hot-toast'
import { forgotPasswordApi } from '../services/auth.api'
import {
  MailIcon, AlertCircleIcon, CheckCircleIcon,
  KeyIcon, ArrowLeftIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const schema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
})

const ForgotPassword = () => {
  const [isLoading, setIsLoading]       = useState(false)
  const [isSubmitted, setIsSubmitted]   = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setIsLoading(true)
    try {
      await forgotPasswordApi({ email: data.email })
    } catch {
      // Always show success — prevent user enumeration
    } finally {
      setSubmittedEmail(data.email)
      setIsSubmitted(true)
      setIsLoading(false)
    }
  }

  // ── Success State ─────────────────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <div className="auth-page" style={{ display: 'flex' }}>

        <div className="auth-hero">
          <div className="auth-hero-content">
            <div className="auth-hero-badge">📬 Check Your Inbox</div>
            <h1>Reset link<br />on its way!</h1>
            <p>
              If an account exists with the email you entered, you will receive
              a password reset link in your inbox within a few minutes.
            </p>
            <div className="auth-hero-features">
              <div className="auth-hero-feature">
                <div className="auth-hero-feature-icon">📧</div>
                <span className="auth-hero-feature-text">Check your spam/junk folder</span>
              </div>
              <div className="auth-hero-feature">
                <div className="auth-hero-feature-icon">⏰</div>
                <span className="auth-hero-feature-text">Link expires in 10 minutes</span>
              </div>
              <div className="auth-hero-feature">
                <div className="auth-hero-feature-icon">🔒</div>
                <span className="auth-hero-feature-text">Choose a strong new password</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card" style={{ textAlign: 'center' }}>

            <div className="auth-success-icon">📬</div>

            <h1 className="auth-heading">Check your email</h1>
            <p className="auth-subheading">
              We sent a password reset link to
            </p>

            <div className="otp-email-display" style={{ marginBottom: '24px' }}>
              <span className="otp-email">
                <MailIcon />
                {submittedEmail}
              </span>
            </div>

            <div className="auth-alert auth-alert-success" style={{ textAlign: 'left' }}>
              <span className="auth-alert-icon"><CheckCircleIcon /></span>
              If this email is registered, you will receive a reset link shortly. The link expires in 10 minutes.
            </div>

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

  // ── Form State ────────────────────────────────────────────────────────────
  return (
    <div className="auth-page" style={{ display: 'flex' }}>

      {/* Hero */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-hero-badge">🔑 Password Recovery</div>
          <h1>Forgot your<br />password?</h1>
          <p>
            No worries — it happens to the best of us. Enter your email
            and we&apos;ll send you a secure link to reset your password.
          </p>
          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">📧</div>
              <span className="auth-hero-feature-text">Reset link sent to your email</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔒</div>
              <span className="auth-hero-feature-text">Secure, time-limited reset</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">✅</div>
              <span className="auth-hero-feature-text">All sessions invalidated on reset</span>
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

          <h1 className="auth-heading">Reset password</h1>
          <p className="auth-subheading">
            Enter the email address associated with your account and we&apos;ll
            send you a link to reset your password.
          </p>

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

            <div className="auth-field">
              <label className="auth-label">Email Address</label>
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

            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={isLoading}
            >
              {isLoading && <span className="auth-spinner" />}
              {isLoading ? 'Sending link...' : 'Send Reset Link'}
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

export default ForgotPassword