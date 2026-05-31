import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as centerController   from './center.controller.js'

const router = Router()

// ── Super Admin — all centers ─────────────────────────────────────────────────
router.get('/',
  verifyToken,
  verifyRole('superadmin'),
  centerController.getAllCenters
)

// ── Tenant-scoped routes ──────────────────────────────────────────────────────
router.use(resolveTenant)
router.use(verifyToken)

router.get('/current',
  centerController.getCenter
)

router.patch('/current',
  verifyRole('owner', 'superadmin'),
  centerController.updateCenter
)

router.patch('/current/verify-domain',
  verifyRole('owner', 'superadmin'),
  body('customDomain').notEmpty().isFQDN().withMessage('Invalid domain format'),
  validate,
  centerController.verifyDomain
)

router.patch('/current/facilities/:facilityType',
  verifyRole('owner', 'superadmin'),
  param('facilityType').isIn(['futsal', 'gym', 'swimming', 'cardio', 'zumba']),
  validate,
  centerController.toggleFacility
)

router.get('/public/:slug', centerController.getPublicCenter)
router.get('/public/resolve', centerController.resolvePublicCenter)

export default router