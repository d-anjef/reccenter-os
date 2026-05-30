import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import { enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { param }               from 'express-validator'
import { upload, uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'
import * as userService        from './user.service.js'
import * as userController     from './user.controller.js'
import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

// ── Own profile ───────────────────────────────────────────────────────────────
router.get('/me',   userController.getMyProfile)
router.patch('/me', userController.updateMyProfile)

router.post(
  '/me/photo',
  upload.single('photo'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'No image file provided')

    const result = await uploadBufferToCloudinary(
      req.file.buffer,
      'profiles',
      { public_id: `profile_${req.user._id}`, overwrite: true }
    )

    const user = await userService.updateMyProfile(req.user._id, {
      profilePhoto: result.secure_url,
    })

    res.status(200).json(new ApiResponse(200, 'Profile photo updated', { profilePhoto: user.profilePhoto }))
  })
)

// ── Owner / Staff / Admin ─────────────────────────────────────────────────────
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

export default router