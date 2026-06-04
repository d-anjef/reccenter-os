import { body, param, query } from 'express-validator'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

export const validateCreateEvent = [
  body('facilityId')
    .notEmpty().withMessage('Facility ID is required')
    .isMongoId().withMessage('Invalid facility ID'),

  body('name')
    .trim()
    .notEmpty().withMessage('Event name is required')
    .isLength({ min: 3, max: 120 }).withMessage('Name must be 3-120 characters'),

  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Description max 1000 characters'),

  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .matches(dateRegex).withMessage('Start date must be YYYY-MM-DD')
    .custom((value) => {
      const today = new Date().toISOString().split('T')[0]
      if (value < today) throw new Error('Cannot create events for past dates')
      return true
    }),

  body('endDate')
    .notEmpty().withMessage('End date is required')
    .matches(dateRegex).withMessage('End date must be YYYY-MM-DD')
    .custom((value, { req }) => {
      if (value < req.body.startDate) throw new Error('End date must be on or after start date')
      return true
    }),

  body('blockType')
    .optional({ checkFalsy: true })
    .isIn(['full_day', 'time_range']).withMessage('Invalid block type'),

  body('startTime')
    .if(body('blockType').equals('time_range'))
    .notEmpty().withMessage('Start time required for time range events')
    .matches(timeRegex),

  body('endTime')
    .if(body('blockType').equals('time_range'))
    .notEmpty().withMessage('End time required for time range events')
    .matches(timeRegex)
    .custom((value, { req }) => {
      if (req.body.startTime && value <= req.body.startTime) {
        throw new Error('End time must be after start time')
      }
      return true
    }),

  body('organizer')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 }),

  body('contactPhone')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 }),

  body('contactEmail')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage('Invalid email'),

  body('registrationFee')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0 }),

  body('maxParticipants')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }),

  body('registrationLink')
    .optional({ checkFalsy: true })
    .trim()
    .isURL().withMessage('Invalid URL'),
]

export const validateUpdateEvent = [
  param('id').isMongoId(),
  body('name').optional({ checkFalsy: true }).trim().isLength({ min: 3, max: 120 }),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }),
  body('startDate').optional({ checkFalsy: true }).matches(dateRegex),
  body('endDate').optional({ checkFalsy: true }).matches(dateRegex),
  body('blockType').optional({ checkFalsy: true }).isIn(['full_day', 'time_range']),
  body('startTime').optional({ checkFalsy: true }).matches(timeRegex),
  body('endTime').optional({ checkFalsy: true }).matches(timeRegex),
  body('status').optional({ checkFalsy: true }).isIn(['scheduled', 'ongoing', 'completed', 'cancelled']),
  body('contactEmail').optional({ checkFalsy: true }).trim().isEmail(),
  body('registrationLink').optional({ checkFalsy: true }).trim().isURL(),
  body('maxParticipants').optional({ checkFalsy: true }).isInt({ min: 1 }),
  body('registrationFee').optional({ checkFalsy: true }).isFloat({ min: 0 }),
]

export const validateEventId = [
  param('id').isMongoId().withMessage('Invalid event ID'),
]

export const validateCancelEvent = [
  param('id').isMongoId(),
  body('reason').optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
]

export const validateEventQuery = [
  query('status').optional({ checkFalsy: true }).isIn(['scheduled', 'ongoing', 'completed', 'cancelled']),
  query('facilityId').optional({ checkFalsy: true }).isMongoId(),
  query('from').optional({ checkFalsy: true }).matches(dateRegex),
  query('to').optional({ checkFalsy: true }).matches(dateRegex),
]