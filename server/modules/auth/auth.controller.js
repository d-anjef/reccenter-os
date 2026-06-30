import asyncHandler     from '../../utils/asyncHandler.js'
import ApiResponse      from '../../utils/ApiResponse.js'
import ApiError         from '../../utils/ApiError.js'
import * as authService from './auth.service.js'

// ─── Owner + SuperAdmin ───────────────────────────────────────────────────────

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const result = await authService.loginUser({ email, password }, res)
  res.status(200).json(new ApiResponse(200, 'Login successful', result))
})

export const registerCompany = asyncHandler(async (req, res) => {
  const { ownerName, companyName, email, phone, password, enabledFacilities, address, city } = req.body
  const result = await authService.registerCompany({
    ownerName, companyName, email, phone, password, enabledFacilities, address, city,
  })
  res.status(201).json(new ApiResponse(201, result.message, { email: result.email }))
})

export const verifyCompanyEmail = asyncHandler(async (req, res) => {
  const { email, otp, ownerName, companyName, password, phone, enabledFacilities, address, city } = req.body
  const result = await authService.verifyCompanyEmail({
    email, otp, ownerName, companyName, password, phone, enabledFacilities, address, city,
  })
  res.status(201).json(new ApiResponse(201, result.message, {
    centerId : result.centerId,
    slug     : result.slug,
    subdomain: result.subdomain,
  }))
})

export const refreshToken = asyncHandler(async (req, res) => {
  const refreshTokenValue = req.cookies?.refreshToken
    ?? req.headers['x-refresh-token']
    ?? req.body?.refreshToken

  const result = await authService.refreshAccessToken(refreshTokenValue, res)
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
  const token  = req.headers.authorization?.split(' ')[1] ?? null
  const result = await authService.resetPassword({ email, otp, newPassword }, token)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body
  const result = await authService.changePassword(
    req.user._id, { currentPassword, newPassword }, req.token
  )
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const googleOAuthCallback = asyncHandler(async (req, res) => {
  const result = await authService.handleGoogleOAuth(req.user, res)
  res.redirect(process.env.CLIENT_URL + '/auth/oauth-success?token=' + result.accessToken)
})

// ─── Tenant (Member + Staff) ──────────────────────────────────────────────────
// These routes only ever hit slug.reccenteros.xyz
// req.tenant is always set here — but guard anyway

export const tenantLogin = asyncHandler(async (req, res) => {
  if (!req.tenant?._id) throw new ApiError(400, 'Tenant context required')
  const { identifier, password } = req.body
  const result = await authService.tenantLogin(
    { identifier, password },
    req.tenant._id,
    res
  )
  res.status(200).json(new ApiResponse(200, 'Login successful', result))
})

export const tenantRegisterMember = asyncHandler(async (req, res) => {
  if (!req.tenant?._id) throw new ApiError(400, 'Tenant context required')
  const { name, email, phone, dateOfBirth, username, password, notificationPrefs } = req.body
  const result = await authService.tenantRegisterMember({
    name, email, phone, dateOfBirth, username, password, notificationPrefs,
    centerId: req.tenant._id,
  })
  res.status(201).json(
    new ApiResponse(201, 'Registration submitted. Please verify your email.', result)
  )
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body
  const result = await authService.verifyMemberEmail({
    email, otp, centerId: req.tenant?._id,
  })
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const resendOtp = asyncHandler(async (req, res) => {
  const { email, type } = req.body
  const result = await authService.resendOtp(email, type, req.tenant?._id)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const checkUsername = asyncHandler(async (req, res) => {
  if (!req.tenant?._id) throw new ApiError(400, 'Tenant context required')
  const { username } = req.query
  const result = await authService.checkUsernameAvailability(username, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Username is available', result))
})

// ─── Member Approval ──────────────────────────────────────────────────────────

export const approveMember = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id ?? req.user?.centerId
  if (!centerId) throw new ApiError(400, 'Center context required')
  const result = await authService.approveMember(
    req.params.memberId, req.user._id, centerId
  )
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const rejectMember = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id ?? req.user?.centerId
  if (!centerId) throw new ApiError(400, 'Center context required')
  const result = await authService.rejectMember(
    req.params.memberId, req.body.reason, req.user._id, centerId
  )
  res.status(200).json(new ApiResponse(200, result.message, null))
})

// ─── Regenerate Staff (owner only) ────────────────────────────────────────────

export const regenerateStaff = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id ?? req.user?.centerId
  if (!centerId) throw new ApiError(400, 'Center context required')
  const result = await authService.regenerateStaffAccounts(centerId)
  res.status(200).json(new ApiResponse(200, result.message, result))
})