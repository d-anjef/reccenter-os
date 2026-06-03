import asyncHandler    from '../../utils/asyncHandler.js'
import ApiResponse     from '../../utils/ApiResponse.js'
import ApiError        from '../../utils/ApiError.js'
import * as userService from './user.service.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'

// ─── Helper — resolves centerId from tenant or user ──────────────────────────
const resolveCenterId = (req) => req.tenant?._id ?? req.user?.centerId

// ─── Own profile ──────────────────────────────────────────────────────────────

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.getMe(req.user._id)
  res.status(200).json(new ApiResponse(200, 'Profile retrieved', user))
})

export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Profile updated', user))
})

export const uploadProfilePhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided')

  const result = await uploadBufferToCloudinary(
    req.file.buffer, 'profiles',
    { public_id: 'profile_' + req.user._id, overwrite: true }
  )

  const user = await userService.updateProfile(req.user._id, { profilePhoto: result.secure_url })
  res.status(200).json(new ApiResponse(200, 'Profile photo updated', { profilePhoto: user.profilePhoto }))
})

// ─── Owner / Staff / Admin ────────────────────────────────────────────────────

export const getAllUsers = asyncHandler(async (req, res) => {
  const { role } = req.query

  const result = role === 'staff'
    ? await userService.getCenterStaff(resolveCenterId(req), req.query)
    : await userService.getCenterMembers(resolveCenterId(req), req.query)

  res.status(200).json(new ApiResponse(200, 'Users retrieved', result))
})

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id, resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, 'User retrieved', user))
})

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.params.id, req.body)
  res.status(200).json(new ApiResponse(200, 'User updated', user))
})

export const deactivateUser = asyncHandler(async (req, res) => {
  const result = await userService.deactivateUser(req.params.id, resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const reactivateUser = asyncHandler(async (req, res) => {
  const result = await userService.reactivateUser(req.params.id, resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, result.message, null))
})

// ─── Pending Approvals (owner/admin) ──────────────────────────────────────────

export const getPendingApprovals = asyncHandler(async (req, res) => {
  const result = await userService.getPendingApprovals(resolveCenterId(req), req.query)
  res.status(200).json(new ApiResponse(200, 'Pending approvals retrieved', result))
})

// ─── Lookup member for check-in (staff/owner) ────────────────────────────────
export const lookupMemberForCheckIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  if (!centerId) {
    throw new ApiError(400, 'Center context required')
  }

  const member = await userService.lookupMember(req.params.memberId, centerId)
  res.status(200).json(new ApiResponse(200, 'Member found', member))
})