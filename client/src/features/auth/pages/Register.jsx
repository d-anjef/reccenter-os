import { useState }                         from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm }                           from 'react-hook-form'
import { yupResolver }                       from '@hookform/resolvers/yup'
import * as yup                              from 'yup'
import toast                                 from 'react-hot-toast'
import { registerMemberApi, registerCompanyApi } from '../services/auth.api'
import {
  MailIcon, LockIcon, UserIcon, PhoneIcon,
  CalendarIcon, BuildingIcon, MapPinIcon,
  EyeIcon, EyeOffIcon, AlertCircleIcon,
  GoogleIcon, FacebookIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const FACILITIES = [
  { id: 'futsal',   icon: '⚽', name: 'Futsal'   },
  { id: 'gym',      icon: '🏋️', name: 'Gym'      },
  { id: 'swimming', icon: '🏊', name: 'Swimming' },
  { id: 'cardio',   icon: '🏃', name: 'Cardio'   },
  { id: 'zumba',    icon: '💃', name: 'Zumba'    },
]

const API_BASE          = import.meta.env.VITE_API_URL ?? '/api'
const GOOGLE_AUTH_URL   = API_BASE + '/auth/oauth/google'
const FACEBOOK_AUTH_URL = API_BASE + '/auth/oauth/facebook'

const memberSchema = yup.object({
  name           : yup.string().min(2, 'Min 2 characters').max(60).required('Name is required'),
  email          : yup.string().email('Enter a valid email').required('Email is required'),
  phone          : yup.string().optional(),
  dateOfBirth    : yup.string().required('Date of birth is required'),
  password       : yup.string().min(8, 'Minimum 8 characters').required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords do not match')
    .required('Please confirm your password'),
})

const companySchema = yup.object({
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
  const navigate       = useNavigate()
  const [searchParams] = useSearchParams()
  const isCompany      = searchParams.get('type') === 'company'

  const [showPassword, setShowPassword]             = useState(false)
  const [isLoading, setIsLoading]                   = useState(false)
  const [serverError, setServerError]               = useState('')
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [facilityError, setFacilityError]           = useState('')

  const {
    register: reg,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(isCompany ? companySchema : memberSchema),
  })

  const toggleFacility = (id) => {
    setFacilityError('')
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  const onSubmit = async (data) => {
    if (isCompany && selectedFacilities.length === 0) {
      setFacilityError('Select at least one facility')
      return
    }

    setIsLoading(true)
    setServerError('')

    try {
      if (isCompany) {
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
            email     : data.email,
            type      : 'company_verification',
            formData  : { ...data, enabledFacilities: selectedFacilities },
            isCompany : true,
          },
        })
      } else {
        await registerMemberApi({
          name       : data.name,
          email      : data.email,
          phone      : data.phone,
          dateOfBirth: data.dateOfBirth,
          password   : data.password,
        })

        toast.success('Verification OTP sent!')
        navigate('/auth/verify-email', {
          state: { email: data.email, type: 'email_verification' },
        })
      }
    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">

      {/* ── Hero Panel ──────────────────────────────────────────────────────── */}
      <div className="auth-hero">
        <div className="auth-hero-content">
          <div className="auth-hero-badge">
            {isCompany ? '🏢 Business Registration' : '🎉 Join RecCenter'}
          </div>
          <h1>
            {isCompany
              ? 'Launch your center\nin minutes'
              : 'Start your\nfitness journey\ntoday'}
          </h1>
          <p>
            {isCompany
              ? 'Register your recreational center and get a complete management platform — booking, payments, staff, attendance — all set up automatically.'
              : 'Join your local recreational center. Book facilities, track attendance, manage memberships — all from one account.'}
          </p>
          <div className="auth-hero-features">
            {isCompany ? (
              <>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">⚡</div>
                  <span className="auth-hero-feature-text">Auto-generated staff accounts</span>
                </div>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">💳</div>
                  <span className="auth-hero-feature-text">Esewa & Khalti payments ready</span>
                </div>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">📊</div>
                  <span className="auth-hero-feature-text">Revenue & utilization reports</span>
                </div>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">🌐</div>
                  <span className="auth-hero-feature-text">Custom domain & white-label</span>
                </div>
              </>
            ) : (
              <>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">📱</div>
                  <span className="auth-hero-feature-text">Instant QR code for check-in</span>
                </div>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">📅</div>
                  <span className="auth-hero-feature-text">Real-time slot availability</span>
                </div>
                <div className="auth-hero-feature">
                  <div className="auth-hero-feature-icon">🏆</div>
                  <span className="auth-hero-feature-text">Track your sessions & progress</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Form Panel ──────────────────────────────────────────────────────── */}
      <div className="auth-form-panel">
        <div className={'auth-card' + (isCompany ? ' auth-card-wide' : '')}>

          <div className="auth-brand">
            <div className="auth-brand-icon">🏋️</div>
            <div className="auth-brand-name">RecCenter</div>
          </div>

          <h1 className="auth-heading">
            {isCompany ? 'Register your center' : 'Create your account'}
          </h1>
          <p className="auth-subheading">
            {isCompany
              ? 'Set up your recreational center in a few steps'
              : 'Fill in your details to get started'}
          </p>

          {/* OAuth — member only */}
          {!isCompany && (
            <>
              <div className="auth-oauth-row">
                <a href={GOOGLE_AUTH_URL} className="auth-oauth-btn">
                  <span className="auth-oauth-icon"><GoogleIcon /></span>
                  Google
                </a>
                <a href={FACEBOOK_AUTH_URL} className="auth-oauth-btn">
                  <span className="auth-oauth-icon"><FacebookIcon /></span>
                  Facebook
                </a>
              </div>

              <div className="auth-divider">
                <div className="auth-divider-line" />
                <span className="auth-divider-text">or register with email</span>
                <div className="auth-divider-line" />
              </div>
            </>
          )}

          {/* Server error */}
          {serverError && (
            <div className="auth-alert auth-alert-error" style={{ marginBottom: '20px' }}>
              <span className="auth-alert-icon"><AlertCircleIcon /></span>
              {serverError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>

            {/* ── Member Fields ──────────────────────────────────────────────── */}
            {!isCompany && (
              <>
                {/* Name */}
                <div className="auth-field">
                  <label className="auth-label">Full Name</label>
                  <div className="auth-input-wrapper">
                    <span className="auth-input-icon"><UserIcon /></span>
                    <input
                      {...reg('name')}
                      type="text"
                      placeholder="John Doe"
                      className={'auth-input' + (errors.name ? ' has-error' : '')}
                      autoFocus
                    />
                  </div>
                  {errors.name && (
                    <span className="auth-field-error"><AlertCircleIcon />{errors.name.message}</span>
                  )}
                </div>

                {/* DOB */}
                <div className="auth-field">
                  <label className="auth-label">Date of Birth</label>
                  <div className="auth-input-wrapper">
                    <span className="auth-input-icon"><CalendarIcon /></span>
                    <input
                      {...reg('dateOfBirth')}
                      type="date"
                      className={'auth-input' + (errors.dateOfBirth ? ' has-error' : '')}
                    />
                  </div>
                  {errors.dateOfBirth && (
                    <span className="auth-field-error"><AlertCircleIcon />{errors.dateOfBirth.message}</span>
                  )}
                </div>
              </>
            )}

            {/* ── Company Fields ─────────────────────────────────────────────── */}
            {isCompany && (
              <>
                <div className="auth-field-row">
                  <div className="auth-field">
                    <label className="auth-label">Your Name</label>
                    <div className="auth-input-wrapper">
                      <span className="auth-input-icon"><UserIcon /></span>
                      <input
                        {...reg('ownerName')}
                        type="text"
                        placeholder="Ram Sharma"
                        className={'auth-input' + (errors.ownerName ? ' has-error' : '')}
                        autoFocus
                      />
                    </div>
                    {errors.ownerName && (
                      <span className="auth-field-error"><AlertCircleIcon />{errors.ownerName.message}</span>
                    )}
                  </div>

                  <div className="auth-field">
                    <label className="auth-label">Center Name</label>
                    <div className="auth-input-wrapper">
                      <span className="auth-input-icon"><BuildingIcon /></span>
                      <input
                        {...reg('companyName')}
                        type="text"
                        placeholder="Peak Fitness Center"
                        className={'auth-input' + (errors.companyName ? ' has-error' : '')}
                      />
                    </div>
                    {errors.companyName && (
                      <span className="auth-field-error"><AlertCircleIcon />{errors.companyName.message}</span>
                    )}
                  </div>
                </div>

                <div className="auth-field-row">
                  <div className="auth-field">
                    <label className="auth-label">
                      Address
                      <span className="auth-label-optional">Optional</span>
                    </label>
                    <div className="auth-input-wrapper">
                      <span className="auth-input-icon"><MapPinIcon /></span>
                      <input
                        {...reg('address')}
                        type="text"
                        placeholder="Thamel, Kathmandu"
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
                        {...reg('city')}
                        type="text"
                        placeholder="Kathmandu"
                        className="auth-input"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── Shared Fields ──────────────────────────────────────────────── */}

            {/* Email */}
            <div className="auth-field">
              <label className="auth-label">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><MailIcon /></span>
                <input
                  {...reg('email')}
                  type="email"
                  placeholder="you@example.com"
                  className={'auth-input' + (errors.email ? ' has-error' : '')}
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <span className="auth-field-error"><AlertCircleIcon />{errors.email.message}</span>
              )}
            </div>

            {/* Phone */}
            <div className="auth-field">
              <label className="auth-label">
                Phone Number
                <span className="auth-label-optional">Optional</span>
              </label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon"><PhoneIcon /></span>
                <input
                  {...reg('phone')}
                  type="tel"
                  placeholder="+977 98XXXXXXXX"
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
                    {...reg('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 8 characters"
                    className={'auth-input' + (errors.password ? ' has-error' : '')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-field-error"><AlertCircleIcon />{errors.password.message}</span>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-label">Confirm Password</label>
                <div className="auth-input-wrapper">
                  <span className="auth-input-icon"><LockIcon /></span>
                  <input
                    {...reg('confirmPassword')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Re-enter password"
                    className={'auth-input' + (errors.confirmPassword ? ' has-error' : '')}
                    autoComplete="new-password"
                  />
                </div>
                {errors.confirmPassword && (
                  <span className="auth-field-error"><AlertCircleIcon />{errors.confirmPassword.message}</span>
                )}
              </div>
            </div>

            {/* ── Facility Selector (company only) ───────────────────────────── */}
            {isCompany && (
              <div className="auth-field">
                <label className="facility-section-label">
                  Select your facilities
                </label>
                <div className="facility-grid">
                  {FACILITIES.map((f) => (
                    <div
                      key={f.id}
                      className={'facility-option' + (selectedFacilities.includes(f.id) ? ' selected' : '')}
                      onClick={() => toggleFacility(f.id)}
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
            )}

            {/* Submit */}
            <button
              type="submit"
              className="auth-btn auth-btn-primary"
              disabled={isLoading}
            >
              {isLoading && <span className="auth-spinner" />}
              {isLoading
                ? 'Creating account...'
                : isCompany
                  ? 'Register Center'
                  : 'Create Account'}
            </button>

          </form>

          {/* Footer links */}
          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/auth/login" className="auth-footer-link">Sign in</Link>
          </div>

          {!isCompany && (
            <div className="auth-extra-link">
              Registering a business?{' '}
              <Link to="/auth/register?type=company" className="auth-footer-link">
                Register your center
              </Link>
            </div>
          )}

          {isCompany && (
            <div className="auth-extra-link">
              Joining as a member?{' '}
              <Link to="/auth/register" className="auth-footer-link">
                Create member account
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default Register