import axiosInstance from '../../../services/axiosInstance'

export const registerMemberApi = (data) =>
  axiosInstance.post('/auth/register', data)

export const verifyEmailApi = (data) =>
  axiosInstance.post('/auth/verify-email', data)

export const resendOtpApi = (data) =>
  axiosInstance.post('/auth/resend-otp', data)

export const loginApi = (data) =>
  axiosInstance.post('/auth/login', data)

export const logoutApi = () =>
  axiosInstance.post('/auth/logout')

export const forgotPasswordApi = (data) =>
  axiosInstance.post('/auth/forgot-password', data)

export const resetPasswordApi = (data) =>
  axiosInstance.post('/auth/reset-password', data)

export const changePasswordApi = (data) =>
  axiosInstance.post('/auth/change-password', data)

export const registerCompanyApi = (data) =>
  axiosInstance.post('/auth/company-register', data)

export const verifyCompanyEmailApi = (data) =>
  axiosInstance.post('/auth/verify-company-email', data)

export const refreshTokenApi = () =>
  axiosInstance.post('/auth/refresh-token')