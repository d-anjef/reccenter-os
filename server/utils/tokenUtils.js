import jwt         from 'jsonwebtoken'
import redisClient from '../config/redis.js'

const DEFAULT_ACCESS_EXPIRY        = '15m'
const DEFAULT_REFRESH_MEMBER       = '7d'
const DEFAULT_REFRESH_STAFF        = '30d'
const DEFAULT_REFRESH_OWNER        = '30d'
const DEFAULT_REFRESH_SUPERADMIN   = '30d'

const getRefreshExpiry = (role) => {
  switch (role) {
    case 'superadmin':
      return process.env.REFRESH_TOKEN_EXPIRY_SUPERADMIN ?? DEFAULT_REFRESH_SUPERADMIN
    case 'owner':
      return process.env.REFRESH_TOKEN_EXPIRY_OWNER ?? DEFAULT_REFRESH_OWNER
    case 'staff':
      return process.env.REFRESH_TOKEN_EXPIRY_STAFF ?? DEFAULT_REFRESH_STAFF
    case 'member':
    default:
      return process.env.REFRESH_TOKEN_EXPIRY_MEMBER ?? DEFAULT_REFRESH_MEMBER
  }
}

export const generateAccessToken = (payload) =>
  jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY ?? DEFAULT_ACCESS_EXPIRY,
  })

export const generateRefreshToken = (payload) =>
  jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: getRefreshExpiry(payload.role),
  })

export const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

export const verifyRefreshToken = (token) =>
  jwt.verify(token, process.env.REFRESH_TOKEN_SECRET)

export const blacklistToken = async (token) => {
  try {
    const decoded = jwt.decode(token)
    if (!decoded?.exp) return
    const ttl = decoded.exp - Math.floor(Date.now() / 1000)
    if (ttl > 0) await redisClient.setex('bl:' + token, ttl, '1')
  } catch {
    // non-critical
  }
}

export const isTokenBlacklisted = async (token) => {
  const result = await redisClient.get('bl:' + token)
  return result !== null
}