import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as attendanceService from './attendance.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const qrCheckIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { member } = await attendanceService.qrCheckIn({
    qrPayload: req.body.qrPayload,
    centerId,
    staffId: req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Check-in successful', {
    memberId  : member._id,
    centerId,
  }))
})

export const manualCheckIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.manualCheckIn({
    centerId,
    ...req.body,
  })
  res.status(200).json(new ApiResponse(200, 'Manual check-in recorded', result))
})

export const checkOut = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const attendance = await attendanceService.checkOut({
    attendanceId: req.params.id,
    centerId,
    staffId: req.user._id,
  })
  res.status(200).json(new ApiResponse(200, 'Check-out successful', attendance))
})

export const verifyStudentId = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.verifyStudentId({
    bookingId: req.body.bookingId,
    centerId,
  })
  res.status(200).json(new ApiResponse(200, 'Student verified', result))
})

export const getAttendance = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.getAttendance(req.user, centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Attendance retrieved', result))
})

export const getFacilityOccupancy = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await attendanceService.getFacilityOccupancy(req.params.facilityId, centerId)
  res.status(200).json(new ApiResponse(200, 'Occupancy retrieved', result))
})