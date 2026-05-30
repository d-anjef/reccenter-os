import rateLimit  from 'express-rate-limit'
import { ROLES }  from '../constants/roles.js'

export const authLimiter = rateLimit({
  windowMs       : 15 * 60 * 1000,
  max            : 10,
  message        : { success: false, message: 'Too many attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders  : false,
})

export const perCenterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max     : 500,
  keyGenerator: (req) => {
    if (req.user?.role === ROLES.SUPER_ADMIN) return 'superadmin'
    return 'center:' + (req.tenant?._id ?? req.ip)
  },
  message        : { success: false, message: 'Too many requests from this center' },
  standardHeaders: true,
  legacyHeaders  : false,
})
