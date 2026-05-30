import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import { enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import {
  validateCreateBooking,
  validateCancelBooking,
  validateRescheduleBooking,
  validateBookingId,
  validateGetBookings,
  validateBlockSlot,
} from './booking.validation.js'
import * as bookingController  from './booking.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

// ── Member + Staff + Owner ────────────────────────────────────────────────────
router.get('/',
  validateGetBookings,
  validate,
  bookingController.getBookings
)

router.get('/pending-cash',
  verifyRole('staff', 'owner', 'superadmin'),
  bookingController.getPendingCashBookings
)

router.get('/:id',
  validateBookingId,
  validate,
  bookingController.getBooking
)

// ── Member ────────────────────────────────────────────────────────────────────
router.post('/',
  verifyRole('member'),
  validateCreateBooking,
  validate,
  bookingController.createBooking
)

router.patch('/:id/cancel',
  validateCancelBooking,
  validate,
  bookingController.cancelBooking
)

router.patch('/:id/reschedule',
  validateRescheduleBooking,
  validate,
  bookingController.rescheduleBooking
)

// ── Staff / Owner ─────────────────────────────────────────────────────────────
router.post('/block',
  verifyRole('staff', 'owner', 'superadmin'),
  validateBlockSlot,
  validate,
  bookingController.blockSlot
)

export default router