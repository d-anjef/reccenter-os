// client/src/features/auth/pages/ChangePassword.jsx

import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../../context/AuthContext'
import axiosInstance from '../../../services/axiosInstance'
import {
  FloatingInput,
  PrimaryButton,
  Alert,
} from '../components/AuthFormElements'
import { LockIcon, ShieldIcon } from '../components/AuthIcons'
import '../auth.styles.css'
import './change-password.styles.css'

const ChangePassword = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, markPasswordChanged, logout } = useAuth()

  const isForced =
    user?.isFirstLogin === true || searchParams.get('forced') === 'true'

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  // Block back-nav escape during forced flow
  useEffect(() => {
    if (!isForced) return
    const handler = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isForced])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null })
    if (serverError) setServerError('')
  }

  const validate = () => {
    const e = {}
    if (!formData.currentPassword)
      e.currentPassword = 'Current password is required'
    if (!formData.newPassword) e.newPassword = 'New password is required'
    else if (formData.newPassword.length < 8)
      e.newPassword = 'Must be at least 8 characters'
    else if (!/[A-Z]/.test(formData.newPassword))
      e.newPassword = 'Must contain an uppercase letter'
    else if (!/[a-z]/.test(formData.newPassword))
      e.newPassword = 'Must contain a lowercase letter'
    else if (!/[0-9]/.test(formData.newPassword))
      e.newPassword = 'Must contain a number'
    else if (formData.newPassword === formData.currentPassword)
      e.newPassword = 'New password must be different from current'
    if (formData.newPassword !== formData.confirmPassword)
      e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setServerError('')

    try {
      await axiosInstance.post('/auth/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })

      toast.success('Password changed successfully!')
      markPasswordChanged()

      if (isForced) {
        const role = user?.role
        if (role === 'member')      navigate('/member/dashboard', { replace: true })
        else if (role === 'staff')  navigate('/staff/dashboard',  { replace: true })
        else if (role === 'owner')  navigate('/owner/dashboard',  { replace: true })
        else                        navigate('/',                 { replace: true })
      } else {
        navigate(-1)
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password'
      if (msg.toLowerCase().includes('current')) {
        setErrors({ currentPassword: msg })
      } else {
        setServerError(msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to log out?')) {
      await logout()
      navigate('/auth/login', { replace: true })
    }
  }

  // Password rules check
  const rules = [
    { label: 'At least 8 characters',    ok: formData.newPassword.length >= 8 },
    { label: 'One uppercase letter',     ok: /[A-Z]/.test(formData.newPassword) },
    { label: 'One lowercase letter',     ok: /[a-z]/.test(formData.newPassword) },
    { label: 'One number',               ok: /[0-9]/.test(formData.newPassword) },
  ]

  return (
    <div className="cp-page">
      {/* Top bar */}
      <header className="cp-topbar">
        <Link to="/" className="cp-brand">
          <div className="cp-brand-mark">R</div>
          <span className="cp-brand-name">RecCenterOS</span>
        </Link>

        {!isForced && (
          <button
            type="button"
            className="cp-back-btn"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
        )}
      </header>

      <div className="cp-container">
        <div className="cp-card">
          {/* Header */}
          <div className="cp-card-head">
            <div className="cp-card-icon">
              <ShieldIcon />
            </div>
            <h1 className="cp-card-title">
              {isForced ? 'Set a new password' : 'Change password'}
            </h1>
            <p className="cp-card-sub">
              {isForced
                ? 'For security, you must change your password before continuing.'
                : 'Use a strong password to keep your account secure.'}
            </p>
          </div>

          {/* Forced warning */}
          {isForced && (
            <div className="cp-notice">
              <div className="cp-notice-icon">⚠</div>
              <div className="cp-notice-body">
                <strong>First-time login detected</strong>
                <p>
                  Your account uses a temporary password. Please set a new one
                  to continue.
                </p>
              </div>
            </div>
          )}

          {serverError && <Alert>{serverError}</Alert>}

          <form onSubmit={handleSubmit} className="auth-form">
            <FloatingInput
              label="Current password"
              type="password"
              icon={<LockIcon />}
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              autoComplete="current-password"
              error={errors.currentPassword}
              autoFocus
            />

            <FloatingInput
              label="New password"
              type="password"
              icon={<LockIcon />}
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
              error={errors.newPassword}
            />

            {/* Password rules checklist */}
            {formData.newPassword && (
              <div className="cp-rules">
                {rules.map((r) => (
                  <div
                    key={r.label}
                    className={`cp-rule ${r.ok ? 'cp-rule-ok' : ''}`}
                  >
                    <span className="cp-rule-check">
                      {r.ok ? '✓' : '○'}
                    </span>
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>
            )}

            <FloatingInput
              label="Confirm new password"
              type="password"
              icon={<LockIcon />}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              error={errors.confirmPassword}
            />

            {formData.confirmPassword &&
              formData.newPassword === formData.confirmPassword && (
                <div className="cp-match">
                  <span>✓</span> Passwords match
                </div>
              )}

            <PrimaryButton type="submit" loading={submitting}>
              {isForced ? 'Set Password & Continue' : 'Update Password'}
            </PrimaryButton>

            {isForced && (
              <button
                type="button"
                className="cp-logout-link"
                onClick={handleLogout}
                disabled={submitting}
              >
                Not now, log me out
              </button>
            )}
          </form>
        </div>

        {/* Help text */}
        <p className="cp-help">
          Having trouble?{' '}
          <a href="mailto:support@reccenteros.com" className="auth-link">
            Contact support
          </a>
        </p>
      </div>
    </div>
  )
}

export default ChangePassword