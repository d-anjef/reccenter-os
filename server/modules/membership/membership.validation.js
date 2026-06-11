import { body, param } from 'express-validator'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

// ── Create Plan (owner) ───────────────────────────────────────────────────────
export const validateCreatePlan = [
  body('name')
    .trim()
    .notEmpty().withMessage('Plan name is required')
    .isLength({ min: 2, max: 100 }),

  body('planType')
    .notEmpty().withMessage('Plan type is required')
    .isIn(['monthly', 'quarterly', 'yearly'])
    .withMessage('Plan type must be monthly, quarterly, or yearly'),

  body('facilityTypes')
    .isArray({ min: 1 }).withMessage('At least one facility type is required')
    .custom((types) => {
      const allValid = types.every((t) => ALL_FACILITY_TYPES.includes(t))
      if (!allValid) throw new Error('Invalid facility type in plan')
      return true
    }),

  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('maxFreezeDaysPerYear')
    .optional()
    .isInt({ min: 0, max: 90 }).withMessage('Max freeze days must be between 0 and 90'),

  body('features')
    .optional()
    .isArray(),

  body('description').optional().trim().isLength({ max: 500 }),
]

// ── Purchase Membership (member) ──────────────────────────────────────────────
export const validatePurchaseMembership = [
  body('planId')
    .notEmpty().withMessage('Plan ID is required')
    .isMongoId().withMessage('Invalid plan ID'),

 body('paymentMethod')
  .notEmpty().withMessage('Payment method is required')
  .isIn(['esewa', 'khalti', 'cash', 'bank_transfer'])
  .withMessage('Invalid payment method'),

  body('startDate')
    .optional()
    .isISO8601().withMessage('Start date must be a valid date')
    .custom((value) => {
      const today = new Date().toISOString().split('T')[0]
      if (value < today) throw new Error('Start date cannot be in the past')
      return true
    }),
]

// ── Freeze Request ────────────────────────────────────────────────────────────
export const validateFreezeRequest = [
  param('id').isMongoId().withMessage('Invalid membership ID'),

  body('startDate')
    .notEmpty().withMessage('Freeze start date is required')
    .isISO8601().withMessage('Must be a valid date'),

  body('days')
    .notEmpty().withMessage('Number of freeze days is required')
    .isInt({ min: 1, max: 30 }).withMessage('Freeze duration must be 1–30 days'),

  body('reason')
    .trim()
    .notEmpty().withMessage('Reason for freeze is required')
    .isLength({ max: 300 }),
]

export const validateMembershipId = [
  param('id').isMongoId().withMessage('Invalid membership ID'),
]

export const validatePlanId = [
  param('id').isMongoId().withMessage('Invalid plan ID'),
]