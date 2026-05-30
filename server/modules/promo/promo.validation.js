import { body, param } from 'express-validator'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

export const validateCreatePromo = [
  body('code')
    .trim()
    .notEmpty().withMessage('Promo code is required')
    .toUpperCase(),
  body('type')
    .notEmpty()
    .isIn(['percent', 'fixed']).withMessage('Type must be percent or fixed'),
  body('value')
    .notEmpty().withMessage('Value is required')
    .isFloat({ min: 0 }).withMessage('Value must be a positive number'),
  body('applicableTo')
    .optional()
    .isArray()
    .custom((types) => {
      const valid = [...ALL_FACILITY_TYPES, 'all']
      if (!types.every((t) => valid.includes(t))) throw new Error('Invalid facility type')
      return true
    }),
  body('minAmount').optional().isFloat({ min: 0 }),
  body('maxUses').optional().isInt({ min: 1 }),
  body('perMemberLimit').optional().isInt({ min: 1 }),
  body('validFrom')
    .notEmpty().withMessage('Valid from date is required')
    .isISO8601().withMessage('Invalid date format'),
  body('validTo')
    .notEmpty().withMessage('Valid to date is required')
    .isISO8601().withMessage('Invalid date format'),
]

export const validatePromoId = [
  param('id').isMongoId().withMessage('Invalid promo ID'),
]