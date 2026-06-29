import { Router }              from 'express'
import { param }               from 'express-validator'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { upload }              from '../../middleware/upload.middleware.js'
import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import * as userController     from './user.controller.js'
import { setManualTier }       from '../reliability/reliability.service.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

router.get('/me',         userController.getMyProfile)
router.patch('/me',       userController.updateMyProfile)
router.post('/me/photo',  upload.single('photo'), userController.uploadProfilePhoto)

router.get('/pending-approvals',
  verifyRole('owner', 'staff', 'superadmin'),
  userController.getPendingApprovals
)

router.get(
  '/lookup/:memberId',
  verifyRole('owner', 'staff', 'superadmin'),
  param('memberId').isMongoId().withMessage('Invalid member ID'),
  validate,
  userController.lookupMemberForCheckIn
)

router.get('/',
  verifyRole('owner', 'staff', 'superadmin'),
  userController.getAllUsers
)

router.patch(
  '/:id/reliability-tier',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  asyncHandler(async (req, res) => {
    const result = await setManualTier(req.params.id, req.body.tier, req.user._id)
    res.status(200).json(new ApiResponse(200, 'Tier updated', result))
  })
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

export default router