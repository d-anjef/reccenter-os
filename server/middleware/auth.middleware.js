import asyncHandler          from '../utils/asyncHandler.js'
import ApiError              from '../utils/ApiError.js'
import { verifyAccessToken, isTokenBlacklisted } from '../utils/tokenUtils.js'
import User                  from '../modules/user/user.model.js'

export const verifyToken = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) throw new ApiError(401, 'No token provided')

  const token = authHeader.split(' ')[1]

  const blacklisted = await isTokenBlacklisted(token)
  if (blacklisted) throw new ApiError(401, 'Token has been revoked')

  const decoded = verifyAccessToken(token)
  const user    = await User.findById(decoded.userId).select('-password')
  if (!user) throw new ApiError(401, 'User not found')

  if (!user.isEmailVerified) throw new ApiError(403, 'Please verify your email first')

  req.user  = user
  req.token = token
  next()
})

export const enforceFirstLoginChange = asyncHandler(async (req, res, next) => {
  const isChangingPassword = req.path === '/change-password'
  if (req.user.isFirstLogin && !isChangingPassword) {
    throw new ApiError(403, 'Please change your password before continuing', [{ code: 'FIRST_LOGIN' }])
  }
  next()
})

export const verifyRole = (...allowedRoles) =>
  asyncHandler(async (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'Access denied. Insufficient role.')
    }
    next()
  })
