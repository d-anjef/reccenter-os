import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../../context/AuthContext'
import axiosInstance from '../../../services/axiosInstance'
import '../auth.styles.css'

const ChangePassword = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user, markPasswordChanged, logout } = useAuth()

  // Forced if user.isFirstLogin OR explicit ?forced=true
  const isForced = user?.isFirstLogin === true || searchParams.get('forced') === 'true'

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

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
  }

  const validate = () => {
    const e = {}
    if (!formData.currentPassword) e.currentPassword = 'Current password is required'
    if (!formData.newPassword) e.newPassword = 'New password is required'
    else if (formData.newPassword.length < 8) e.newPassword = 'Must be at least 8 characters'
    else if (!/[A-Z]/.test(formData.newPassword)) e.newPassword = 'Must contain an uppercase letter'
    else if (!/[a-z]/.test(formData.newPassword)) e.newPassword = 'Must contain a lowercase letter'
    else if (!/[0-9]/.test(formData.newPassword)) e.newPassword = 'Must contain a number'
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
    try {
      await axiosInstance.post('/auth/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })

      toast.success('Password changed successfully!')
      markPasswordChanged()

      // Redirect by role
      if (isForced) {
        const role = user?.role
        if (role === 'member') navigate('/member/dashboard', { replace: true })
        else if (role === 'staff') navigate('/staff/dashboard', { replace: true })
        else if (role === 'owner') navigate('/owner/dashboard', { replace: true })
        else navigate('/', { replace: true })
      } else {
        navigate(-1)
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password'
      if (msg.toLowerCase().includes('current')) {
        setErrors({ currentPassword: msg })
      } else {
        toast.error(msg)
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

  // Password strength
  const getStrength = (pwd) => {
    let score = 0
    if (pwd.length >= 8) score++
    if (pwd.length >= 12) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[a-z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++
    return score
  }

  const strength = getStrength(formData.newPassword)
  const strengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][strength]
  const strengthColor = ['#e2e8f0', '#dc2626', '#ea580c', '#f59e0b', '#eab308', '#22c55e', '#16a34a'][strength]

  return (
    <div className="cp-page">
      <div className="cp-card">
        {/* Header */}
        <div className="cp-head">
          <div className="cp-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1>{isForced ? 'Set a New Password' : 'Change Password'}</h1>
          <p>
            {isForced
              ? 'For security, you must change your password before continuing.'
              : 'Use a strong password to keep your account secure.'}
          </p>
        </div>

        {isForced && (
          <div className="cp-banner">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <div>
              <strong>First-time login detected</strong>
              <p>Your account uses a temporary password. Please set a new one to continue.</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="cp-form">
          {/* Current password */}
          <div className="cp-field">
            <label>Current Password</label>
            <div className="cp-input-wrap">
              <input
                type={showPwd.current ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
                autoComplete="current-password"
                className={errors.currentPassword ? 'has-error' : ''}
              />
              <button
                type="button"
                className="cp-eye"
                onClick={() => setShowPwd({ ...showPwd, current: !showPwd.current })}
                aria-label="Toggle password"
              >
                {showPwd.current ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.currentPassword && <span className="cp-err">{errors.currentPassword}</span>}
          </div>

          {/* New password */}
          <div className="cp-field">
            <label>New Password</label>
            <div className="cp-input-wrap">
              <input
                type={showPwd.next ? 'text' : 'password'}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className={errors.newPassword ? 'has-error' : ''}
              />
              <button
                type="button"
                className="cp-eye"
                onClick={() => setShowPwd({ ...showPwd, next: !showPwd.next })}
              >
                {showPwd.next ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.newPassword && <span className="cp-err">{errors.newPassword}</span>}

            {formData.newPassword && (
              <div className="cp-strength">
                <div className="cp-strength-bar">
                  <div
                    className="cp-strength-fill"
                    style={{
                      width: `${(strength / 6) * 100}%`,
                      background: strengthColor,
                    }}
                  />
                </div>
                <span className="cp-strength-label" style={{ color: strengthColor }}>
                  {strengthLabel}
                </span>
              </div>
            )}

            <ul className="cp-rules">
              <li className={formData.newPassword.length >= 8 ? 'ok' : ''}>
                At least 8 characters
              </li>
              <li className={/[A-Z]/.test(formData.newPassword) ? 'ok' : ''}>
                One uppercase letter
              </li>
              <li className={/[a-z]/.test(formData.newPassword) ? 'ok' : ''}>
                One lowercase letter
              </li>
              <li className={/[0-9]/.test(formData.newPassword) ? 'ok' : ''}>One number</li>
            </ul>
          </div>

          {/* Confirm password */}
          <div className="cp-field">
            <label>Confirm New Password</label>
            <div className="cp-input-wrap">
              <input
                type={showPwd.confirm ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className={errors.confirmPassword ? 'has-error' : ''}
              />
              <button
                type="button"
                className="cp-eye"
                onClick={() => setShowPwd({ ...showPwd, confirm: !showPwd.confirm })}
              >
                {showPwd.confirm ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.confirmPassword && <span className="cp-err">{errors.confirmPassword}</span>}
            {formData.confirmPassword &&
              formData.newPassword === formData.confirmPassword && (
                <span className="cp-ok">✓ Passwords match</span>
              )}
          </div>

          {/* Actions */}
          <div className="cp-actions">
            {!isForced && (
              <button
                type="button"
                className="cp-btn cp-btn-ghost"
                onClick={() => navigate(-1)}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
            <button type="submit" className="cp-btn cp-btn-primary" disabled={submitting}>
              {submitting ? 'Updating…' : isForced ? 'Set Password & Continue' : 'Update Password'}
            </button>
          </div>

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
    </div>
  )
}

export default ChangePassword