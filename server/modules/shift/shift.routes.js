import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as shiftController    from './shift.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/', shiftController.getShifts)

router.post('/',
  verifyRole('owner', 'superadmin'),
  body('staffId').notEmpty().isMongoId(),
  body('date').notEmpty().isISO8601(),
  body('startTime').notEmpty().matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  body('endTime').notEmpty().matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  validate,
  shiftController.createShift
)

router.patch('/:id/clock-in',
  verifyRole('staff', 'owner'),
  param('id').isMongoId(), validate,
  shiftController.clockIn
)

router.patch('/:id/clock-out',
  verifyRole('staff', 'owner'),
  param('id').isMongoId(), validate,
  shiftController.clockOut
)

export default router