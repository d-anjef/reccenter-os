import { Router } from 'express'
import passport   from 'passport'
import '../../config/passport.js'

import { validate }    from '../../middleware/validate.middleware.js'
import { authLimiter } from '../../middleware/rateLimiter.middleware.js'
import { verifyToken, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'

import * as authController from './auth.controller.js'
import {
  validateRegisterMember,
  validateVerifyEmail,
  validateResendOtp,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  validateCompanyRegister,
  validateVerifyCompanyEmail,
} from './auth.validation.js'

const router = Router()

router.post('/register',             authLimiter, validateRegisterMember,     validate, authController.registerMember)
router.post('/verify-email',         authLimiter, validateVerifyEmail,         validate, authController.verifyEmail)
router.post('/resend-otp',           authLimiter, validateResendOtp,           validate, authController.resendOtp)
router.post('/login',                authLimiter, validateLogin,               validate, authController.login)
router.post('/refresh-token',                                                            authController.refreshToken)
router.post('/forgot-password',      authLimiter, validateForgotPassword,      validate, authController.forgotPassword)
router.post('/reset-password',       authLimiter, validateResetPassword,       validate, authController.resetPassword)
router.post('/company-register',     authLimiter, validateCompanyRegister,     validate, authController.registerCompany)
router.post('/verify-company-email', authLimiter, validateVerifyCompanyEmail,  validate, authController.verifyCompanyEmail)

router.get('/oauth/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
)
router.get('/oauth/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/login' }),
  authController.googleOAuthCallback
)
router.get('/oauth/facebook',
  passport.authenticate('facebook', { scope: ['email'], session: false })
)
router.get('/oauth/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: '/auth/login' }),
  authController.facebookOAuthCallback
)

router.post('/logout',          verifyToken, authController.logout)
router.post('/change-password', verifyToken, validateChangePassword, validate, authController.changePassword)

export default router
