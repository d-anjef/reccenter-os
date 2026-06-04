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

export const validateBankTransferUpload = [
  param('id').isMongoId().withMessage('Invalid payment ID'),
  body('bankName')
    .trim()
    .notEmpty().withMessage('Bank name is required')
    .isLength({ max: 100 }),
  body('referenceNumber')
    .trim()
    .notEmpty().withMessage('Bank reference number is required')
    .isLength({ max: 100 }),
  body('notes').optional().trim().isLength({ max: 500 }),
]

export const validateRejectBankTransfer = [
  param('id').isMongoId().withMessage('Invalid payment ID'),
  body('reason')
    .trim()
    .notEmpty().withMessage('Rejection reason is required')
    .isLength({ min: 5, max: 500 }),
]

export const validatePaymentQuery = [
  query('status').optional().isIn([
    'pending', 'pending_cash', 'pending_bank_verification',
    'completed', 'failed', 'rejected', 'refunded',
  ]),
  query('method').optional().isIn(['esewa', 'khalti', 'cash', 'bank_transfer']),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
]