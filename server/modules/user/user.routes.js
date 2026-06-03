import { Router }              from 'express'
import { param }               from 'express-validator'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { upload }              from '../../middleware/upload.middleware.js'
import * as userController     from './user.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

// ─── Own profile ──────────────────────────────────────────────────────────────
router.get('/me',         userController.getMyProfile)
router.patch('/me',       userController.updateMyProfile)
router.post('/me/photo',  upload.single('photo'), userController.uploadProfilePhoto)

// ─── Pending approvals (owner/admin) ──────────────────────────────────────────
router.get('/pending-approvals',
  verifyRole('owner', 'staff', 'superadmin'),
  userController.getPendingApprovals
)

// ─── Member lookup for staff check-ins ────────────────────────────────────────
router.get(
  '/lookup/:memberId',
  verifyRole('owner', 'staff', 'superadmin'),
  param('memberId').isMongoId().withMessage('Invalid member ID'),
  validate,
  userController.lookupMemberForCheckIn
)

// ─── Owner / Staff / Admin ────────────────────────────────────────────────────
router.get('/',
  verifyRole('owner', 'staff', 'superadmin'),
  userController.getAllUsers
)

router.get('/:id',
  verifyRole('owner', 'staff', 'superadmin'),
  param('id').isMongoId(), validate,
  userController.getUser
)

router.patch('/:id',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  userController.updateUser
)

router.patch('/:id/deactivate',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  userController.deactivateUser
)

router.patch('/:id/reactivate',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  userController.reactivateUser
)

export default router