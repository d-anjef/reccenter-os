// client/src/features/auth/pages/VerifyEmail.jsx

import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import toast                           from 'react-hot-toast'
import {
  verifyEmailApi,
  verifyCompanyEmailApi,
  resendOtpApi,
} from '../services/auth.api'
import AuthLayout from '../components/AuthLayout'
import { Alert } from '../components/AuthFormElements'
import { MailIcon } from '../components/AuthIcons'
import '../auth.styles.css'

const RESEND_COOLDOWN = 60

// ─── Brand Panel ────────────────────────────────────────
const VerifyVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Almost<br />
        there.<br />
        <span className="bp-headline-soft">One last step.</span>
      </h2>
      <p className="bp-sub">
        We sent a 6-digit code to your email. Enter it to verify your
        identity and complete setup.
      </p>
    </div>

    <div className="bp-trial-card">
      <div className="bp-trial-label">VERIFICATION</div>
      <div className="bp-trial-days" style={{ fontSize: 36 }}>6-digit code</div>
      <div className="bp-trial-meta">Sent to your inbox</div>

      <div className="bp-trial-divider" />

      <ul className="bp-trial-list">
        <li>
          <span className="bp-check">✓</span>
          Code expires in 10 minutes
        </li>
        <li>
          <span className="bp-check">✓</span>
          Check spam folder if not found
        </li>
        <li>
          <span className="bp-check">✓</span>
          Can resend after 60 seconds
        </li>
      </ul>
    </div>
  </>
)

// ─── Success Visual ─────────────────────────────────────
const SuccessVisual = ({ isCompany }) => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        {isCompany ? 'Center' : 'Email'}<br />
        <span className="bp-headline-soft">
          {isCompany ? 'registered!' : 'verified!'}
        </span>
      </h2>
      <p className="bp-sub">
        {isCompany
          ? 'Your center is live. Staff credentials have been emailed to you.'
          : 'Your identity has been confirmed successfully.'}
      </p>
    </div>

    <div className="bp-features">
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>{isCompany ? 'Staff accounts created' : 'Account activated'}</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>{isCompany ? 'Subdomain ready' : 'Ready to sign in'}</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Redirecting to login...</span>
      </div>
    </div>
  </>
)

// ─── Main Component ─────────────────────────────────────
const VerifyEmail = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const { email, type, formData, isCompany } = location.state ?? {}

  const [otp, setOtp]                 = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading]     = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [serverError, setServerError] = useState('')
  const [isSuccess, setIsSuccess]     = useState(false)
  const [cooldown, setCooldown]       = useState(0)

  const inputRefs = useRef([])

  useEffect(() => {
    if (!email) navigate('/auth/register')
  }, [email, navigate])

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
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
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
    pasted.split('').forEach((d, i) => { if (i < 6) newOtp[i] = d })
    setOtp(newOtp)
    inputRefs.current[Math.min(pasted.length, 5)]?.focus()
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
          otp: otpCode,
          ownerName: formData.ownerName,
          companyName: formData.companyName,
          password: formData.password,
          phone: formData.phone,
          enabledFacilities: formData.enabledFacilities,
          address: formData.address,
          city: formData.city,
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

  // ── Success ────────────────────────────────────────────
  if (isSuccess) {
    return (
      <AuthLayout brandPanel={<SuccessVisual isCompany={isCompany} />}>
        <div className="auth-success-state">
          <div className="auth-success-ring">
            <svg viewBox="0 0 52 52" className="auth-success-svg">
              <circle className="auth-success-circle" cx="26" cy="26" r="24" />
              <path className="auth-success-check" d="M15 26l7 7 15-15" />
            </svg>
          </div>

          <h1 className="auth-heading" style={{ textAlign: 'center' }}>
            {isCompany ? 'Center registered!' : 'Email verified!'}
          </h1>
          <p className="auth-subheading" style={{ textAlign: 'center' }}>
            {isCompany
              ? 'Your center is live. Check your email for staff credentials.'
              : 'Your email is confirmed. Redirecting to login...'}
          </p>

          <Link
            to="/auth/login"
            className="auth-link"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: 8,
              fontSize: 14,
            }}
          >
            Go to Login →
          </Link>
        </div>
      </AuthLayout>
    )
  }

  // ── Verify Form ────────────────────────────────────────
  return (
    <AuthLayout brandPanel={<VerifyVisual />}>
      <div className="auth-eyebrow">Email verification</div>

      <h1 className="auth-heading">
        Check your<br />
        <span className="auth-heading-accent">inbox</span>
      </h1>

      <p className="auth-subheading">
        Enter the 6-digit code we sent to verify your email.
      </p>

      {/* Email pill */}
      <div className="otp-email-pill">
        <MailIcon />
        <span>{email}</span>
      </div>

      {serverError && <Alert>{serverError}</Alert>}

      {/* OTP inputs */}
      <div className="otp-grid" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            className={`otp-cell ${digit ? 'otp-cell-filled' : ''}`}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            autoFocus={index === 0}
            aria-label={`Digit ${index + 1}`}
          />
        ))}
      </div>

      {/* Verify */}
      <button
        type="button"
        className="pb-btn"
        onClick={handleVerify}
        disabled={isLoading || otp.join('').length < 6}
      >
        {isLoading && <span className="pb-spinner" />}
        <span>{isLoading ? 'Verifying...' : 'Verify Email'}</span>
      </button>

      {/* Resend */}
      <div className="otp-resend">
        {cooldown > 0 ? (
          <span className="otp-resend-timer">
            Resend code in <strong>{cooldown}s</strong>
          </span>
        ) : (
          <span>
            Didn&apos;t receive a code?{' '}
            <button
              type="button"
              className="otp-resend-btn"
              onClick={handleResend}
              disabled={isResending}
            >
              {isResending ? 'Sending...' : 'Resend Code'}
            </button>
          </span>
        )}
      </div>

      {/* Back */}
      <p className="auth-footer-text">
        <Link to="/auth/register" className="auth-link">
          ← Back to Registration
        </Link>
      </p>
    </AuthLayout>
  )
}

export default VerifyEmail