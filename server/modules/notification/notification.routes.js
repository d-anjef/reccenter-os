// server/modules/notification/notification.routes.js

import { Router }      from 'express'
import { verifyToken } from '../../middleware/auth.middleware.js'
import { param }       from 'express-validator'
import { validate }    from '../../middleware/validate.middleware.js'
import * as ctrl       from './notification.controller.js'

const router = Router()

router.use(verifyToken)

router.get('/',             ctrl.getMyNotifications)
router.get('/unread-count', ctrl.getUnreadCount)
router.patch('/read-all',   ctrl.markAllAsRead)
router.patch('/:id/read',
  param('id').isMongoId().withMessage('Invalid notification ID'),
  validate,
  ctrl.markAsRead
)

export default router