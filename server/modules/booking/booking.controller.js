import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse from '../../utils/ApiResponse.js'
import * as bookingService from './booking.service.js'
import * as loyaltyService from '../loyalty/loyalty.service.js'

const resolveCenterId = (req) => req.tenant?._id ?? req.user?.centerId

export const createBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.createBooking({
    ...req.body,
    centerId: resolveCenterId(req),
    memberId: req.user._id,
  })

  res.status(201).json(new ApiResponse(201, 'Booking created', result))
})

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(
    req.params.id,
    resolveCenterId(req),
    req.user
  )
  res.status(200).json(new ApiResponse(200, 'Booking retrieved', booking))
})

export const getBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(
    req.user,
    resolveCenterId(req),
    req.query
  )
  res.status(200).json(new ApiResponse(200, 'Bookings retrieved', result))
})

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(
    req.params.id,
    resolveCenterId(req),
    req.user,
    req.body.reason
  )
  res.status(200).json(new ApiResponse(200, 'Booking cancelled', booking))
})

export const rescheduleBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.rescheduleBooking(
    req.params.id,
    resolveCenterId(req),
    req.user,
    { newDate: req.body.newDate, newStartTime: req.body.newStartTime }
  )
  res.status(200).json(new ApiResponse(200, 'Booking rescheduled', booking))
})

export const blockSlot = asyncHandler(async (req, res) => {
  const { facilityId, date, startTime, endTime, notes } = req.body
  const booking = await bookingService.blockSlot(
    {
      facilityId,
      centerId: resolveCenterId(req),
      date,
      startTime,
      endTime,
      notes,
    },
    req.user._id
  )
  res.status(201).json(new ApiResponse(201, 'Slot blocked', booking))
})

export const getPendingCashBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getPendingCashBookings(
    resolveCenterId(req),
    req.query
  )
  res
    .status(200)
    .json(new ApiResponse(200, 'Pending cash bookings retrieved', result))
})

export const confirmCashPayment = asyncHandler(async (req, res) => {
  const result = await bookingService.confirmPayment(
    req.params.id,
    req.user._id
  )
  res.status(200).json(new ApiResponse(200, 'Payment confirmed', result))
})

export const getAvailableSlots = asyncHandler(async (req, res) => {
  const { facilityId, date } = req.query
  const result = await bookingService.getAvailableSlots(facilityId, date)
  res.status(200).json(new ApiResponse(200, 'Available slots retrieved', result))
})

export const getLoyaltyStatus = asyncHandler(async (req, res) => {
  const result = await loyaltyService.getLoyaltyStatus(
    resolveCenterId(req),
    req.user._id
  )
  res.status(200).json(new ApiResponse(200, 'Loyalty status retrieved', result))
})

export const generateRecurringSlots = asyncHandler(async (req, res) => {
  const result = await bookingService.generateRecurringSlots(req.params.id)
  res
    .status(200)
    .json(new ApiResponse(200, 'Recurring slots generated', result))
})
export const confirmBookingOnly = asyncHandler(async (req, res) => {
  const result = await bookingService.confirmBookingOnly(
    req.params.id,
    req.user._id
  )
  res
    .status(200)
    .json(new ApiResponse(200, 'Booking confirmed — payment still due', result))
})

export const confirmTentativeBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.confirmTentativeBooking(req.params.id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Booking confirmed', result))
})

export const cancelBookingWithOptions = asyncHandler(async (req, res) => {
  const { reason, isEmergency, emergencyReason } = req.body
  const centerId = resolveCenterId(req)
  const booking  = await bookingService.cancelBooking(
    req.params.id, centerId, req.user, reason,
    { isEmergency: !!isEmergency, emergencyReason }
  )
  res.status(200).json(new ApiResponse(200, 'Booking cancelled', booking))
})

export const previewRecurring = asyncHandler(async (req, res) => {
  const result = await bookingService.previewRecurringBooking({
    ...req.body,
    centerId: resolveCenterId(req),
    memberId: req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Preview generated', result))
})

export const cancelRecurringSession = asyncHandler(async (req, res) => {
  const result = await bookingService.cancelRecurringSession(
    req.params.parentId,
    req.params.sessionId,
    resolveCenterId(req),
    req.user
  )
  res.status(200).json(new ApiResponse(200, 'Session cancelled', result))
})

export const getRecurringSessions = asyncHandler(async (req, res) => {
  const result = await bookingService.getRecurringSessions(
    req.params.parentId,
    resolveCenterId(req),
    req.user
  )
  res.status(200).json(new ApiResponse(200, 'Sessions retrieved', result))
})

export const cancelRecurringSeries = asyncHandler(async (req, res) => {
  const result = await bookingService.cancelRecurringSeries(
    req.params.parentId,
    resolveCenterId(req),
    req.user,
    { reason: req.body.reason }
  )
  res.status(200).json(new ApiResponse(200, 'Recurring series cancelled', result))
})

export const getRecurringCancelPreview = asyncHandler(async (req, res) => {
  const result = await bookingService.getRecurringSeriesCancelPreview(
    req.params.parentId,
    resolveCenterId(req),
    req.user
  )
  res.status(200).json(new ApiResponse(200, 'Cancel preview retrieved', result))
})