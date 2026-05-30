import { body, param, query } from 'express-validator'

export const validateQrCheckIn = [
  body('qrPayload')
    .notEmpty().withMessage('QR payload is required'),
  body('facilityId')
    .notEmpty().withMessage('Facility ID is required')
    .isMongoId().withMessage('Invalid facility ID'),
]

export const validateManualCheckIn = [
  body('searchQuery')
    .trim()
    .notEmpty().withMessage('Member name, email, or phone is required'),
  body('facilityId')
    .notEmpty().withMessage('Facility ID is required')
    .isMongoId().withMessage('Invalid facility ID'),
]

export const validateCheckOut = [
  param('id').isMongoId().withMessage('Invalid attendance ID'),
]

export const validateVerifyStudentId = [
  body('bookingId')
    .notEmpty().withMessage('Booking ID is required')
    .isMongoId().withMessage('Invalid booking ID'),
]

export const validateAttendanceQuery = [
  query('facilityId').optional().isMongoId(),
  query('memberId').optional().isMongoId(),
  query('date').optional().isISO8601(),
]