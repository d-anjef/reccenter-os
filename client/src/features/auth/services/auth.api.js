// client/src/features/auth/services/auth.api.js

import axiosInstance from '../../../services/axiosInstance'

// ─── Owner / SuperAdmin Auth ──────────────────────────────────────────────────

export const loginApi = (data) =>
  axiosInstance.post('/auth/login', data)

export const registerCompanyApi = (data) =>
  axiosInstance.post('/auth/company-register', data)

export const verifyCompanyEmailApi = (data) =>
  axiosInstance.post('/auth/verify-company-email', data)

export const forgotPasswordApi = (data) =>
  axiosInstance.post('/auth/forgot-password', data)

export const resetPasswordApi = (data) =>
  axiosInstance.post('/auth/reset-password', data)

export const changePasswordApi = (data) =>
  axiosInstance.post('/auth/change-password', data)

export const refreshTokenApi = () =>
  axiosInstance.post('/auth/refresh-token')

export const logoutApi = () =>
  axiosInstance.post('/auth/logout')

// ─── Tenant Auth (Member + Staff) ────────────────────────────────────────────

export const tenantLoginApi = (data) =>
  axiosInstance.post('/auth/tenant/login', data)

export const tenantRegisterApi = (data) =>
  axiosInstance.post('/auth/tenant/register', data)

export const verifyMemberEmailApi = (data) =>
  axiosInstance.post('/auth/verify-email', data)

export const resendOtpApi = (data) =>
  axiosInstance.post('/auth/resend-otp', data)

export const checkUsernameApi = (username) =>
  axiosInstance.get('/auth/check-username', { params: { username } })

export const tenantForgotPasswordApi = (data) =>
  axiosInstance.post('/auth/tenant/forgot-password', data)

export const tenantResetPasswordApi = (data) =>
  axiosInstance.post('/auth/tenant/reset-password', data)
// ─── Aliases (used by older page components) ──────────────────────────────────
export const verifyEmailApi = verifyMemberEmailApi