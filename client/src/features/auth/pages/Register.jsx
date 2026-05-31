// client/src/features/auth/pages/Register.jsx
// Business owner registration only — reccenteros.com

import { useState }           from 'react'
import { Link, useNavigate }  from 'react-router-dom'
import { useForm }            from 'react-hook-form'
import { yupResolver }        from '@hookform/resolvers/yup'
import * as yup               from 'yup'
import toast                  from 'react-hot-toast'
import { registerCompanyApi } from '../services/auth.api'
import {
  MailIcon, LockIcon, UserIcon, PhoneIcon,
  BuildingIcon, MapPinIcon,
  EyeIcon, EyeOffIcon, AlertCircleIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const FACILITIES = [
  { id: 'futsal',   icon: '⚽', name: 'Futsal'   },
  { id: 'gym',      icon: '🏋️', name: 'Gym'      },
  { id: 'swimming', icon: '🏊', name: 'Swimming' },
  { id: 'cardio',   icon: '🏃', name: 'Cardio'   },
  { id: 'zumba',    icon: '💃', name: 'Zumba'    },
]

const schema = yup.object({
  ownerName      : yup.string().min(2, 'Min 2 characters').required('Your name is required'),
  companyName    : yup.string().min(2, 'Min 2 characters').required('Center name is required'),
  email          : yup.string().email('Enter a valid email').required('Email is required'),
  phone          : yup.string().optional(),
  password       : yup.string().min(8, 'Minimum 8 characters').required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
  address        : yup.string().optional(),
  city           : yup.string().optional(),
})

const Register = () => {
  const navigate = useNavigate()

  const [showPassword, setShowPassword]             = useState(false)
  const [isLoading, setIsLoading]                   = useState(false)
  const [serverError, setServerError]               = useState('')
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [facilityError, setFacilityError]           = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  })

  const toggleFacility = (id) => {
    setFacilityError('')
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  const onSubmit = async (data) => {
    if (selectedFacilities.length === 0) {
      setFacilityError('Select at least one facility')
      return
    }

    setIsLoading(true)
    setServerError('')

    try {
      await registerCompanyApi({
        ownerName        : data.ownerName,
        companyName      : data.companyName,
        email            : data.email,
        phone            : data.phone,
        password         : data.password,
        enabledFacilities: selectedFacilities,
        address          : data.address,
        city             : data.city,
      })

      toast.success('Verification OTP sent to your email!')
      navigate('/auth/verify-email', {
        state: {
          email    : data.email,
          type     : 'company_verification',
          formData : { ...data, enabledFacilities: selectedFacilities },
          isCompany: true,
        },
      })

    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">

      {/* ── Left Hero Panel ──────────────────────────────────────────── */}
      <div className="auth-hero">

        {/* Floating orb */}
        <div className="auth-hero-orb-mid" />

        {/* Brand */}
        <div className="auth-hero-brand">
          <div className="auth-hero-brand-icon">🏋️</div>
          <div className="auth-hero-brand-name">RecCenterOS</div>
        </div>

        {/* Main body */}
        <div className="auth-hero-content">
          <div className="auth-hero-badge">
            <div className="auth-hero-badge-dot" />
            Business registration
          </div>

          <h1>
            Launch your<br />
            center <span>in minutes</span>
          </h1>

          <p>
            Register your recreational center and get a complete
            management platform set up automatically.
          </p>

          <div className="auth-hero-features">
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">⚡</div>
              <span className="auth-hero-feature-text">Auto-generated staff accounts</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">💳</div>
              <span className="auth-hero-feature-text">Esewa &amp; Khalti payments ready</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">📊</div>
              <span className="auth-hero-feature-text">Revenue &amp; utilization reports</span>
            </div>
            <div className="auth-hero-feature">
              <div className="auth-hero-feature-icon">🌐</div>
              <span className="auth-hero-feature-text">Custom subdomain instantly</span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="auth-hero-stats">
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">500+</div>
            <div className="auth-hero-stat-label">Centers</div>
          </div>
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">Free</div>
            <div className="auth-hero-stat-label">To start</div>
          </div>
          <div className="auth-hero-stat">
            <div className="auth-hero-stat-num">5 min</div>
            <div className="auth-hero-stat-label">Setup</div>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ─────────────────────────────────────────── */}
      <div className="auth-form-panel">
        <div className="auth-card auth-card-wide">

          <div className="auth-brand">
            <div className="auth-brand-icon">🏋️</div>
            <div className="auth-brand-name">RecCenterOS</div>
          </div>

          <h1 className="auth-heading">Register your center ✨</h1>
          <p className="auth-subheading">
            Set up your recreational center in a few quick steps
          </p>

          {serverError && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

            {/* Owner Name + Center Name */}
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">Your Name</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><UserIcon /></span>
                  <input
                    {...register('ownerName')}
                    type="text"
                    placeholder="Ram Sharma"
                    className={'auth-input' + (errors.ownerName ? ' has-error' : '')}
                    autoFocus
                  />
                </div>
                {errors.ownerName && (
                  <span className="auth-field-error">
                    <AlertCircleIcon />{errors.ownerName.message}
                  </span>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-label">Center Name</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><BuildingIcon /></span>
                  <input
                    {...register('companyName')}
                    type="text"
                    placeholder="Peak Fitness Center"
                    className={'auth-input' + (errors.companyName ? ' has-error' : '')}
                  />
                </div>
                {errors.companyName && (
                  <span className="auth-field-error">
                    <AlertCircleIcon />{errors.companyName.message}
                  </span>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><MailIcon /></span>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="ram@gmail.com"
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

            {/* Phone + City */}
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">
                  Phone
                  <span className="auth-label-optional">Optional</span>
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><PhoneIcon /></span>
                  <input
                    {...register('phone')}
                    type="tel"
                    placeholder="+977 98XXXXXXXX"
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">
                  City
                  <span className="auth-label-optional">Optional</span>
                </label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><MapPinIcon /></span>
                  <input
                    {...register('city')}
                    type="text"
                    placeholder="Kathmandu"
                    className="auth-input"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="auth-field">
              <label className="auth-label">
                Address
                <span className="auth-label-optional">Optional</span>
              </label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><MapPinIcon /></span>
                <input
                  {...register('address')}
                  type="text"
                  placeholder="Thamel, Kathmandu"
                  className="auth-input"
                />
              </div>
            </div>

            {/* Password row */}
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 8 characters"
                    className={'auth-input' + (errors.password ? ' has-error' : '')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-field-error">
                    <AlertCircleIcon />{errors.password.message}
                  </span>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-label">Confirm Password</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    {...register('confirmPassword')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-enter password"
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
            </div>

            {/* Facility Selector */}
            <div className="auth-field">
              <label className="facility-section-label">
                Select your facilities
                <span className="auth-label-required">*</span>
              </label>
              <div className="facility-grid">
                {FACILITIES.map((f) => (
                  <div
                    key={f.id}
                    className={'facility-option' + (selectedFacilities.includes(f.id) ? ' selected' : '')}
                    onClick={() => toggleFacility(f.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && toggleFacility(f.id)}
                    aria-pressed={selectedFacilities.includes(f.id)}
                  >
                    <div className="facility-option-icon">{f.icon}</div>
                    <div className="facility-option-name">{f.name}</div>
                  </div>
                ))}
              </div>
              {facilityError && (
                <span className="auth-field-error" style={{ marginTop: '6px' }}>
                  <AlertCircleIcon />{facilityError}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={isLoading}
            >
              {isLoading && <span className="auth-spinner" />}
              {isLoading ? 'Registering...' : 'Register Center'}
            </button>

          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/auth/login" className="auth-footer-link">Sign in</Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Register