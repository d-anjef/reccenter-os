// client/src/features/auth/pages/TenantRegister.jsx

import { useState, useEffect } from 'react'
import { Link, useNavigate }   from 'react-router-dom'
import { useForm }             from 'react-hook-form'
import { yupResolver }         from '@hookform/resolvers/yup'
import * as yup                from 'yup'
import toast                   from 'react-hot-toast'
import { useTenant }           from '../../../context/TenantContext'
import { tenantRegisterApi, checkUsernameApi } from '../services/auth.api'
import useDebounce             from '../../../hooks/useDebounce'
import TenantAuthLayout        from '../components/TenantAuthLayout'
import {
  FloatingInput,
  PrimaryButton,
  Alert,
} from '../components/AuthFormElements'
import {
  UserIcon, MailIcon, PhoneIcon, CalendarIcon, CheckIcon,LockIcon,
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
  password      : yup.string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[A-Z]/, 'Must contain uppercase letter')
    .matches(/[0-9]/, 'Must contain a number')
    .required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Confirm password'),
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

  const [isLoading, setIsLoading]           = useState(false)
  const [serverError, setServerError]       = useState('')
  const [suggestions, setSuggestions]       = useState([])
  const [usernameStatus, setUsernameStatus] = useState(null)
  const [step, setStep]                     = useState(1)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      notifyEmail   : true,
      notifySms     : true,
      notifyWhatsapp: false,
    },
  })

  const nameValue     = watch('name')
  const usernameValue = watch('username')

  useEffect(() => {
    if (nameValue && nameValue.length >= 2) {
      setSuggestions(generateUsernameSuggestions(nameValue))
    }
  }, [nameValue])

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

  const handleNext = async () => {
    const valid = await trigger(['name', 'email', 'phone', 'dateOfBirth'])
    if (valid) setStep(2)
  }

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
      password         : data.password,    
      notificationPrefs: {
        email   : data.notifyEmail,
        sms     : data.notifySms,
        whatsapp: data.notifyWhatsapp,
      },
    })

    toast.success('Registration submitted! Check your email for verification.')
    navigate('/tenant-auth/verify-email', {
      state: { email: data.email, type: 'email_verification' },
    })
  } catch (error) {
    setServerError(error.response?.data?.message ?? 'Registration failed. Please try again.')
  } finally {
    setIsLoading(false)
  }
}

  const primaryColor = tenant?.branding?.primaryColor ?? '#0a0a0a'
  const centerName   = tenant?.name ?? 'this center'

  return (
    <TenantAuthLayout pageType="register">
      <div className="ta-step-row">
        <h1 className="ta-heading">Create your account</h1>
        <span className="ta-step-pill">Step {step} of 2</span>
      </div>
      <p className="ta-subheading">
        {step === 1
          ? `Join ${centerName}. Tell us a bit about yourself.`
          : 'Pick a username and choose how you want updates.'}
      </p>

      {/* Progress */}
      <div className="ta-progress">
        <div className={`ta-prog-step ${step >= 1 ? 'active' : ''}`}>
          <div
            className="ta-prog-dot"
            style={{ background: step >= 1 ? primaryColor : undefined }}
          >
            1
          </div>
          <span>Your info</span>
        </div>
        <div
          className={`ta-prog-line ${step >= 2 ? 'active' : ''}`}
          style={{ '--prog-color': primaryColor }}
        />
        <div className={`ta-prog-step ${step >= 2 ? 'active' : ''}`}>
          <div
            className="ta-prog-dot"
            style={{ background: step >= 2 ? primaryColor : undefined }}
          >
            2
          </div>
          <span>Setup</span>
        </div>
      </div>

      {serverError && <Alert>{serverError}</Alert>}

      {/* ─── STEP 1 ─── */}
      {step === 1 && (
        <form
          className="auth-form"
          onSubmit={(e) => {
            e.preventDefault()
            handleNext()
          }}
          noValidate
        >
          <FloatingInput
            label="Full name"
            icon={<UserIcon />}
            autoFocus
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />

          <FloatingInput
            label="Email address"
            type="email"
            icon={<MailIcon />}
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="auth-grid-2">
            <FloatingInput
              label="Phone number"
              type="tel"
              icon={<PhoneIcon />}
              autoComplete="tel"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <FloatingInput
              label="Date of birth"
              type="date"
              icon={<CalendarIcon />}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
          </div>

          <PrimaryButton
            type="submit"
            style={{ background: primaryColor }}
          >
            Continue →
          </PrimaryButton>
        </form>
      )}

      {/* ─── STEP 2 ─── */}
      {step === 2 && (
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Username with availability check */}
          <div className="ta-username-wrap">
            <FloatingInput
              label="Username"
              icon={<UserIcon />}
              autoComplete="username"
              autoFocus
              error={
                errors.username?.message ||
                (usernameStatus === 'taken' ? 'Username is already taken' : null)
              }
              {...register('username')}
            />
                   


            {/* Status indicator */}
            {usernameStatus && (
              <div className={`ta-username-status ta-username-${usernameStatus}`}>
                {usernameStatus === 'checking' && (
                  <>
                    <span className="ta-mini-spinner" />
                    Checking...
                  </>
                )}
                {usernameStatus === 'available' && (
                  <>
                    <CheckIcon />
                    Username available
                  </>
                )}
                {usernameStatus === 'taken' && 'Try another one'}
              </div>
            )}
            

            {/* Suggestions */}
            {suggestions.length > 0 && usernameStatus !== 'available' && (
              <div className="ta-suggestions">
                <span className="ta-suggestions-label">Suggestions</span>
                <div className="ta-suggestions-chips">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="ta-chip"
                      style={{
                        borderColor: primaryColor,
                        color: primaryColor,
                      }}
                      onClick={() => pickSuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="auth-grid-2">
  <FloatingInput
    label="Password"
    type="password"
    icon={<LockIcon />}
    autoComplete="new-password"
    error={errors.password?.message}
    {...register('password')}
  />
  <FloatingInput
    label="Confirm Password"
    type="password"
    icon={<LockIcon />}
    autoComplete="new-password"
    error={errors.confirmPassword?.message}
    {...register('confirmPassword')}
  />
</div>

<div style={{
  fontSize  : 11,
  color     : '#737373',
  padding   : '0 4px',
  marginTop : -4,
  lineHeight: 1.5,
}}>
  Must be at least 8 characters with one uppercase letter and one number.
</div>

          {/* Notification preferences */}
          <div className="ta-notify-section">
            <div className="ta-notify-header">
              <label className="ta-notify-label">How should we contact you?</label>
              <span className="ta-notify-hint">Pick all that apply</span>
            </div>
            <div className="ta-notify-grid">
              <label className="ta-notify-card">
                <input
                  {...register('notifyEmail')}
                  type="checkbox"
                  className="ta-notify-input"
                />
                <span className="ta-notify-icon">📧</span>
                <span className="ta-notify-name">Email</span>
                <span className="ta-notify-check">
                  <CheckIcon />
                </span>
              </label>

              <label className="ta-notify-card">
                <input
                  {...register('notifySms')}
                  type="checkbox"
                  className="ta-notify-input"
                />
                <span className="ta-notify-icon">📱</span>
                <span className="ta-notify-name">SMS</span>
                <span className="ta-notify-check">
                  <CheckIcon />
                </span>
              </label>

              <label className="ta-notify-card">
                <input
                  {...register('notifyWhatsapp')}
                  type="checkbox"
                  className="ta-notify-input"
                />
                <span className="ta-notify-icon">💬</span>
                <span className="ta-notify-name">WhatsApp</span>
                <span className="ta-notify-check">
                  <CheckIcon />
                </span>
              </label>
            </div>
          </div>

          {/* Approval notice */}
          <div className="ta-notice">
            <div className="ta-notice-icon">ℹ</div>
            <div className="ta-notice-body">
              <strong>Account approval required</strong>
              <p>
                After registration, {centerName} admin will review your
                account. You&apos;ll receive a temporary password by email
                once approved.
              </p>
            </div>
          </div>

          <div className="auth-button-row">
            <button
              type="button"
              className="auth-btn-secondary"
              onClick={() => setStep(1)}
              disabled={isLoading}
            >
              ← Back
            </button>
            <PrimaryButton
              type="submit"
              loading={isLoading}
              disabled={usernameStatus === 'taken' || usernameStatus === 'checking'}
              style={{ background: primaryColor }}
            >
              Create Account
            </PrimaryButton>
          </div>
        </form>
      )}

      <p className="auth-footer-text">
        Already a member?{' '}
        <Link
        to="/tenant-auth/login"
         className="auth-link"
         >
          Sign in
        </Link>
      </p>
    </TenantAuthLayout>
  )
}

export default TenantRegister