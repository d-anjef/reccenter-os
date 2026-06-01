import { Router } from 'express'
import passport   from 'passport'
import '../../config/passport.js'

import { validate }    from '../../middleware/validate.middleware.js'
import { authLimiter } from '../../middleware/rateLimiter.middleware.js'
import { verifyToken } from '../../middleware/auth.middleware.js'
import { verifyRole }  from '../../middleware/auth.middleware.js'
import { ROLES }       from '../../constants/roles.js'
import resolveTenant, { requireTenant } from '../../middleware/tenant.middleware.js'

import * as authController from './auth.controller.js'
import {
  validateVerifyEmail,
  validateResendOtp,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  validateCompanyRegister,
  validateVerifyCompanyEmail,
  validateTenantLogin,
  validateTenantRegister,
  validateApproveMember,
  validateRejectMember,
} from './auth.validation.js'

const router = Router()

// ─── Owner + SuperAdmin Auth ──────────────────────────────────────────────────
router.post('/login',                authLimiter, validateLogin,              validate, authController.login)
router.post('/company-register',     authLimiter, validateCompanyRegister,    validate, authController.registerCompany)
router.post('/verify-company-email', authLimiter, validateVerifyCompanyEmail, validate, authController.verifyCompanyEmail)
router.post('/forgot-password',      authLimiter, validateForgotPassword,     validate, authController.forgotPassword)
router.post('/reset-password',       authLimiter, validateResetPassword,      validate, authController.resetPassword)
router.post('/refresh-token',                                                           authController.refreshToken)
router.post('/logout',               verifyToken,                                       authController.logout)
router.post('/change-password',      verifyToken, validateChangePassword,     validate, authController.changePassword)

// ─── Google OAuth ─────────────────────────────────────────────────────────────
router.get('/oauth/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
)
router.get('/oauth/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/login' }),
  authController.googleOAuthCallback
)

// ─── Tenant Auth (member + staff) ────────────────────────────────────────────
router.post('/tenant/login',
  authLimiter,
  requireTenant,
  validateTenantLogin,
  validate,
  authController.tenantLogin
)

router.post('/tenant/register',
  authLimiter,
  requireTenant,
  validateTenantRegister,
  validate,
  authController.tenantRegisterMember
)
router.post('/verify-email',    authLimiter, validateVerifyEmail,    validate, authController.verifyEmail)
router.post('/resend-otp',      authLimiter, validateResendOtp,      validate, authController.resendOtp)
     router.get('/check-username',
  authLimiter,
  requireTenant,
  authController.checkUsername
)                   

// ─── Member Approval ──────────────────────────────────────────────────────────
router.patch(
  '/members/:memberId/approve',
  verifyToken,
  verifyRole(ROLES.OWNER, ROLES.STAFF),
  validateApproveMember,
  validate,
  authController.approveMember
)
router.patch(
  '/members/:memberId/reject',
  verifyToken,
  verifyRole(ROLES.OWNER, ROLES.STAFF),
  validateRejectMember,
  validate,
  authController.rejectMember
)

// ─── Regenerate Staff (owner only) ────────────────────────────────────────────
router.post(
  '/regenerate-staff',
  verifyToken,
  verifyRole(ROLES.OWNER),
  authController.regenerateStaff
)

export default router