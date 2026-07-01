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
  validatePreviewRecurring,
} from './booking.validation.js'
import * as bookingController from './booking.controller.js'
import asyncHandler          from '../../utils/asyncHandler.js'
import ApiResponse           from '../../utils/ApiResponse.js'
import { resolveCenterId }   from '../../utils/resolveCenterId.js'
import * as ownerBookingService from './booking.owner.service.js'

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

// ─── Owner Booking Management ─────────────────────────────────────────────
router.get(
  '/owner/summary',
  verifyRole('owner', 'superadmin'),
  asyncHandler(async (req, res) => {
    const centerId = resolveCenterId(req)
    const data = await ownerBookingService.getOwnerBookingSummary(centerId)
    res.json(new ApiResponse(200, 'Summary retrieved', data))
  })
)

router.get(
  '/owner/all',
  verifyRole('owner', 'superadmin', 'staff'),
  asyncHandler(async (req, res) => {
    const centerId = resolveCenterId(req)
    const data = await ownerBookingService.getOwnerBookings(centerId, req.query)
    res.json(new ApiResponse(200, 'Bookings retrieved', data))
  })
)

router.get(
  '/owner/calendar',
  verifyRole('owner', 'superadmin', 'staff'),
  asyncHandler(async (req, res) => {
    const centerId = resolveCenterId(req)
    const data = await ownerBookingService.getOwnerCalendar(centerId, req.query)
    res.json(new ApiResponse(200, 'Calendar retrieved', data))
  })
)

router.get(
  '/owner/cancellations',
  verifyRole('owner', 'superadmin'),
  asyncHandler(async (req, res) => {
    const centerId = resolveCenterId(req)
    const data = await ownerBookingService.getCancellationAudit(centerId, req.query)
    res.json(new ApiResponse(200, 'Cancellations retrieved', data))
  })
)

router.get(
  '/owner/member/:memberId',
  verifyRole('owner', 'superadmin', 'staff'),
  asyncHandler(async (req, res) => {
    const centerId  = resolveCenterId(req)
    const { memberId } = req.params
    const data = await ownerBookingService.getMemberBookingHistory(
      centerId,
      memberId,
      req.query
    )
    res.json(new ApiResponse(200, 'Member booking history retrieved', data))
  })
)

router.post(
  '/recurring/preview',
  verifyRole('member'),
  validatePreviewRecurring,
  validate,
  bookingController.previewRecurring
)

router.get(
  '/recurring/:parentId/sessions',
  bookingController.getRecurringSessions
)

router.patch(
  '/recurring/:parentId/sessions/:sessionId/cancel',
  bookingController.cancelRecurringSession
)
export default router