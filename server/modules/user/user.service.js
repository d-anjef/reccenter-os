import bcrypt    from 'bcryptjs'
import User      from './user.model.js'
import ApiError  from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { ROLES } from '../../constants/roles.js'

const SALT_ROUNDS = 12

// ─── Get current user (me) ────────────────────────────────────────────────────
export const getMe = async (userId) => {
  const user = await User.findById(userId).select('-password -refreshTokenHash')
  if (!user) throw new ApiError(404, 'User not found')
  return user
}

// ─── Get all members of a center ─────────────────────────────────────────────
export const getCenterMembers = async (centerId, query) => {
  const { search, approvalStatus, isActive } = query

  const filter = { centerId, role: ROLES.MEMBER }
  if (approvalStatus) filter.approvalStatus = approvalStatus
  if (isActive !== undefined) filter.isActive = isActive === 'true'
  if (search) {
    filter.$or = [
      { name    : { $regex: search, $options: 'i' } },
      { email   : { $regex: search, $options: 'i' } },
      { username: { $regex: search, $options: 'i' } },
      { phone   : { $regex: search, $options: 'i' } },
    ]
  }

  const totalCount = await User.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const data = await User.find(filter)
    .select('-password -refreshTokenHash')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { data, meta }
}
// ─── Get all staff of a center ────────────────────────────────────────────────
export const getCenterStaff = async (centerId, query) => {
  const { search, isActive, facilityType } = query

  const filter = {
    centerId,
    role: { $in: [ROLES.STAFF, ROLES.OWNER] },
  }

  if (isActive !== undefined)  filter.isActive      = isActive === 'true'
  if (facilityType)            filter.facilityScope = facilityType

  if (search) {
    filter.$or = [
      { name : { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ]
  }

  const totalCount = await User.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const data = await User.find(filter)
    .select('-password -refreshTokenHash')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: 1 })
    .lean()

  return { data, meta }
}

// ─── Get user by ID (scoped to center) ────────────────────────────────────────
export const getUserById = async (userId, centerId) => {
  const filter = { _id: userId }
  if (centerId) filter.centerId = centerId

  const user = await User.findOne(filter).select('-password -refreshTokenHash')
  if (!user) throw new ApiError(404, 'User not found')
  return user
}

// ─── Update user profile (self) ───────────────────────────────────────────────
export const updateProfile = async (userId, updates) => {
  const allowed = ['name', 'phone', 'dateOfBirth', 'profilePhoto', 'emergencyContact', 'notificationPrefs']
  const sanitized = {}
  for (const key of allowed) {
    if (updates[key] !== undefined) sanitized[key] = updates[key]
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: sanitized },
    { new: true }
  ).select('-password -refreshTokenHash')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

// ─── Update profile photo ─────────────────────────────────────────────────────
export const updateProfilePhoto = async (userId, photoUrl) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { profilePhoto: photoUrl },
    { new: true }
  ).select('-password -refreshTokenHash')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

// ─── Deactivate user ─────────────────────────────────────────────────────────
export const deactivateUser = async (userId, centerId) => {
  const user = await User.findOne({ _id: userId, centerId })
  if (!user) throw new ApiError(404, 'User not found')
  if (user.role === ROLES.OWNER) throw new ApiError(403, 'Cannot deactivate center owner')

  await User.updateOne({ _id: userId }, { isActive: false })
  return { message: 'User deactivated successfully' }
}

// ─── Reactivate user ─────────────────────────────────────────────────────────
export const reactivateUser = async (userId, centerId) => {
  const user = await User.findOne({ _id: userId, centerId })
  if (!user) throw new ApiError(404, 'User not found')

  await User.updateOne({ _id: userId }, { isActive: true })
  return { message: 'User reactivated successfully' }
}

// ─── Get pending member approvals ─────────────────────────────────────────────
export const getPendingApprovals = async (centerId, query) => {
  const filter = {
    centerId,
    role           : ROLES.MEMBER,
    isEmailVerified: true,
    approvalStatus : 'pending',
  }

  const totalCount = await User.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const data = await User.find(filter)
    .select('-password -refreshTokenHash')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { data, meta }
}

// ─── Update notification preferences ─────────────────────────────────────────
export const updateNotificationPrefs = async (userId, prefs) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { notificationPrefs: prefs } },
    { new: true }
  ).select('notificationPrefs')

  if (!user) throw new ApiError(404, 'User not found')
  return user
}

// ─── Reset staff password (owner) ────────────────────────────────────────────
export const resetStaffPassword = async (staffId, centerId, newPassword) => {
  const staff = await User.findOne({
    _id     : staffId,
    centerId,
    role    : ROLES.STAFF,
  })
  if (!staff) throw new ApiError(404, 'Staff member not found')

  const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS)
  await User.updateOne({ _id: staffId }, {
    password    : hashed,
    isFirstLogin: true,
  })

  return { message: 'Staff password reset. They must change it on next login.' }
}

// ─── Get member QR code ───────────────────────────────────────────────────────
export const getMemberQr = async (memberId, centerId) => {
  const member = await User.findOne({
    _id     : memberId,
    centerId,
    role    : ROLES.MEMBER,
  }).select('qrCodeUrl name username')

  if (!member) throw new ApiError(404, 'Member not found')
  if (!member.qrCodeUrl) throw new ApiError(404, 'QR code not generated yet')

  return { qrCodeUrl: member.qrCodeUrl, name: member.name, username: member.username }
}

// ─── Lookup member by ID for check-in (returns minimal safe fields) ──────────
export const lookupMember = async (memberId, centerId) => {
  const member = await User.findOne({
    _id     : memberId,
    centerId,
    role    : ROLES.MEMBER,
  })
    .select('name email phone profilePhoto approvalStatus isActive qrCodeUrl')
    .lean()

  if (!member) {
    throw new ApiError(404, 'Member not found in this center')
  }

  if (!member.isActive) {
    throw new ApiError(403, 'This member account is deactivated')
  }

  if (member.approvalStatus !== 'approved') {
    throw new ApiError(403, `Member account is ${member.approvalStatus}. Cannot check in.`)
  }

  return member
}