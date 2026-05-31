// client/src/features/auth/pages/TenantRegister.jsx
// Member self-registration — tenant subdomains only

import { useState, useEffect } from 'react'
import { Link, useNavigate }   from 'react-router-dom'
import { useForm }             from 'react-hook-form'
import { yupResolver }         from '@hookform/resolvers/yup'
import * as yup                from 'yup'
import toast                   from 'react-hot-toast'
import { useTenant }           from '../../../context/TenantContext'
import { tenantRegisterApi, checkUsernameApi } from '../services/auth.api'
import useDebounce             from '../../../hooks/useDebounce'
import {
  UserIcon, MailIcon, PhoneIcon, CalendarIcon,
  AlertCircleIcon, CheckCircleIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'
import '../tenant.auth.styles.css'

const schema = yup.object({
  name          : yup.string().min(2, 'Min 2 characters').max(60).required('Full name is required'),
  email         : yup.string().email('Enter a valid email').required('Email is required'),
  phone         : yup.string().required('Phone number is required'),
  dateOfBirth   : yup.string().required('Date of birth is required'),
  username      : yup.string()
    .min(3, 'Min 3 characters')
    .max(30, 'Max 30 characters')
    .matches(/^[a-z0-9._]+$/, 'Only lowercase letters, numbers, dots and underscores')
    .required('Username is required'),
  notifyEmail   : yup.boolean(),
  notifySms     : yup.boolean(),
  notifyWhatsapp: yup.boolean(),
})

const generateUsernameSuggestions = (fullName) => {
  if (!fullName || fullName.trim().length < 2) return []

  const parts = fullName.trim().toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/)
  const first  = parts[0] ?? ''
  const last   = parts[parts.length - 1] ?? ''
  const middle = parts[1] ?? ''
  const rand   = Math.floor(Math.random() * 900) + 100

  const suggestions = []
  if (first && last && first !== last) {
    suggestions.push(first + last)
    suggestions.push(first + '.' + last)
    suggestions.push(first + '_' + last)
  }
  if (first) suggestions.push(first + rand)
  if (first && middle) suggestions.push(first + middle.charAt(0) + (last ?? ''))

  return [...new Set(suggestions)].slice(0, 4)
}

const TenantRegister = () => {
  const navigate   = useNavigate()
  const { tenant } = useTenant()

  const [isLoading, setIsLoading]             = useState(false)
  const [serverError, setServerError]         = useState('')
  const [suggestions, setSuggestions]         = useState([])
  const [usernameStatus, setUsernameStatus]   = useState(null) // null | 'checking' | 'available' | 'taken'

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver    : yupResolver(schema),
    defaultValues: {
      notifyEmail   : true,
      notifySms     : true,
      notifyWhatsapp: false,
    },
  })

  const nameValue     = watch('name')
  const usernameValue = watch('username')

  // Regenerate suggestions whenever name changes
  useEffect(() => {
    if (nameValue && nameValue.length >= 2) {
      setSuggestions(generateUsernameSuggestions(nameValue))
    }
  }, [nameValue])

  // Debounced availability check
  const debouncedUsername = useDebounce(usernameValue, 500)

  useEffect(() => {
    if (!debouncedUsername || debouncedUsername.length < 3) {
      setUsernameStatus(null)
      return
    }

    const checkAvailability = async () => {
      setUsernameStatus('checking')
      try {
        await checkUsernameApi(debouncedUsername)
        setUsernameStatus('available')
      } catch {
        setUsernameStatus('taken')
      }
    }

    checkAvailability()
  }, [debouncedUsername])

  const pickSuggestion = (s) => setValue('username', s, { shouldValidate: true })

  const onSubmit = async (data) => {
    if (usernameStatus === 'taken') return
    setIsLoading(true)
    setServerError('')

    try {
      await tenantRegisterApi({
        name             : data.name,
        email            : data.email,
        phone            : data.phone,
        dateOfBirth      : data.dateOfBirth,
        username         : data.username,
        notificationPrefs: {
          email   : data.notifyEmail,
          sms     : data.notifySms,
          whatsapp: data.notifyWhatsapp,
        },
      })

      toast.success('Registration submitted! Check your email for verification.')
      navigate('/auth/verify-email', {
        state: { email: data.email, type: 'email_verification' },
      })

    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const centerName   = tenant?.name ?? 'Recreation Center'
  const primaryColor = tenant?.branding?.primaryColor ?? '#4f46e5'
  const logo         = tenant?.branding?.logo ?? null

  // Derive username input class
  const usernameClass = [
    'auth-input',
    errors.username                     ? ' has-error'   : '',
    usernameStatus === 'available'      ? ' has-success' : '',
    usernameStatus === 'taken'          ? ' has-error'   : '',
  ].join('')

  return (
    <div className="tenant-auth-page">

      {/* ── Center Branding Header ───────────────────────────────────── */}
      <div className="tenant-auth-header" style={{ borderColor: primaryColor }}>
        {logo
          ? <img src={logo} alt={centerName} className="tenant-auth-logo" />
          : (
            <div
              className="tenant-auth-logo-placeholder"
              style={{ background: primaryColor }}
            >
              {centerName.charAt(0)}
            </div>
          )
        }
        <h2 className="tenant-auth-center-name">{centerName}</h2>
        <p className="tenant-auth-powered">Powered by RecCenterOS</p>
        <div className="tenant-auth-badge">
          <div className="tenant-auth-badge-dot" />
          New member registration
        </div>
      </div>

      {/* ── Register Card ────────────────────────────────────────────── */}
      <div className="tenant-auth-card">

        <h1 className="auth-heading">Create Account ✨</h1>
        <p className="auth-subheading">
          Join {centerName} — fill in your details below
        </p>

        {serverError && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
            <span className="auth-alert-icon"><AlertCircleIcon /></span>
            {serverError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

          {/* Full Name */}
          <div className="auth-field">
            <label className="auth-label">Full Name</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><UserIcon /></span>
              <input
                {...register('name')}
                type="text"
                placeholder="Hari Prasad Sharma"
                className={'auth-input' + (errors.name ? ' has-error' : '')}
                autoFocus
              />
            </div>
            {errors.name && (
              <span className="auth-field-error">
                <AlertCircleIcon />{errors.name.message}
              </span>
            )}
          </div>

          {/* Username */}
          <div className="auth-field">
            <label className="auth-label">Username</label>

            {suggestions.length > 0 && (
              <div className="username-suggestions">
                <span className="username-suggestions-label">Suggestions:</span>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="username-suggestion-chip"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                    onClick={() => pickSuggestion(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><UserIcon /></span>
              <input
                {...register('username')}
                type="text"
                placeholder="Choose a username"
                className={usernameClass}
                autoComplete="username"
              />

              {usernameStatus === 'checking' && (
                <span className="auth-input-status">
                  <span className="auth-spinner-small" />
                </span>
              )}
              {usernameStatus === 'available' && (
                <span className="auth-input-status auth-input-status-success">
                  <CheckCircleIcon />
                </span>
              )}
              {usernameStatus === 'taken' && (
                <span className="auth-input-status auth-input-status-error">
                  <AlertCircleIcon />
                </span>
              )}
            </div>

            {errors.username && (
              <span className="auth-field-error">
                <AlertCircleIcon />{errors.username.message}
              </span>
            )}
            {usernameStatus === 'available' && !errors.username && (
              <span className="auth-field-success">Username is available ✓</span>
            )}
            {usernameStatus === 'taken' && !errors.username && (
              <span className="auth-field-error">
                <AlertCircleIcon />Username is already taken
              </span>
            )}
          </div>

          {/* Email */}
          <div className="auth-field">
            <label className="auth-label">Email Address</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon"><MailIcon /></span>
              <input
                {...register('email')}
                type="email"
                placeholder="hari@example.com"
                className={'auth-input' + (errors.email ? ' has-error' : '')}
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <span className="auth-field-error">
                <AlertCircleIcon />{errors.email.message}
              </span>
            )}
          </div>

          {/* Phone + DOB */}
          <div className="auth-field-row">
            <div className="auth-field">
              <label className="auth-label">Phone Number</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><PhoneIcon /></span>
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="+977 98XXXXXXXX"
                  className={'auth-input' + (errors.phone ? ' has-error' : '')}
                />
              </div>
              {errors.phone && (
                <span className="auth-field-error">
                  <AlertCircleIcon />{errors.phone.message}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label className="auth-label">Date of Birth</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><CalendarIcon /></span>
                <input
                  {...register('dateOfBirth')}
                  type="date"
                  className={'auth-input' + (errors.dateOfBirth ? ' has-error' : '')}
                />
              </div>
              {errors.dateOfBirth && (
                <span className="auth-field-error">
                  <AlertCircleIcon />{errors.dateOfBirth.message}
                </span>
              )}
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="auth-field">
            <label className="auth-label">
              Notification Preferences
              <span className="auth-label-optional">Choose how to receive updates</span>
            </label>
            <div className="notify-options">
              <label className="notify-option">
                <input
                  {...register('notifyEmail')}
                  type="checkbox"
                  className="notify-checkbox"
                  defaultChecked
                />
                <span className="notify-option-icon">📧</span>
                <span className="notify-option-label">Email</span>
              </label>
              <label className="notify-option">
                <input
                  {...register('notifySms')}
                  type="checkbox"
                  className="notify-checkbox"
                  defaultChecked
                />
                <span className="notify-option-icon">📱</span>
                <span className="notify-option-label">SMS</span>
              </label>
              <label className="notify-option">
                <input
                  {...register('notifyWhatsapp')}
                  type="checkbox"
                  className="notify-checkbox"
                />
                <span className="notify-option-icon">💬</span>
                <span className="notify-option-label">WhatsApp</span>
              </label>
            </div>
          </div>

          {/* Info box */}
          <div className="auth-info-box">
            <span>ℹ️</span>
            <span>
              After registration, your account will be reviewed by {centerName} admin.
              You&apos;ll receive a temporary password via email once approved.
            </span>
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn-primary auth-btn-tenant"
            style={{ background: primaryColor }}
            disabled={isLoading || usernameStatus === 'taken' || usernameStatus === 'checking'}
          >
            {isLoading && <span className="auth-spinner" />}
            {isLoading ? 'Submitting...' : 'Create Account'}
          </button>

        </form>

        <div className="auth-footer">
          Already a member?{' '}
          <Link
            to="/auth/login"
            className="auth-footer-link"
            style={{ color: primaryColor }}
          >
            Sign in
          </Link>
        </div>

      </div>
    </div>
  )
}

export default TenantRegister