import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { body, param }         from 'express-validator'
import * as ratingController   from './rating.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/', ratingController.getRatings)

router.post('/',
  verifyRole('member'),
  body('bookingId').notEmpty().isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim().isLength({ max: 500 }),
  validate,
  ratingController.submitRating
)

router.patch('/:id/respond',
  verifyRole('owner', 'superadmin'),
  param('id').isMongoId(),
  body('response').notEmpty().trim().isLength({ max: 500 }),
  validate,
  ratingController.respondToRating
)

export default router