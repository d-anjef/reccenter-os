import { Router }                  from 'express'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant               from '../../middleware/tenant.middleware.js'
import { validate }                from '../../middleware/validate.middleware.js'
import {
  validateCreatePlan,
  validatePurchaseMembership,
  validateFreezeRequest,
  validateMembershipId,
  validatePlanId,
} from './membership.validation.js'
import * as membershipController from './membership.controller.js'

const router = Router()

// Tenant resolution runs on every request below
router.use(resolveTenant)

// ─── Public (no auth) ────────────────────────────────────────────────────────
router.get('/plans/public', membershipController.getPublicPlans)

// ─── Authenticated routes below ──────────────────────────────────────────────
router.use(verifyToken)
router.use(enforceFirstLoginChange)

// ─── Plans (read by any authenticated user, write by owner) ──────────────────
router.get('/plans',
  membershipController.getPlans
)

router.get('/plans/:id',
  validatePlanId,
  validate,
  membershipController.getPlan
)

router.post('/plans',
  verifyRole('owner', 'superadmin'),
  validateCreatePlan,
  validate,
  membershipController.createPlan
)

router.patch('/plans/:id',
  verifyRole('owner', 'superadmin'),
  validatePlanId,
  validate,
  membershipController.updatePlan
)

router.patch('/plans/:id/deactivate',
  verifyRole('owner', 'superadmin'),
  validatePlanId,
  validate,
  membershipController.deactivatePlan
)

// ─── Member Memberships ──────────────────────────────────────────────────────
router.post('/',
  verifyRole('member'),
  validatePurchaseMembership,
  validate,
  membershipController.purchaseMembership
)

router.get('/my',
  verifyRole('member'),
  membershipController.getMyMemberships
)

router.get('/',
  verifyRole('owner', 'staff', 'superadmin'),
  membershipController.getAllMemberships
)

router.get('/:id',
  validateMembershipId,
  validate,
  membershipController.getMembership
)

// ─── Freeze ──────────────────────────────────────────────────────────────────
router.post('/:id/freeze-request',
  verifyRole('member'),
  validateFreezeRequest,
  validate,
  membershipController.requestFreeze
)

router.patch('/:id/freeze-approve',
  verifyRole('owner', 'superadmin'),
  validateMembershipId,
  validate,
  membershipController.approveFreeze
)

router.patch('/:id/freeze-reject',
  verifyRole('owner', 'superadmin'),
  validateMembershipId,
  validate,
  membershipController.rejectFreeze
)
router.get('/me', membershipController.getMyMemberships)
export default router