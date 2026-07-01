import { Router }              from 'express'
import { body, param, query }  from 'express-validator'
import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import * as ctrl               from './broadcast.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)
router.use(verifyRole('owner', 'superadmin'))

router.get('/preview',
  query('audienceFilter').optional().isIn(['all', 'active', 'trusted', 'inactive_30d', 'facility']),
  validate,
  ctrl.previewAudience
)

router.post('/',
  body('subject').isString().trim().isLength({ min: 3, max: 200 }),
  body('message').isString().trim().isLength({ min: 10, max: 5000 }),
  body('audienceFilter').optional().isIn(['all', 'active', 'trusted', 'inactive_30d', 'facility']),
  body('channels').isObject(),
  body('channels.email').optional().isBoolean(),
  body('channels.push').optional().isBoolean(),
  validate,
  ctrl.sendBroadcast
)

router.get('/', ctrl.getBroadcastHistory)

router.get('/:id',
  param('id').isMongoId(),
  validate,
  ctrl.getBroadcastById
)

export default router