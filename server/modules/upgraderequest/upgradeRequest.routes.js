// server/modules/upgradeRequest/upgradeRequest.routes.js

import { Router } from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant from '../../middleware/tenant.middleware.js'
import { upload } from '../../middleware/upload.middleware.js'
import { body, param } from 'express-validator'
import { validate } from '../../middleware/validate.middleware.js'
import * as ctrl from './upgradeRequest.controller.js'

const router = Router()

router.use(verifyToken)

// ────── OWNER ──────
router.post(
  '/',
  resolveTenant,
  verifyRole('owner'),
  upload.single('proof'),
  body('requestedPlan').isIn(['starter', 'pro', 'enterprise']),
  body('paymentMethod').isIn(['bank_transfer', 'khalti', 'esewa']),
  body('transactionId').isString().isLength({ min: 3 }),
  validate,
  ctrl.submitRequest
)

router.get(
  '/my',
  resolveTenant,
  verifyRole('owner'),
  ctrl.getMyRequests
)

router.delete(
  '/my/:id',
  resolveTenant,
  verifyRole('owner'),
  param('id').isMongoId(),
  validate,
  ctrl.cancelMyRequest
)

// ────── SUPERADMIN ──────
router.get(
  '/',
  verifyRole('superadmin'),
  ctrl.getAllRequests
)

router.get(
  '/:id',
  verifyRole('superadmin'),
  param('id').isMongoId(),
  validate,
  ctrl.getRequestById
)

router.patch(
  '/:id/approve',
  verifyRole('superadmin'),
  param('id').isMongoId(),
  validate,
  ctrl.approveRequest
)

router.patch(
  '/:id/reject',
  verifyRole('superadmin'),
  param('id').isMongoId(),
  body('rejectionReason').isString().isLength({ min: 5 }),
  validate,
  ctrl.rejectRequest
)

export default router