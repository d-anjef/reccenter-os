import asyncHandler     from '../../utils/asyncHandler.js'
import ApiResponse      from '../../utils/ApiResponse.js'
import * as authService from './auth.service.js'

export const registerMember = asyncHandler(async (req, res) => {
  const { name, email, phone, password, dateOfBirth } = req.body
  const result = await authService.registerMember({ name, email, phone, password, dateOfBirth, centerId: req.tenant?._id })
  res.status(201).json(new ApiResponse(201, 'Registration successful. Please verify your email.', result))
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body
  const result = await authService.verifyEmailOtp({ email, otp, centerId: req.tenant?._id })
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const resendOtp = asyncHandler(async (req, res) => {
  const { email, type } = req.body
  const result = await authService.resendOtp(email, type)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const result = await authService.loginUser({ email, password }, res)
  res.status(200).json(new ApiResponse(200, 'Login successful', result))
})

export const refreshToken = asyncHandler(async (req, res) => {
  const result = await authService.refreshAccessToken(req.cookies?.refreshToken, res)
  res.status(200).json(new ApiResponse(200, 'Token refreshed', result))
})

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.token, res)
  res.status(200).json(new ApiResponse(200, 'Logged out successfully', null))
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body
  const token = req.headers.authorization?.split(' ')[1] ?? null
  const result = await authService.resetPassword({ email, otp, newPassword }, token)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const result = await authService.changePassword(req.user._id, { currentPassword, newPassword }, req.token)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const googleOAuthCallback = asyncHandler(async (req, res) => {
  const result = await authService.handleGoogleOAuth(req.user, req.tenant?._id, res)
  res.redirect(process.env.CLIENT_URL + '/auth/oauth-success?token=' + result.accessToken)
})

export const facebookOAuthCallback = asyncHandler(async (req, res) => {
  const result = await authService.handleFacebookOAuth(req.user, req.tenant?._id, res)
  res.redirect(process.env.CLIENT_URL + '/auth/oauth-success?token=' + result.accessToken)
})

export const registerCompany = asyncHandler(async (req, res) => {
  const { ownerName, companyName, email, phone, password, enabledFacilities, address, city } = req.body
  const result = await authService.registerCompany({ ownerName, companyName, email, phone, password, enabledFacilities, address, city })
  res.status(201).json(new ApiResponse(201, result.message, { email: result.email }))
})

export const verifyCompanyEmail = asyncHandler(async (req, res) => {
  const { email, otp, ownerName, companyName, password, phone, enabledFacilities, address, city } = req.body
  const result = await authService.verifyCompanyEmail({ email, otp, ownerName, companyName, password, phone, enabledFacilities, address, city })
  res.status(201).json(new ApiResponse(201, result.message, { centerId: result.centerId, slug: result.slug, ownerEmail: result.ownerEmail }))
})