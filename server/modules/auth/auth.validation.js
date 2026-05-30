import { body } from 'express-validator'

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

export const validateRegisterMember = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2–60 characters'),
  emailRule,
  passwordRule('password'),
  body('phone').optional().trim(),
  body('dateOfBirth')
    .notEmpty().withMessage('Date of birth is required')
    .isISO8601().withMessage('Invalid date format'),
]

export const validateVerifyEmail = [emailRule, otpRule]

export const validateResendOtp = [
  emailRule,
  body('type')
    .notEmpty()
    .isIn(['email_verification', 'company_verification', 'password_reset'])
    .withMessage('Invalid OTP type'),
]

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