// client/src/features/auth/pages/Login.jsx

import { useState }          from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm }           from 'react-hook-form'
import { yupResolver }       from '@hookform/resolvers/yup'
import * as yup              from 'yup'
import toast                 from 'react-hot-toast'
import { useAuth }           from '../../../context/AuthContext'
import { loginApi }          from '../services/auth.api'
import AuthLayout            from '../components/AuthLayout'
import { LoginVisual }       from '../components/AuthVisual'
import {
  FloatingInput,
  PrimaryButton,
  Divider,
  Alert,
} from '../components/AuthFormElements'
import { MailIcon, LockIcon, GoogleIcon } from '../components/AuthIcons'
import '../auth.styles.css'
import { refreshToken } from '../../../../../server/modules/auth/auth.controller'

const schema = yup.object({
  email   : yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().required('Password is required'),
})

const API_BASE        = import.meta.env.VITE_API_URL ?? '/api'
const GOOGLE_AUTH_URL = API_BASE + '/auth/oauth/google'

const Login = () => {
  const navigate                    = useNavigate()
  const { login }                   = useAuth()
  const [isLoading, setIsLoading]   = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (data) => {
    setIsLoading(true)
    setServerError('')

    try {
      const response = await loginApi(data)
      const { accessToken, user, requires2FA, tempToken } = response.data.data

      if (requires2FA) {
        navigate('/auth/verify-2fa', { state: { tempToken } })
        return
      }

      login(user, accessToken, refreshToken)
      toast.success('Welcome back, ' + user.name.split(' ')[0] + '!')

      const redirectMap = {
        superadmin: '/admin/overview',
        owner     : '/owner/dashboard',
      }
      navigate(redirectMap[user.role] ?? '/owner/dashboard')
    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Login failed. Try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout brandPanel={<LoginVisual />}>
      {/* Eyebrow */}
      <div className="auth-eyebrow">Welcome back</div>

      {/* Heading */}
      <h1 className="auth-heading">
        Sign in to your<br />
        <span className="auth-heading-accent">account</span>
      </h1>

      <p className="auth-subheading">
        Enter your credentials to continue managing your center.
      </p>

      {/* Google OAuth */}
      <a href={GOOGLE_AUTH_URL} className="auth-oauth">
        <GoogleIcon />
        <span>Continue with Google</span>
      </a>

      <Divider>or continue with email</Divider>

      {/* Server error */}
      {serverError && <Alert>{serverError}</Alert>}

      {/* Form */}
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

        <FloatingInput
          label="Password"
          type="password"
          icon={<LockIcon />}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="auth-row-between">
          <label className="auth-checkbox">
            <input type="checkbox" />
            <span>Remember me</span>
          </label>
          <Link to="/auth/forgot-password" className="auth-link-subtle">
            Forgot password?
          </Link>
        </div>

        <PrimaryButton type="submit" loading={isLoading}>
          Sign In
        </PrimaryButton>
      </form>

      {/* Footer */}
      <p className="auth-footer-text">
        Don&apos;t have a center yet?{' '}
        <Link to="/auth/register" className="auth-link">
          Register your center
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login