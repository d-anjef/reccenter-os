import asyncHandler        from '../../utils/asyncHandler.js'
import ApiResponse         from '../../utils/ApiResponse.js'
import * as bookingService from './booking.service.js'

// ─── Helper — resolves centerId from tenant or user ───────────────────────────
const resolveCenterId = (req) => req.tenant?._id ?? req.user?.centerId

// ─── Controllers ──────────────────────────────────────────────────────────────

export const createBooking = asyncHandler(async (req, res) => {
  const { facilityId, bookingType, date, startTime, paymentMethod, players, ticketCategory, studentIdNumber } = req.body

  const result = await bookingService.createSlotBooking({
    facilityId,
    centerId: resolveCenterId(req),
    memberId: req.user._id,
    date, startTime, paymentMethod, players,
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

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, resolveCenterId(req), req.user, req.body.reason)
  res.status(200).json(new ApiResponse(200, 'Booking cancelled', booking))
})

export const rescheduleBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.rescheduleBooking(
    req.params.id,
    resolveCenterId(req),
    { newDate: req.body.newDate, newStartTime: req.body.newStartTime },
    req.user
  )
  res.status(200).json(new ApiResponse(200, 'Booking rescheduled', booking))
})

export const blockSlot = asyncHandler(async (req, res) => {
  const { facilityId, date, startTime, endTime, notes } = req.body
  const booking = await bookingService.blockSlot(
    resolveCenterId(req),
    facilityId,
    { date, startTime, endTime, reason: notes },
    req.user._id
  )
  res.status(201).json(new ApiResponse(201, 'Slot blocked', booking))
})

export const getPendingCashBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getPendingCashBookings(resolveCenterId(req), req.query)
  res.status(200).json(new ApiResponse(200, 'Pending cash bookings retrieved', result))
})

export const getBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(
    req.user,                // 1st: requestingUser
    resolveCenterId(req),    // 2nd: centerId
    req.query                // 3rd: query
  )
  res.status(200).json(new ApiResponse(200, 'Bookings retrieved', result))
})