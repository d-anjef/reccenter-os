import { body, param, query } from 'express-validator'

const dateRegex = /^\d{4}-\d{2}-\d{2}$/
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/

export const validateCreateBooking = [
  body('facilityId')
    .notEmpty().withMessage('Facility ID is required')
    .isMongoId().withMessage('Invalid facility ID'),

  body('bookingType')
    .notEmpty().withMessage('Booking type is required')
    .isIn([
      'futsal_slot', 'cardio_slot', 'swimming_ticket',
      'gym_daypass', 'cardio_daypass', 'zumba_enrollment',
    ])
    .withMessage('Invalid booking type'),

  body('date')
    .notEmpty().withMessage('Date is required')
    .matches(dateRegex).withMessage('Date must be in YYYY-MM-DD format')
    .custom((value) => {
      const today     = new Date().toISOString().split('T')[0]
      if (value < today) throw new Error('Cannot book for a past date')
      return true
    }),

  body('startTime')
    .notEmpty().withMessage('Start time is required')
    .matches(timeRegex).withMessage('Start time must be in HH:MM format'),

  body('paymentMethod')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['esewa', 'khalti', 'cash'])
    .withMessage('Payment method must be esewa, khalti, or cash'),

  // Futsal-specific
  body('players')
    .if(body('bookingType').equals('futsal_slot'))
    .isInt({ min: 2, max: 22 }).withMessage('Players must be between 2 and 22'),

  // Swimming-specific
  body('ticketCategory')
    .if(body('bookingType').equals('swimming_ticket'))
    .notEmpty().withMessage('Ticket category is required for swimming')
    .isIn(['child', 'student', 'adult']).withMessage('Invalid ticket category'),

  body('studentIdNumber')
    .if(body('ticketCategory').equals('student'))
    .notEmpty().withMessage('Student ID number is required for student tickets'),
]

export const validateCancelBooking = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('reason').optional().trim().isLength({ max: 500 }),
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
    'pending', 'pending_cash', 'confirmed', 'cancelled', 'completed', 'refunded',
  ]),
  query('facilityId').optional().isMongoId(),
  query('date').optional().matches(dateRegex),
  query('from').optional().matches(dateRegex),
  query('to').optional().matches(dateRegex),
]

export const validateBlockSlot = [
  body('facilityId').notEmpty().isMongoId().withMessage('Invalid facility ID'),
  body('date').notEmpty().matches(dateRegex).withMessage('Date required in YYYY-MM-DD'),
  body('startTime').notEmpty().matches(timeRegex).withMessage('Start time required in HH:MM'),
  body('endTime').notEmpty().matches(timeRegex).withMessage('End time required in HH:MM'),
  body('notes').optional().trim().isLength({ max: 200 }),
]