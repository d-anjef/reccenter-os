import { body, param } from 'express-validator'

export const validateUpdateCenter = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('phone').optional().trim(),
  body('address').optional().trim().isLength({ max: 200 }),
  body('city').optional().trim().isLength({ max: 60 }),
]

export const validateVerifyDomain = [
  body('customDomain')
    .notEmpty().withMessage('Custom domain is required')
    .isFQDN().withMessage('Invalid domain format'),
]

export const validateCenterId = [
  param('id').isMongoId().withMessage('Invalid center ID'),
]

export const validateToggleFacility = [
  param('facilityType')
    .isIn(['futsal', 'gym', 'swimming', 'cardio', 'zumba'])
    .withMessage('Invalid facility type'),
]