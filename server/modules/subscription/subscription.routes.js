// server/modules/subscription/subscription.routes.js

import { Router }    from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant from '../../middleware/tenant.middleware.js'
import { validate }  from '../../middleware/validate.middleware.js'
import { body, param } from 'express-validator'
import * as ctrl     from './subscription.controller.js'

const router = Router()

router.use(verifyToken)

// Owner: get their own subscription
router.get(
  '/my',
  resolveTenant,
  verifyRole('owner'),
  ctrl.getMySubscription
)

// Owner: get subscription (alias used by billing page)
router.get(
  '/me',
  resolveTenant,
  verifyRole('owner'),
  ctrl.getMySubscription
)

// Owner: upgrade plan
router.patch(
  '/upgrade',
  resolveTenant,
  verifyRole('owner'),
  body('plan').isIn(['starter', 'pro', 'enterprise']).withMessage('Invalid plan'),
  validate,
  ctrl.upgradePlan
)

// SuperAdmin: list all
router.get(
  '/',
  verifyRole('superadmin'),
  ctrl.getAllSubscriptions
)

// SuperAdmin: suspend
router.patch(
  '/:centerId/suspend',
  verifyRole('superadmin'),
  param('centerId').isMongoId(),
  validate,
  ctrl.suspendCenter
)

// SuperAdmin: activate
router.patch(
  '/:centerId/activate',
  verifyRole('superadmin'),
  param('centerId').isMongoId(),
  validate,
  ctrl.activateCenter
)

export default router