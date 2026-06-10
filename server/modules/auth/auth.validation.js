// server/modules/auth/auth.validation.js

import { body, query } from 'express-validator'

const emailRule = body('email')
  .trim()
  .notEmpty().withMessage('Email is required')
  .isEmail().withMessage('Invalid email format')
  .normalizeEmail()

const passwordRule = (field = 'password') =>
  body(field)
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')

const otpRule = body('otp')
  .trim()
  .notEmpty().withMessage('OTP is required')
  .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
  .isNumeric().withMessage('OTP must be numbers only')

// ─── Owner + SuperAdmin ───────────────────────────────────────────────────────

export const validateLogin = [
  emailRule,
  body('password').notEmpty().withMessage('Password is required'),
]

export const validateForgotPassword = [emailRule]

export const validateResetPassword = [
  emailRule,
  otpRule,
  passwordRule('newPassword'),
]

export const validateChangePassword = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordRule('newPassword'),
]

export const validateCompanyRegister = [
  body('ownerName')
    .trim()
    .notEmpty().withMessage('Owner name is required')
    .isLength({ min: 2, max: 60 }),
  body('companyName')
    .trim()
    .notEmpty().withMessage('Company name is required')
    .isLength({ min: 2, max: 100 }),
  emailRule,
  passwordRule('password'),
  body('phone').optional().trim(),
  body('enabledFacilities')
    .isArray({ min: 1 }).withMessage('Select at least one facility'),
  body('address').optional().trim(),
  body('city').optional().trim(),
]

export const validateVerifyCompanyEmail = [
  emailRule,
  otpRule,
  body('ownerName').trim().notEmpty().withMessage('Owner name is required'),
  body('companyName').trim().notEmpty().withMessage('Company name is required'),
  passwordRule('password'),
  body('enabledFacilities').isArray({ min: 1 }).withMessage('Select at least one facility'),
]

// ─── Tenant (Member + Staff) ──────────────────────────────────────────────────

export const validateTenantLogin = [
  body('identifier')
    .trim()
    .notEmpty().withMessage('Email, username or phone is required'),
  body('password')
    .notEmpty().withMessage('Password is required'),
]

export const validateTenantRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
  emailRule,
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required'),
  body('dateOfBirth')
    .notEmpty().withMessage('Date of birth is required')
    .isISO8601().withMessage('Invalid date format'),
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters')
    .matches(/^[a-z0-9._]+$/).withMessage('Only lowercase letters, numbers, dots and underscores'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain uppercase letter')
    .matches(/[0-9]/).withMessage('Must contain a number'),
  body('notificationPrefs.email').optional().isBoolean(),
  body('notificationPrefs.sms').optional().isBoolean(),
  body('notificationPrefs.whatsapp').optional().isBoolean(),
]

export const validateVerifyEmail = [emailRule, otpRule]

export const validateResendOtp = [
  emailRule,
  body('type')
    .notEmpty()
    .isIn(['email_verification', 'company_verification', 'password_reset'])
    .withMessage('Invalid OTP type'),
]

// ─── Member Approval ──────────────────────────────────────────────────────────

export const validateApproveMember = []

export const validateRejectMember = [
  body('reason')
    .trim()
    .notEmpty().withMessage('Rejection reason is required')
    .isLength({ min: 10, max: 500 }).withMessage('Reason must be 10–500 characters'),
]