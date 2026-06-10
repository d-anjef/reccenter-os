import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as attendanceService from './attendance.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

// ─── QR Check-in ──────────────────────────────────────────────────────────────
export const qrCheckIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const staffId  = req.user._id

  // Step 1: Resolve member from QR
  const { member } = await attendanceService.qrCheckIn({
    qrPayload: req.body.qrPayload,
    centerId,
    staffId,
  })

  // Step 2: Actually check them in
  const result = await attendanceService.processCheckIn({
    memberId  : member._id,
    centerId,
    facilityId: req.body.facilityId,
    bookingId : req.body.bookingId || null,
    staffId,
    method    : 'qr',
  })

  res.status(200).json(new ApiResponse(200, 'Check-in successful', result))
})

// ─── Manual Check-in ──────────────────────────────────────────────────────────
export const manualCheckIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.manualCheckIn({
    searchQuery: req.body.searchQuery,
    facilityId : req.body.facilityId,
    centerId,
    staffId    : req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Manual check-in recorded', result))
})

// ─── Check-out ────────────────────────────────────────────────────────────────
export const checkOut = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const attendance = await attendanceService.checkOut({
    attendanceId: req.params.id,
    centerId,
    staffId     : req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Check-out successful', attendance))
})

// ─── Verify Student ID ────────────────────────────────────────────────────────
export const verifyStudentId = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.verifyStudentId({
    bookingId: req.body.bookingId,
    centerId,
    staffId  : req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Student verified', result))
})

// ─── List Attendance ──────────────────────────────────────────────────────────
export const getAttendance = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.getAttendance(req.user, centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Attendance retrieved', result))
})

// ─── Facility Occupancy ───────────────────────────────────────────────────────
export const getFacilityOccupancy = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.getFacilityOccupancy(
    req.params.facilityId,
    centerId
  )
  res.status(200).json(new ApiResponse(200, 'Occupancy retrieved', result))
})