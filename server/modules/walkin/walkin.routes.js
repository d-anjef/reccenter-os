import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body }                from 'express-validator'
import * as walkinController   from './walkin.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(verifyRole('staff', 'owner', 'superadmin'))

router.post('/',
  body('name').trim().notEmpty().withMessage('Name is required'),
  
  body('phone')
  .trim()
  .notEmpty().withMessage('Phone is required')
  .isMobilePhone(['ne-NP', 'en-IN', 'any']).withMessage('Invalid phone number'),
  
  body('facilityId').notEmpty().isMongoId(),
  body('date').notEmpty().isISO8601(),
  body('startTime').notEmpty().matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  body('endTime').notEmpty().matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  body('amountPaid').isFloat({ min: 0 }),
  body('paymentMethod').isIn(['cash', 'esewa', 'khalti']),
  validate,
  walkinController.createWalkIn
)
router.get('/', walkinController.getWalkIns)

export default router