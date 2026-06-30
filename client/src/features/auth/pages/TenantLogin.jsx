import { useState }          from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm }           from 'react-hook-form'
import { yupResolver }       from '@hookform/resolvers/yup'
import * as yup              from 'yup'
import toast                 from 'react-hot-toast'
import { useAuth }           from '../../../context/AuthContext'
import { useTenant }         from '../../../context/TenantContext'
import { tenantLoginApi }    from '../services/auth.api'
import TenantAuthLayout      from '../components/TenantAuthLayout'
import {
  FloatingInput,
  PrimaryButton,
  Alert,
} from '../components/AuthFormElements'
import { UserIcon, LockIcon } from '../components/AuthIcons'
import '../auth.styles.css'
import '../tenant.auth.styles.css'
import { refreshToken } from '../../../../../server/modules/auth/auth.controller'

const schema = yup.object({
  identifier: yup.string().required('Email, username or phone is required'),
  password  : yup.string().required('Password is required'),
})

const TenantLogin = () => {
  const navigate                      = useNavigate()
  const { login }                     = useAuth()
  const { tenant }                    = useTenant()
  const [isLoading, setIsLoading]     = useState(false)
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
      const response = await tenantLoginApi(data)
      const { accessToken, user } = response.data.data

      login(user, accessToken, refreshToken)
      toast.success('Welcome back, ' + user.name.split(' ')[0] + '!')

      const redirectMap = {
        owner : '/owner/dashboard',
        staff : '/staff/dashboard',
        member: '/member/dashboard',
      }
      navigate(redirectMap[user.role] ?? '/member/dashboard')
    } catch (error) {
      setServerError(error.response?.data?.message ?? 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const primaryColor = tenant?.branding?.primaryColor ?? '#0a0a0a'

  return (
    <TenantAuthLayout pageType="login">
      <h1 className="ta-heading">Welcome back</h1>
      <p className="ta-subheading">
        Sign in to access your bookings and membership.
      </p>

      {serverError?.includes('FIRST_LOGIN') && (
        <Alert>
          Please change your temporary password — choose something strong and unique.
        </Alert>
      )}

      {serverError && !serverError.includes('FIRST_LOGIN') && (
        <Alert>{serverError}</Alert>
      )}

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FloatingInput
          label="Email, username or phone"
          icon={<UserIcon />}
          autoComplete="username"
          autoFocus
          error={errors.identifier?.message}
          {...register('identifier')}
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
          <Link to="/tenant-auth/forgot-password" className="auth-link-subtle">
            Forgot password?
          </Link>
        </div>

        <PrimaryButton
          type="submit"
          loading={isLoading}
          style={{ background: primaryColor }}
        >
          Sign In
        </PrimaryButton>
      </form>

      <p className="auth-footer-text">
        New member?{' '}
        <Link
          to="/tenant-auth/register"
          className="auth-link"
          style={{ color: primaryColor }}
        >
          Create an account
        </Link>
      </p>
    </TenantAuthLayout>
  )
}

export default TenantLogin