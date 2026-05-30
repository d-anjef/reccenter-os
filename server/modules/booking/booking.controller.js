import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as bookingService from './booking.service.js'

export const createBooking = asyncHandler(async (req, res) => {
  const { facilityId, bookingType, date, startTime, paymentMethod, players, ticketCategory, studentIdNumber } = req.body

  const result = await bookingService.createBooking({
    facilityId, centerId: req.tenant._id, memberId: req.user._id,
    bookingType, date, startTime, paymentMethod, players,
    ticketCategory, studentIdNumber,
    memberDateOfBirth: req.user.dateOfBirth,
  })

  res.status(201).json(new ApiResponse(201, 'Booking created', result))
})

export const getBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookings(req.user, req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Bookings retrieved', result))
})

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.tenant._id, req.user)
  res.status(200).json(new ApiResponse(200, 'Booking retrieved', booking))
})

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.tenant._id, req.user, req.body.reason)
  res.status(200).json(new ApiResponse(200, 'Booking cancelled', booking))
})

export const rescheduleBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.rescheduleBooking(req.params.id, req.tenant._id, req.user, { newDate: req.body.newDate, newStartTime: req.body.newStartTime })
  res.status(200).json(new ApiResponse(200, 'Booking rescheduled', booking))
})

export const blockSlot = asyncHandler(async (req, res) => {
  const { facilityId, date, startTime, endTime, notes } = req.body
  const booking = await bookingService.blockSlot({ facilityId, centerId: req.tenant._id, date, startTime, endTime, notes }, req.user._id)
  res.status(201).json(new ApiResponse(201, 'Slot blocked', booking))
})

export const getPendingCashBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getPendingCashBookings(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Pending cash bookings retrieved', result))
})