import { body, param, query } from 'express-validator'

export const validateInitiatePayment = [
  body('referenceType')
    .notEmpty().withMessage('Reference type is required')
    .isIn(['booking', 'membership', 'daypass', 'ticket', 'enrollment', 'walkin'])
    .withMessage('Invalid reference type'),

  body('referenceId')
    .notEmpty().withMessage('Reference ID is required')
    .isMongoId().withMessage('Invalid reference ID'),

  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
]

export const validateVerifyEsewa = [
  body('encodedData')
    .notEmpty().withMessage('Encoded data is required'),
]

export const validateVerifyKhalti = [
  body('pidx')
    .notEmpty().withMessage('Pidx is required'),
]

export const validateConfirmCash = [
  param('id')
    .isMongoId().withMessage('Invalid payment ID'),

  body('amountReceived')
    .notEmpty().withMessage('Amount received is required')
    .isFloat({ min: 0 }).withMessage('Amount must be non-negative'),
]

export const validateApplyPromo = [
  body('code')
    .trim()
    .notEmpty().withMessage('Promo code is required')
    .toUpperCase(),

  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0 }),

  body('facilityType')
    .optional()
    .isIn(['futsal', 'gym', 'swimming', 'cardio', 'zumba', 'all']),
]

export const validatePaymentId = [
  param('id').isMongoId().withMessage('Invalid payment ID'),
]

export const validatePaymentQuery = [
  query('status').optional().isIn(['pending', 'pending_cash', 'completed', 'failed', 'refunded']),
  query('method').optional().isIn(['esewa', 'khalti', 'cash']),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
]