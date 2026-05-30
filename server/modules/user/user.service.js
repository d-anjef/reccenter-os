import User     from './user.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN / OWNER — All Users
// ─────────────────────────────────────────────────────────────────────────────

export const getAllUsers = async (centerId, query) => {
  const filter = { centerId }

  if (query.role)     filter.role     = query.role
  if (query.isActive !== undefined) {
    filter.isActive = query.isActive === 'true' || query.isActive === true
  }

  if (query.search) {
    filter.$or = [
      { name : { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { phone: { $regex: query.search, $options: 'i' } },
    ]
  }

  const totalCount            = await User.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const users = await User.find(filter)
    .select('-password -refreshTokenHash -twoFactor')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { users, meta }
}

export const getUserById = async (userId, centerId) => {
  const user = await User.findOne({ _id: userId, centerId })
    .select('-password -refreshTokenHash -twoFactor')
    .lean()

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

export const updateUser = async (userId, centerId, updates) => {
  const allowedUpdates = [
    'name', 'phone', 'profilePhoto', 'dateOfBirth',
    'emergencyContact', 'notificationPrefs', 'isActive',
    'facilityScope',
  ]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  const user = await User.findOneAndUpdate(
    { _id: userId, centerId },
    filteredUpdates,
    { new: true }
  ).select('-password -refreshTokenHash -twoFactor')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

export const deactivateUser = async (userId, centerId) => {
  const user = await User.findOne({ _id: userId, centerId })
  if (!user) throw new ApiError(404, 'User not found')

  if (user.role === 'owner') {
    throw new ApiError(403, 'Cannot deactivate center owner')
  }

  user.isActive = false
  await user.save()

  return { message: 'User deactivated successfully' }
}

// ─────────────────────────────────────────────────────────────────────────────
// SELF — Profile
// ─────────────────────────────────────────────────────────────────────────────

export const getMyProfile = async (userId) => {
  const user = await User.findById(userId)
    .select('-password -refreshTokenHash -twoFactor')
    .lean()

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

export const updateMyProfile = async (userId, updates) => {
  const allowedUpdates = [
    'name', 'phone', 'profilePhoto', 'dateOfBirth',
    'emergencyContact', 'notificationPrefs',
  ]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  const user = await User.findByIdAndUpdate(
    userId,
    filteredUpdates,
    { new: true }
  ).select('-password -refreshTokenHash -twoFactor')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}