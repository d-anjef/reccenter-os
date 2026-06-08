// client/src/features/auth/pages/ForgotPassword.jsx

import { useState }    from 'react'
import { Link }        from 'react-router-dom'
import { useForm }     from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup        from 'yup'
import { forgotPasswordApi } from '../services/auth.api'
import AuthLayout      from '../components/AuthLayout'
import {
  FloatingInput,
  PrimaryButton,
} from '../components/AuthFormElements'
import { MailIcon } from '../components/AuthIcons'
import '../auth.styles.css'

const schema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
})

// ─── Brand Panel ────────────────────────────────────────
const ForgotVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Forgot your<br />
        <span className="bp-headline-soft">password?</span>
      </h2>
      <p className="bp-sub">
        No worries — it happens. Enter your email and we&apos;ll send a secure
        link to reset it.
      </p>
    </div>

    <div className="bp-trial-card">
      <div className="bp-trial-label">SECURE RESET</div>
      <div className="bp-trial-days" style={{ fontSize: 36 }}>10 min</div>
      <div className="bp-trial-meta">Link expires automatically</div>

      <div className="bp-trial-divider" />

      <ul className="bp-trial-list">
        <li><span className="bp-check">✓</span> Single-use reset link</li>
        <li><span className="bp-check">✓</span> Encrypted with TLS</li>
        <li><span className="bp-check">✓</span> All sessions cleared on reset</li>
        <li><span className="bp-check">✓</span> No user enumeration</li>
      </ul>
    </div>
  </>
)

const SuccessVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Reset link<br />
        <span className="bp-headline-soft">on its way.</span>
      </h2>
      <p className="bp-sub">
        If an account exists with that email, you&apos;ll receive a reset
        link within moments.
      </p>
    </div>

    <div className="bp-features">
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Check your inbox</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Also check spam folder</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Link valid for 10 minutes</span>
      </div>
    </div>
  </>
)

// ─── Main Component ─────────────────────────────────────
const ForgotPassword = () => {
  const [isLoading, setIsLoading]           = useState(false)
  const [isSubmitted, setIsSubmitted]       = useState(false)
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

  // ── Success State ─────────────────────────────────────
  if (isSubmitted) {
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
            Check your email
          </h1>
          <p className="auth-subheading" style={{ textAlign: 'center' }}>
            We sent a password reset link to
          </p>

          <div
            className="otp-email-pill"
            style={{ margin: '8px auto 24px', display: 'inline-flex' }}
          >
            <MailIcon />
            <span>{submittedEmail}</span>
          </div>

          <p
            className="auth-subheading"
            style={{
              textAlign: 'center',
              fontSize: 13,
              color: 'var(--auth-gray-500)',
              marginBottom: 24,
            }}
          >
            If this email is registered, you&apos;ll receive a reset link
            shortly. The link expires in 10 minutes.
          </p>

          <Link
            to="/auth/login"
            className="auth-link"
            style={{
              display: 'block',
              textAlign: 'center',
              fontSize: 14,
            }}
          >
            ← Back to Login
          </Link>
        </div>
      </AuthLayout>
    )
  }

  // ── Form State ────────────────────────────────────────
  return (
    <AuthLayout brandPanel={<ForgotVisual />}>
      <div className="auth-eyebrow">Password recovery</div>

      <h1 className="auth-heading">
        Reset your<br />
        <span className="auth-heading-accent">password</span>
      </h1>

      <p className="auth-subheading">
        Enter the email linked to your account and we&apos;ll send a secure
        reset link.
      </p>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FloatingInput
          label="Email address"
          type="email"
          icon={<MailIcon />}
          autoComplete="email"
          autoFocus
          error={errors.email?.message}
          {...register('email')}
        />

        <PrimaryButton type="submit" loading={isLoading}>
          Send Reset Link
        </PrimaryButton>
      </form>

      <p className="auth-footer-text">
        Remembered your password?{' '}
        <Link to="/auth/login" className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default ForgotPassword