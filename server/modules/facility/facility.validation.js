import { body, param, query } from 'express-validator'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

const timeFormatRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

const validateTimeFormat = (value) => {
  if (value && !timeFormatRegex.test(value)) {
    throw new Error('Time must be in HH:MM format')
  }
  return true
}

// ── Create / Update Facility ──────────────────────────────────────────────────
export const validateCreateFacility = [
  body('name')
    .trim()
    .notEmpty().withMessage('Facility name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),

  body('type')
    .notEmpty().withMessage('Facility type is required')
    .isIn(ALL_FACILITY_TYPES).withMessage(`Type must be one of: ${ALL_FACILITY_TYPES.join(', ')}`),

  body('capacity')
    .notEmpty().withMessage('Capacity is required')
    .isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description max 500 characters'),

  body('slotDurationMinutes')
    .optional()
    .isInt({ min: 15, max: 480 }).withMessage('Slot duration must be between 15 and 480 minutes'),

  body('advanceBookingDays')
    .optional()
    .isInt({ min: 0, max: 60 }).withMessage('Advance booking days must be between 0 and 60'),

  body('cancellationHours')
    .optional()
    .isInt({ min: 0, max: 72 }).withMessage('Cancellation hours must be between 0 and 72'),

  body('dayPassPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('Day pass price must be a positive number'),

  body('operatingHoursOverride.open')
    .optional()
    .custom(validateTimeFormat),

  body('operatingHoursOverride.close')
    .optional()
    .custom(validateTimeFormat),

  body('pricingTiers')
    .optional()
    .isArray().withMessage('Pricing tiers must be an array'),

  body('pricingTiers.*.label')
    .if(body('pricingTiers').exists())
    .notEmpty().withMessage('Pricing tier label is required'),

  body('pricingTiers.*.price')
    .if(body('pricingTiers').exists())
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),

  body('ticketPricing')
    .optional()
    .isArray().withMessage('Ticket pricing must be an array'),

  body('ticketPricing.*.category')
    .if(body('ticketPricing').exists())
    .isIn(['child', 'student', 'adult']).withMessage('Invalid ticket category'),

  body('ticketPricing.*.price')
    .if(body('ticketPricing').exists())
    .isFloat({ min: 0 }).withMessage('Ticket price must be a positive number'),
]

export const validateUpdateFacility = [
  param('id').isMongoId().withMessage('Invalid facility ID'),
  ...validateCreateFacility.map((rule) => rule.optional()),
]

export const validateFacilityId = [
  param('id').isMongoId().withMessage('Invalid facility ID'),
]

export const validateGetSlots = [
  param('id').isMongoId().withMessage('Invalid facility ID'),
  query('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be in YYYY-MM-DD format'),
]