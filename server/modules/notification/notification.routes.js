import { Router }    from 'express'
import { verifyToken } from '../../middleware/auth.middleware.js'
import { param }     from 'express-validator'
import { validate }  from '../../middleware/validate.middleware.js'
import * as notificationController from './notification.controller.js'

const router = Router()

router.use(verifyToken)

router.get('/',
  notificationController.getNotifications
)

router.patch('/:id/read',
  param('id').isMongoId().withMessage('Invalid notification ID'),
  validate,
  notificationController.markAsRead
)

router.patch('/read-all',
  notificationController.markAllAsRead
)

export default router