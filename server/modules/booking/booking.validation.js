import { body, param, query } from 'express-validator'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

const ALLOWED_BOOKING_TYPES = [
  'futsal_slot', 'futsal_recurring',
  'cardio_slot',
  'swimming_ticket', 'swimming_training',
  'gym_daypass', 'cardio_daypass',
  'gym_membership', 'cardio_membership', 'zumba_membership',
  'zumba_enrollment',
]

const SLOT_BASED_TYPES = [
  'futsal_slot'
]

const MEMBERSHIP_TYPES = ['gym_membership', 'cardio_membership', 'zumba_membership']

export const validateCreateBooking = [
  body('facilityId')
    .notEmpty().withMessage('Facility ID is required')
    .isMongoId().withMessage('Invalid facility ID'),

  body('bookingType')
    .notEmpty().withMessage('Booking type is required')
    .isIn(ALLOWED_BOOKING_TYPES)
    .withMessage('Invalid booking type'),

  // Date — required only for non-membership bookings
  body('date')
    .if(body('bookingType').not().isIn(MEMBERSHIP_TYPES))
    .notEmpty().withMessage('Date is required')
    .matches(dateRegex).withMessage('Date must be in YYYY-MM-DD format')
    .custom((value) => {
      const today = new Date().toISOString().split('T')[0]
      if (value < today) throw new Error('Cannot book for a past date')
      return true
    }),

  // Start time — required only for slot-based bookings
  body('startTime')
    .if(body('bookingType').isIn(SLOT_BASED_TYPES))
    .notEmpty().withMessage('Start time is required')
    .matches(timeRegex).withMessage('Start time must be in HH:MM format'),

  body('paymentMethod')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['esewa', 'khalti', 'cash', 'bank_transfer'])
    .withMessage('Payment method must be esewa, khalti, cash, or bank_transfer'),

  // ─── Futsal ──────────────────────────────────────────────
  body('players')
    .if(body('bookingType').equals('futsal_slot'))
    .optional()
    .isInt({ min: 1, max: 22 }).withMessage('Players must be between 1 and 22'),

  body('advancePaid')
    .optional()
    .isNumeric().withMessage('Advance paid must be a number'),

  body('useFreeGameReward')
    .optional()
    .isBoolean().withMessage('useFreeGameReward must be a boolean'),

  // ─── Futsal Recurring ────────────────────────────────────
  body('daysOfWeek')
    .if(body('bookingType').equals('futsal_recurring'))
    .isArray({ min: 1 }).withMessage('Select at least one day of the week')
    .custom((arr) => arr.every((d) => ['SUN','MON','TUE','WED','THU','FRI','SAT'].includes(d)))
    .withMessage('Invalid day of week'),

  body('endDate')
    .if(body('bookingType').equals('futsal_recurring'))
    .notEmpty().withMessage('End date is required for recurring booking')
    .matches(dateRegex).withMessage('End date must be in YYYY-MM-DD format'),

  body('sideId')
  .optional()
  .isMongoId().withMessage('Invalid side ID'),

  // ─── Swimming ────────────────────────────────────────────
  body('ticketCategory')
    .if(body('bookingType').equals('swimming_ticket'))
    .notEmpty().withMessage('Ticket category is required for swimming')
    .isIn(['child', 'student', 'adult']).withMessage('Invalid ticket category'),

  body('studentIdNumber')
    .if(body('ticketCategory').equals('student'))
    .notEmpty().withMessage('Student ID number is required for student tickets')
    .isLength({ min: 3, max: 50 }).withMessage('Student ID must be 3-50 characters'),

  body('numberOfPeople')
    .if(body('bookingType').equals('swimming_ticket'))
    .optional()
    .isInt({ min: 1, max: 200 }).withMessage('Number of people must be between 1 and 200'),

  // ─── Membership ──────────────────────────────────────────
  body('facilityTypes')
    .if(body('bookingType').isIn(MEMBERSHIP_TYPES))
    .isArray({ min: 1 }).withMessage('Select at least one facility for membership')
    .custom((arr) => arr.every((t) => ['gym', 'cardio', 'zumba'].includes(t)))
    .withMessage('Invalid facility type in membership'),

  body('duration')
    .if(body('bookingType').isIn(MEMBERSHIP_TYPES))
    .optional()
    .isInt({ min: 30, max: 365 }).withMessage('Duration must be between 30 and 365 days'),
]

export const validateCancelBooking = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('reason').optional().trim().isLength({ max: 500 }),
  body('isEmergency').optional().isBoolean(),
body('emergencyReason').optional().trim().isLength({ max: 300 }),
]

export const validateRescheduleBooking = [
  param('id').isMongoId().withMessage('Invalid booking ID'),

  body('newDate')
    .notEmpty().withMessage('New date is required')
    .matches(dateRegex).withMessage('Date must be in YYYY-MM-DD format')
    .custom((value) => {
      const today = new Date().toISOString().split('T')[0]
      if (value < today) throw new Error('Cannot reschedule to a past date')
      return true
    }),

  body('newStartTime')
    .notEmpty().withMessage('New start time is required')
    .matches(timeRegex).withMessage('Time must be in HH:MM format'),
]

export const validateBookingId = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
]

export const validateGetBookings = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn([
    'pending', 'pending_cash', 'pending_bank_verification',
    'confirmed', 'cancelled', 'completed', 'refunded',
  ]),
  query('bookingType').optional().isIn(ALLOWED_BOOKING_TYPES),
  query('facilityId').optional().isMongoId(),
  query('date').optional().matches(dateRegex),
  query('from').optional().matches(dateRegex),
  query('to').optional().matches(dateRegex),
  query('hasRemainingBalance').optional().isIn(['true', 'false']),
]

export const validateBlockSlot = [
  body('facilityId').notEmpty().isMongoId().withMessage('Invalid facility ID'),
  body('date').notEmpty().matches(dateRegex).withMessage('Date required in YYYY-MM-DD'),
  body('startTime').notEmpty().matches(timeRegex).withMessage('Start time required in HH:MM'),
  body('endTime').notEmpty().matches(timeRegex).withMessage('End time required in HH:MM'),
  body('notes').optional().trim().isLength({ max: 200 }),
]

export const validatePreviewRecurring = [
  body('facilityId').isMongoId().withMessage('Invalid facility ID'),
  body('startDate').isISO8601().withMessage('Invalid start date'),
  body('endDate').isISO8601().withMessage('Invalid end date'),
  body('startTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Invalid time format'),
  body('daysOfWeek').isArray({ min: 1 }).withMessage('Select at least one day'),
  body('sideId').optional().isMongoId().withMessage('Invalid side ID'),
]