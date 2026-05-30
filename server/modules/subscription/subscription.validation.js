import { body, param } from 'express-validator'

export const validateUpgradePlan = [
  body('plan')
    .notEmpty().withMessage('Plan is required')
    .isIn(['basic', 'pro', 'enterprise']).withMessage('Invalid plan'),
]

export const validateCenterId = [
  param('centerId').isMongoId().withMessage('Invalid center ID'),
]