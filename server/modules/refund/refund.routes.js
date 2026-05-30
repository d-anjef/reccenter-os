import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as refundController   from './refund.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.post('/',
  verifyRole('member'),
  body('paymentId').notEmpty().isMongoId(),
  body('reason').notEmpty().trim().isLength({ min: 10, max: 300 }),
  validate,
  refundController.requestRefund
)

router.get('/',
  verifyRole('owner', 'staff', 'superadmin'),
  refundController.getRefunds
)

router.patch('/:id/approve',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  refundController.approveRefund
)

router.patch('/:id/reject',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(),
  body('notes').optional().trim(),
  validate,
  refundController.rejectRefund
)

export default router