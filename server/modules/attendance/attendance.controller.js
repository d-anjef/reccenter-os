import asyncHandler         from '../../utils/asyncHandler.js'
import ApiResponse          from '../../utils/ApiResponse.js'
import * as attendanceService from './attendance.service.js'

export const qrCheckIn = asyncHandler(async (req, res) => {
  const { qrPayload, facilityId, bookingId } = req.body
  const { member } = await attendanceService.qrCheckIn({ qrPayload, centerId: req.tenant._id, staffId: req.user._id })

  const attendance = await attendanceService.processCheckIn({
    memberId: member._id, centerId: req.tenant._id,
    facilityId, staffId: req.user._id,
    method: 'qr', bookingId: bookingId ?? null,
  })

  res.status(201).json(new ApiResponse(201, 'Check-in successful', attendance))
})

export const manualCheckIn = asyncHandler(async (req, res) => {
  const attendance = await attendanceService.manualCheckIn({
    searchQuery: req.body.searchQuery,
    centerId   : req.tenant._id,
    facilityId : req.body.facilityId,
    staffId    : req.user._id,
  })
  res.status(201).json(new ApiResponse(201, 'Check-in successful', attendance))
})

export const checkOut = asyncHandler(async (req, res) => {
  const attendance = await attendanceService.checkOut({ attendanceId: req.params.id, centerId: req.tenant._id, staffId: req.user._id })
  res.status(200).json(new ApiResponse(200, 'Check-out recorded', attendance))
})

export const verifyStudentId = asyncHandler(async (req, res) => {
  const result = await attendanceService.verifyStudentId({ bookingId: req.body.bookingId, centerId: req.tenant._id })
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const getAttendance = asyncHandler(async (req, res) => {
  const result = await attendanceService.getAttendance(req.user, req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Attendance retrieved', result))
})

export const getFacilityOccupancy = asyncHandler(async (req, res) => {
  const result = await attendanceService.getFacilityOccupancy(req.params.facilityId, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Occupancy retrieved', result))
})