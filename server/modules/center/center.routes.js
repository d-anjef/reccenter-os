// server/modules/center/center.routes.js

import { Router }              from 'express'
import { body, param }         from 'express-validator'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { upload }              from '../../middleware/upload.middleware.js'
import * as centerController   from './center.controller.js'
import {
  getPaymentSettings,
  updatePaymentSettings,
  uploadPaymentQR,
  deletePaymentQR,
  addBankAccount,
  removeBankAccount,
  toggleBankAccount,
} from './centerpaymentSettings.js'
import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse  from '../../utils/ApiResponse.js'
import Center       from './center.model.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

const router = Router()

// ─── Public Routes (BEFORE auth middleware) ──────────────────────────────────
// Order matters: specific routes before parameterized
router.get('/public/resolve',  centerController.resolvePublicCenter)
router.get('/public/:slug',    centerController.getPublicCenter)

// ─── Super Admin ──────────────────────────────────────────────────────────────
router.get('/',
  verifyToken,
  verifyRole('superadmin'),
  centerController.getAllCenters
)

// ─── Tenant-scoped routes ─────────────────────────────────────────────────────
router.use(resolveTenant)
router.use(verifyToken)

router.get('/current',        centerController.getCenter)
router.get('/current/stats',  centerController.getCenterStats)

router.patch('/current',
  verifyRole('owner', 'superadmin'),
  centerController.updateCenter
)

// ─── Branding ─────────────────────────────────────────────────────────────────
router.patch('/current/branding',
  verifyRole('owner', 'superadmin'),
  centerController.updateBranding
)

router.post('/current/branding/logo',
  verifyRole('owner', 'superadmin'),
  upload.single('logo'),
  centerController.uploadLogo
)

router.post('/current/branding/favicon',
  verifyRole('owner', 'superadmin'),
  upload.single('favicon'),
  centerController.uploadFavicon
)

// ─── Operating Hours ──────────────────────────────────────────────────────────
router.patch('/current/operating-hours',
  verifyRole('owner', 'superadmin'),
  centerController.updateOperatingHours
)

router.post('/current/holidays',
  verifyRole('owner', 'superadmin'),
  body('date').notEmpty().isISO8601().withMessage('Valid date required'),
  validate,
  centerController.addHoliday
)

router.delete('/current/holidays/:date',
  verifyRole('owner', 'superadmin'),
  centerController.removeHoliday
)

// ─── Facility Toggle ──────────────────────────────────────────────────────────
router.patch('/current/facilities/:facilityType',
  verifyRole('owner', 'superadmin'),
  param('facilityType').isIn(['futsal', 'gym', 'swimming', 'cardio', 'zumba']),
  validate,
  centerController.toggleFacility
)

// ─── Custom Domain ────────────────────────────────────────────────────────────
router.patch('/current/verify-domain',
  verifyRole('owner', 'superadmin'),
  body('customDomain').notEmpty().isFQDN().withMessage('Invalid domain format'),
  validate,
  centerController.verifyDomain
)

// ─── Landing Page (owner editor) ──────────────────────────────────────────────
router.patch('/current/landing-page',
  verifyRole('owner', 'superadmin'),
  centerController.patchLandingPage
)

router.patch('/current/landing-page/visibility',
  verifyRole('owner', 'superadmin'),
  centerController.patchLandingVisibility
)

router.patch('/current/landing-page/order',
  verifyRole('owner', 'superadmin'),
  body('sectionOrder').isArray().withMessage('sectionOrder must be an array'),
  validate,
  centerController.patchLandingOrder
)

router.patch('/current/landing-page/:section',
  verifyRole('owner', 'superadmin'),
  param('section').isIn(['hero', 'about', 'gallery', 'testimonials', 'faqs', 'sectionLabels']),
  validate,
  centerController.patchLandingSection
)

router.post('/current/landing-page/upload',
  verifyRole('owner', 'superadmin'),
  upload.single('image'),
  centerController.uploadLandingImage
)

router.post('/current/landing-page/gallery',
  verifyRole('owner', 'superadmin'),
  upload.array('images', 10),
  centerController.uploadGalleryImages
)

router.delete('/current/landing-page/gallery/:index',
  verifyRole('owner', 'superadmin'),
  param('index').isInt({ min: 0 }).withMessage('Index must be a non-negative integer'),
  validate,
  centerController.deleteGalleryImage
)

router.post('/current/landing-page/reset',
  verifyRole('owner', 'superadmin'),
  centerController.resetLanding
)

// ─── Payment Settings (owner only) ───────────────────────────
router.get   ('/payment-settings',              verifyRole('owner'), getPaymentSettings)
router.patch ('/payment-settings',              verifyRole('owner'), updatePaymentSettings)
router.post  ('/payment-qr/:type',  upload.single('qr'), verifyRole('owner'), uploadPaymentQR)
router.delete('/payment-qr/:type',              verifyRole('owner'), deletePaymentQR)
router.post  ('/bank-accounts',                 verifyRole('owner'), addBankAccount)
router.delete('/bank-accounts/:accountId',      verifyRole('owner'), removeBankAccount)
router.patch ('/bank-accounts/:accountId/toggle', verifyRole('owner'), toggleBankAccount)

//Change Grace Period without editing DB
router.patch(
  '/booking-policy',
  verifyRole('owner', 'admin','staff'),
  asyncHandler(async (req, res) => {
    const { gracePeriodMinutes, cancellationCutoffMinutes, deposits, contactForCancellation } = req.body
    const centerId = resolveCenterId(req)

    const update = {}
    if (gracePeriodMinutes !== undefined) update['bookingPolicy.gracePeriodMinutes'] = gracePeriodMinutes
    if (cancellationCutoffMinutes !== undefined) update['bookingPolicy.cancellationCutoffMinutes'] = cancellationCutoffMinutes
    if (contactForCancellation?.phone !== undefined) update['bookingPolicy.contactForCancellation.phone'] = contactForCancellation.phone
    if (contactForCancellation?.whatsapp !== undefined) update['bookingPolicy.contactForCancellation.whatsapp'] = contactForCancellation.whatsapp
    if (deposits) Object.entries(deposits).forEach(([k, v]) => { update[`bookingPolicy.deposits.${k}`] = v })

    const center = await Center.findByIdAndUpdate(centerId, { $set: update }, { new: true })
    res.status(200).json(new ApiResponse(200, 'Policy updated', center.bookingPolicy))
  })
)
export default router