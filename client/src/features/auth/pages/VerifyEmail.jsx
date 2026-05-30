import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import toast                           from 'react-hot-toast'
import {
  verifyEmailApi,
  verifyCompanyEmailApi,
  resendOtpApi,
} from '../services/auth.api'
import {
  MailIcon, AlertCircleIcon, CheckCircleIcon, ArrowLeftIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const RESEND_COOLDOWN = 60

const VerifyEmail = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const { email, type, formData, isCompany } = location.state ?? {}

  const [otp, setOtp]               = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading]   = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [serverError, setServerError] = useState('')
  const [isSuccess, setIsSuccess]   = useState(false)
  const [cooldown, setCooldown]     = useState(0)

  const inputRefs = useRef([])

  // Redirect if no email
  useEffect(() => {
    if (!email) navigate('/auth/register')
  }, [email, navigate])

  // Countdown timer
  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setServerError('')

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return

    const newOtp = [...otp]
    pasted.split('').forEach((d, i) => {
      if (i < 6) newOtp[i] = d
    })
    setOtp(newOtp)

    const lastIndex = Math.min(pasted.length, 5)
    inputRefs.current[lastIndex]?.focus()
  }

  const handleVerify = async () => {
    const otpCode = otp.join('')
    if (otpCode.length < 6) {
      setServerError('Please enter the complete 6-digit code')
      return
    }

    setIsLoading(true)
    setServerError('')

    try {
      if (isCompany) {
        await verifyCompanyEmailApi({
          email,
          otp              : otpCode,
          ownerName        : formData.ownerName,
          companyName      : formData.companyName,
          password         : formData.password,
          phone            : formData.phone,
          enabledFacilities: formData.enabledFacilities,
          address          : formData.address,
          city             : formData.city,
        })

        setIsSuccess(true)
        toast.success('Center registered successfully!')

        setTimeout(() => navigate('/auth/login'), 3000)
      } else {
        await verifyEmailApi({ email, otp: otpCode })

        setIsSuccess(true)
        toast.success('Email verified!')

        setTimeout(() => navigate('/auth/login'), 2000)
      }
    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Verification failed')
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return

    setIsResending(true)
    try {
      await resendOtpApi({ email, type: type ?? 'email_verification' })
      toast.success('New code sent!')
      setCooldown(RESEND_COOLDOWN)
      setOtp(['', '', '', '', '', ''])
      setServerError('')
      inputRefs.current[0]?.focus()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed to resend')
    } finally {
      setIsResending(false)
    }
  }

  // ── Success State ─────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <div className="auth-page" style={{ display: 'flex' }}>
        <div className="auth-form-panel" style={{ flex: 1 }}>
          <div className="auth-card" style={{ textAlign: 'center' }}>

            <div className="auth-success-icon">✓</div>

            <h1 className="auth-heading">
              {isCompany ? 'Center Registered!' : 'Email Verified!'}
            </h1>
            <p className="auth-subheading" style={{ marginBottom: '24px' }}>
              {isCompany
                ? 'Your center has been set up. Staff credentials have been sent to your email. Redirecting to login...'
                : 'Your email has been verified successfully. Redirecting to login...'}
            </p>

            <div className="auth-alert auth-alert-success">
              <span className="auth-alert-icon"><CheckCircleIcon /></span>
              {isCompany
                ? 'Check your email for staff login credentials.'
                : 'You can now sign in to your account.'}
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

  // ── Verify Form ───────────────────────────────────────────────────────────
  return (
    <div className="auth-page" style={{ display: 'flex' }}>

      {/* Hero */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-hero-badge">📧 Email Verification</div>
          <h1>Almost<br />there!</h1>
          <p>
            We&apos;ve sent a 6-digit verification code to your email address.
            Enter it below to confirm your identity and complete your registration.
          </p>
          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🔒</div>
              <span className="auth-hero-feature-text">Code expires in 10 minutes</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">📧</div>
              <span className="auth-hero-feature-text">Check your spam folder too</span>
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

          <h1 className="auth-heading">Check your email</h1>
          <p className="auth-subheading">
            Enter the 6-digit code we sent to verify your email
          </p>

          {/* Email pill */}
          <div className="otp-email-display">
            <span className="otp-email">
              <MailIcon />
              {email}
            </span>
          </div>

          {/* Error */}
          {serverError && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              {serverError}
            </div>
          )}

          {/* OTP inputs */}
          <div className="otp-container" onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                className="otp-input"
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                autoFocus={index === 0}
                aria-label={'Digit ' + (index + 1)}
              />
            ))}
          </div>

          {/* Verify button */}
          <button
            type="button"
            className="auth-btn auth-btn-primary"
            onClick={handleVerify}
            disabled={isLoading || otp.join('').length < 6}
          >
            {isLoading && <span className="auth-spinner" />}
            {isLoading ? 'Verifying...' : 'Verify Email'}
          </button>

          {/* Resend */}
          <div className="resend-section">
            {cooldown > 0 ? (
              <span className="resend-countdown">
                Resend code in {cooldown}s
              </span>
            ) : (
              <span>
                Didn&apos;t receive a code?{' '}
                <button
                  type="button"
                  className="auth-inline-link"
                  onClick={handleResend}
                  disabled={isResending}
                >
                  {isResending ? 'Sending...' : 'Resend Code'}
                </button>
              </span>
            )}
          </div>

          <div className="auth-footer">
            <Link to="/auth/register" className="auth-footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <ArrowLeftIcon /> Back to Registration
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default VerifyEmail