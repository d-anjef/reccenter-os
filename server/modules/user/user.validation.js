import { body, param, query } from 'express-validator'

export const validateUpdateUser = [
  param('id').isMongoId().withMessage('Invalid user ID'),
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('phone').optional().trim(),
  body('dateOfBirth').optional().isISO8601(),
  body('isActive').optional().isBoolean(),
]

export const validateUpdateProfile = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('phone').optional().trim(),
  body('dateOfBirth').optional().isISO8601(),
  body('emergencyContact.name').optional().trim(),
  body('emergencyContact.phone').optional().trim(),
  body('notificationPrefs.email').optional().isBoolean(),
  body('notificationPrefs.sms').optional().isBoolean(),
  body('notificationPrefs.whatsapp').optional().isBoolean(),
  body('notificationPrefs.inApp').optional().isBoolean(),
]

export const validateUserId = [
  param('id').isMongoId().withMessage('Invalid user ID'),
]

export const validateUserQuery = [
  query('role').optional().isIn(['superadmin', 'owner', 'staff', 'member']),
  query('isActive').optional().isBoolean(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
]