import { Router } from 'express'
import {
  verifyToken,
  verifyRole,
} from '../../middleware/auth.middleware.js'
import { enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant from '../../middleware/tenant.middleware.js'
import { validate } from '../../middleware/validate.middleware.js'
import {
  validateCreateBooking,
  validateCancelBooking,
  validateRescheduleBooking,
  validateBookingId,
  validateGetBookings,
  validateBlockSlot,
} from './booking.validation.js'
import * as bookingController from './booking.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/available-slots', bookingController.getAvailableSlots)

router.get(
  '/',
  validateGetBookings,
  validate,
  bookingController.getBookings
)

router.get(
  '/pending-cash',
  verifyRole('staff', 'owner', 'superadmin'),
  bookingController.getPendingCashBookings
)

router.get(
  '/loyalty',
  verifyRole('member'),
  bookingController.getLoyaltyStatus
)

router.get(
  '/:id',
  validateBookingId,
  validate,
  bookingController.getBooking
)

router.post(
  '/',
  enforceFirstLoginChange,
  verifyRole('member'),
  validateCreateBooking,
  validate,
  bookingController.createBooking
)

router.patch(
  '/:id/cancel',
  enforceFirstLoginChange,
  validateCancelBooking,
  validate,
  bookingController.cancelBookingWithOptions
)

router.patch(
  '/:id/reschedule',
  enforceFirstLoginChange,
  validateRescheduleBooking,
  validate,
  bookingController.rescheduleBooking
)

router.post(
  '/block',
  verifyRole('staff', 'owner', 'superadmin'),
  validateBlockSlot,
  validate,
  bookingController.blockSlot
)

router.post(
  '/:id/confirm-payment',
  verifyRole('staff', 'owner', 'superadmin'),
  bookingController.confirmCashPayment
)

router.post(
  '/:id/generate-slots',
  verifyRole('staff', 'owner', 'superadmin'),
  bookingController.generateRecurringSlots
)

router.post(
  '/:id/confirm-booking',
  verifyRole('staff', 'owner', 'superadmin'),
  bookingController.confirmBookingOnly
)

router.post(
  '/:id/confirm-tentative',
  enforceFirstLoginChange,
  verifyRole('member'),
  validateBookingId,
  validate,
  bookingController.confirmTentativeBooking
)
export default router