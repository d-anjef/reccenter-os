import asyncHandler    from '../../utils/asyncHandler.js'
import ApiResponse     from '../../utils/ApiResponse.js'
import * as userService from './user.service.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'
import ApiError        from '../../utils/ApiError.js'

export const getAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.getAllUsers(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Users retrieved', result))
})

export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'User retrieved', user))
})

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.tenant._id, req.body)
  res.status(200).json(new ApiResponse(200, 'User updated', user))
})

export const deactivateUser = asyncHandler(async (req, res) => {
  const result = await userService.deactivateUser(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.getMyProfile(req.user._id)
  res.status(200).json(new ApiResponse(200, 'Profile retrieved', user))
})

export const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateMyProfile(req.user._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Profile updated', user))
})

export const uploadProfilePhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided')

  const result = await uploadBufferToCloudinary(
    req.file.buffer, 'profiles',
    { public_id: 'profile_' + req.user._id, overwrite: true }
  )

  const user = await userService.updateMyProfile(req.user._id, { profilePhoto: result.secure_url })
  res.status(200).json(new ApiResponse(200, 'Profile photo updated', { profilePhoto: user.profilePhoto }))
})