import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import {
  validateInitiatePayment,
  validateVerifyEsewa,
  validateVerifyKhalti,
  validateConfirmCash,
  validateApplyPromo,
  validatePaymentId,
  validatePaymentQuery,
} from './payment.validation.js'
import * as paymentController  from './payment.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

// ── Esewa ─────────────────────────────────────────────────────────────────────
router.post('/esewa/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateEsewa
)

router.post('/esewa/verify',
  validateVerifyEsewa, validate,
  paymentController.verifyEsewa
)

// ── Khalti ────────────────────────────────────────────────────────────────────
router.post('/khalti/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateKhalti
)

router.post('/khalti/verify',
  validateVerifyKhalti, validate,
  paymentController.verifyKhalti
)

// ── Cash ──────────────────────────────────────────────────────────────────────
router.patch('/cash/:id/confirm',
  verifyRole('staff', 'owner', 'superadmin'),
  validateConfirmCash, validate,
  paymentController.confirmCash
)

// ── Promo ─────────────────────────────────────────────────────────────────────
router.post('/apply-promo',
  validateApplyPromo, validate,
  paymentController.applyPromo
)

// ── History & detail ──────────────────────────────────────────────────────────
router.get('/',
  validatePaymentQuery, validate,
  paymentController.getPayments
)

router.get('/:id',
  validatePaymentId, validate,
  paymentController.getPayment
)

// ── Mark refunded (staff confirms manual refund done) ─────────────────────────
router.patch('/:id/mark-refunded',
  verifyRole('owner', 'superadmin'),
  validatePaymentId, validate,
  paymentController.markRefunded
)

export default router