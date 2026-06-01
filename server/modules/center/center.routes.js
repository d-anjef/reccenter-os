import { Router }              from 'express'
import { body, param }         from 'express-validator'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { upload }              from '../../middleware/upload.middleware.js'
import * as centerController   from './center.controller.js'

const router = Router()

// ─── Public Routes (BEFORE auth middleware) ───────────────────────────────────
router.get('/public/:slug',    centerController.getPublicCenter)
router.get('/public/resolve',  centerController.resolvePublicCenter)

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

export default router