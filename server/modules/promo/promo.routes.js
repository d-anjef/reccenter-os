import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as promoController    from './promo.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/', promoController.getPromos)

router.post('/',
  verifyRole('owner', 'superadmin'),
  body('code').trim().notEmpty().toUpperCase(),
  body('type').isIn(['percent', 'fixed']),
  body('value').isFloat({ min: 0 }),
  body('validFrom').notEmpty().isISO8601(),
  body('validTo').notEmpty().isISO8601(),
  validate,
  promoController.createPromo
)

router.patch('/:id',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  promoController.updatePromo
)

router.patch('/:id/deactivate',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(), validate,
  promoController.deactivatePromo
)

export default router