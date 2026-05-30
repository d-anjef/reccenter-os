import jwt         from 'jsonwebtoken'
import redisClient from '../config/redis.js'

export const generateAccessToken = (payload) =>
  jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
  })

export const generateRefreshToken = (payload) =>
  jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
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
