import asyncHandler     from '../../utils/asyncHandler.js'
import ApiResponse      from '../../utils/ApiResponse.js'
import * as shiftService from './shift.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const createShift = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const shift = await shiftService.createShift(centerId, req.body)
  res.status(201).json(new ApiResponse(201, 'Shift created', shift))
})

export const getShifts = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await shiftService.getShifts(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Shifts retrieved', result))
})

export const clockIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const shift = await shiftService.clockIn(req.params.id, req.user._id, centerId)
  res.status(200).json(new ApiResponse(200, 'Clocked in', shift))
})

export const clockOut = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const shift = await shiftService.clockOut(req.params.id, req.user._id, centerId)
  res.status(200).json(new ApiResponse(200, 'Clocked out', shift))
})