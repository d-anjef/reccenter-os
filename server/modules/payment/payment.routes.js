import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { upload }              from '../../middleware/upload.middleware.js'
import {
  validateInitiatePayment,
  validateVerifyEsewa,
  validateVerifyKhalti,
  validateConfirmCash,
  validateApplyPromo,
  validatePaymentId,
  validatePaymentQuery,
  validateBankTransferUpload,
  validateRejectBankTransfer,
} from './payment.validation.js'
import * as paymentController  from './payment.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

// ════════════════════════════════════════════════════════════
// SPECIFIC ROUTES FIRST (no :id params)
// ════════════════════════════════════════════════════════════

// ─── Methods ────────────────────────────────────────────────
router.get('/methods', paymentController.getCenterPaymentMethods)

// ─── Esewa ──────────────────────────────────────────────────
router.post('/esewa/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateEsewa
)
router.post('/esewa/verify',
  validateVerifyEsewa, validate,
  paymentController.verifyEsewa
)

// ─── Khalti ─────────────────────────────────────────────────
router.post('/khalti/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateKhalti
)
router.post('/khalti/verify',
  validateVerifyKhalti, validate,
  paymentController.verifyKhalti
)

// ─── Bank Transfer ──────────────────────────────────────────
router.post('/bank-transfer/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateBankTransfer
)

router.get('/bank-transfer/pending',
  verifyRole('staff', 'owner', 'superadmin'),
  paymentController.getPendingBankTransfers
)

router.post('/bank-transfer/:id/proof',
  upload.single('proof'),
  validateBankTransferUpload, validate,
  paymentController.uploadBankTransferProof
)

router.patch('/bank-transfer/:id/verify',
  verifyRole('staff', 'owner', 'superadmin'),
  validatePaymentId, validate,
  paymentController.verifyBankTransfer
)

router.patch('/bank-transfer/:id/reject',
  verifyRole('staff', 'owner', 'superadmin'),
  validateRejectBankTransfer, validate,
  paymentController.rejectBankTransfer
)

// ─── QR Payment ─────────────────────────────────────────────
router.post('/qr/initiate',
  validateInitiatePayment, validate,
  paymentController.initiateQRPayment
)

router.post('/qr/:id/proof',
  upload.single('proof'),
  paymentController.uploadQRProof
)

// ─── Cash ───────────────────────────────────────────────────
router.patch('/cash/:id/confirm',
  verifyRole('staff', 'owner', 'superadmin'),
  validateConfirmCash, validate,
  paymentController.confirmCash
)

// ─── Promo ──────────────────────────────────────────────────
router.post('/apply-promo',
  validateApplyPromo, validate,
  paymentController.applyPromo
)

// ════════════════════════════════════════════════════════════
// LIST + GENERIC :id ROUTES LAST
// ════════════════════════════════════════════════════════════

router.get('/',
  validatePaymentQuery, validate,
  paymentController.getPayments
)

router.get('/:id',
  validatePaymentId, validate,
  paymentController.getPayment
)

router.get('/:id/invoice',
  validatePaymentId, validate,
  paymentController.getInvoice
)

router.patch('/:id/mark-refunded',
  verifyRole('owner', 'superadmin'),
  validatePaymentId, validate,
  paymentController.markRefunded
)

export default router