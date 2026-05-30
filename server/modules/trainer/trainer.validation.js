import { body, param } from 'express-validator'
import { ALL_FACILITY_TYPES } from '../../constants/facilityTypes.js'

export const validateUpdateTrainer = [
  param('id').isMongoId().withMessage('Invalid trainer ID'),
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('phone').optional().trim().isMobilePhone(),
  body('facilityScope')
    .optional()
    .isArray()
    .custom((types) => {
      if (!types.every((t) => ALL_FACILITY_TYPES.includes(t))) {
        throw new Error('Invalid facility type')
      }
      return true
    }),
]

export const validateAssignTrainer = [
  param('id').isMongoId().withMessage('Invalid trainer ID'),
  body('facilityId').notEmpty().isMongoId().withMessage('Invalid facility ID'),
]

export const validateTrainerId = [
  param('id').isMongoId().withMessage('Invalid trainer ID'),
]