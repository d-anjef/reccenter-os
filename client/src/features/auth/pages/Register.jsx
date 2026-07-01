// client/src/features/auth/pages/Register.jsx

import { useState }           from 'react'
import { Link, useNavigate }  from 'react-router-dom'
import { useForm }            from 'react-hook-form'
import { yupResolver }        from '@hookform/resolvers/yup'
import * as yup               from 'yup'
import toast                  from 'react-hot-toast'
import { registerCompanyApi } from '../services/auth.api'
import AuthLayout             from '../components/AuthLayout'
import { RegisterVisual }     from '../components/AuthVisual'
import {
  FloatingInput,
  PrimaryButton,
  Alert,
} from '../components/AuthFormElements'
import {
  MailIcon, LockIcon, UserIcon, PhoneIcon,
  BuildingIcon, MapPinIcon,
} from '../components/AuthIcons'
import '../auth.styles.css'

const FACILITIES = [
  { id: 'futsal',   icon: '⚽', name: 'Courts'   },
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

  const [isLoading, setIsLoading]                   = useState(false)
  const [serverError, setServerError]               = useState('')
  const [selectedFacilities, setSelectedFacilities] = useState([])
  const [facilityError, setFacilityError]           = useState('')
  const [step, setStep]                             = useState(1)

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
  })

  const toggleFacility = (id) => {
    setFacilityError('')
    setSelectedFacilities((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  // Step 1 → 2 — validate step 1 fields first
  const handleNext = async () => {
    const valid = await trigger([
      'ownerName',
      'companyName',
      'email',
      'phone',
      'city',
      'address',
    ])
    if (valid) setStep(2)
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
    <AuthLayout brandPanel={<RegisterVisual />}>
      {/* Eyebrow + Step indicator */}
      <div className="auth-eyebrow-row">
        <div className="auth-eyebrow">Register your center</div>
        <div className="auth-step-pill">Step {step} of 2</div>
      </div>

      {/* Heading */}
      <h1 className="auth-heading">
        Start your<br />
        <span className="auth-heading-accent">14-day free trial</span>
      </h1>

      <p className="auth-subheading">
        {step === 1
          ? 'Tell us about you and your center.'
          : 'Set a secure password and pick your facilities.'}
      </p>

      {/* Progress bar */}
      <div className="auth-progress">
        <div className={`auth-progress-step ${step >= 1 ? 'active' : ''}`}>
          <div className="auth-progress-dot">1</div>
          <span className="auth-progress-label">Your details</span>
        </div>
        <div className={`auth-progress-line ${step >= 2 ? 'active' : ''}`} />
        <div className={`auth-progress-step ${step >= 2 ? 'active' : ''}`}>
          <div className="auth-progress-dot">2</div>
          <span className="auth-progress-label">Secure &amp; setup</span>
        </div>
      </div>

      {/* Server error */}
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
          <div className="auth-grid-2">
            <FloatingInput
              label="Your name"
              icon={<UserIcon />}
              autoFocus
              autoComplete="name"
              error={errors.ownerName?.message}
              {...register('ownerName')}
            />
            <FloatingInput
              label="Center name"
              icon={<BuildingIcon />}
              error={errors.companyName?.message}
              {...register('companyName')}
            />
          </div>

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
              label="Phone (optional)"
              type="tel"
              icon={<PhoneIcon />}
              autoComplete="tel"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <FloatingInput
              label="City (optional)"
              icon={<MapPinIcon />}
              autoComplete="address-level2"
              error={errors.city?.message}
              {...register('city')}
            />
          </div>

          <FloatingInput
            label="Address (optional)"
            icon={<MapPinIcon />}
            autoComplete="street-address"
            error={errors.address?.message}
            {...register('address')}
          />

          <PrimaryButton type="submit">
            Continue →
          </PrimaryButton>
        </form>
      )}

      {/* ─── STEP 2 ─── */}
      {step === 2 && (
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="auth-grid-2">
            <FloatingInput
              label="Password"
              type="password"
              icon={<LockIcon />}
              autoComplete="new-password"
              autoFocus
              error={errors.password?.message}
              {...register('password')}
            />
            <FloatingInput
              label="Confirm password"
              type="password"
              icon={<LockIcon />}
              autoComplete="new-password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>

          {/* Facility Picker */}
          <div className="auth-facility-section">
            <div className="auth-facility-header">
              <label className="auth-facility-label">
                Select your facilities
                <span className="auth-required">*</span>
              </label>
              <span className="auth-facility-count">
                {selectedFacilities.length} selected
              </span>
            </div>

            <div className="auth-facility-grid">
              {FACILITIES.map((f) => {
                const selected = selectedFacilities.includes(f.id)
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`auth-facility-card ${selected ? 'selected' : ''}`}
                    onClick={() => toggleFacility(f.id)}
                    aria-pressed={selected}
                  >
                    <span className="auth-facility-icon">{f.icon}</span>
                    <span className="auth-facility-name">{f.name}</span>
                    {selected && <span className="auth-facility-check">✓</span>}
                  </button>
                )
              })}
            </div>

            {facilityError && (
              <span className="fi-error-text" style={{ marginTop: 6 }}>
                {facilityError}
              </span>
            )}
          </div>

          {/* Terms */}
          <p className="auth-terms-note">
            By registering, you agree to our{' '}
            <a href="https://reccenteros.xyz/terms" target="_blank" rel="noreferrer" className="auth-link">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="https://reccenteros.xyz/privacy" target="_blank" rel="noreferrer" className="auth-link">
              Privacy Policy
            </a>
            .
          </p>

          {/* Action buttons */}
          <div className="auth-button-row">
            <button
              type="button"
              className="auth-btn-secondary"
              onClick={() => setStep(1)}
              disabled={isLoading}
            >
              ← Back
            </button>
            <PrimaryButton type="submit" loading={isLoading}>
              Create my center
            </PrimaryButton>
          </div>
        </form>
      )}

      {/* Footer */}
      <p className="auth-footer-text">
        Already have an account?{' '}
        <Link to="/auth/login" className="auth-link">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Register