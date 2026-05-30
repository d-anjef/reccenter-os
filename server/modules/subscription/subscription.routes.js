import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as subscriptionController from './subscription.controller.js'

const router = Router()

router.use(verifyToken)

router.get('/my',
  resolveTenant,
  verifyRole('owner'),
  subscriptionController.getMySubscription
)

router.patch('/upgrade',
  resolveTenant,
  verifyRole('owner'),
  body('plan').isIn(['basic', 'pro', 'enterprise']).withMessage('Invalid plan'),
  validate,
  subscriptionController.upgradePlan
)

// Super Admin only
router.get('/',
  verifyRole('superadmin'),
  subscriptionController.getAllSubscriptions
)

router.patch('/:centerId/suspend',
  verifyRole('superadmin'),
  param('centerId').isMongoId(),
  validate,
  subscriptionController.suspendCenter
)

router.patch('/:centerId/activate',
  verifyRole('superadmin'),
  param('centerId').isMongoId(),
  validate,
  subscriptionController.activateCenter
)

export default router