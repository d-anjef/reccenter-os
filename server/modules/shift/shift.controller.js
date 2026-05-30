import asyncHandler     from '../../utils/asyncHandler.js'
import ApiResponse      from '../../utils/ApiResponse.js'
import * as shiftService from './shift.service.js'

export const createShift = asyncHandler(async (req, res) => {
  const shift = await shiftService.createShift(req.tenant._id, req.body)
  res.status(201).json(new ApiResponse(201, 'Shift created successfully', shift))
})

export const getShifts = asyncHandler(async (req, res) => {
  const result = await shiftService.getShifts(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Shifts retrieved', result))
})

export const clockIn = asyncHandler(async (req, res) => {
  const shift = await shiftService.clockIn(req.params.id, req.user._id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Clocked in successfully', shift))
})

export const clockOut = asyncHandler(async (req, res) => {
  const shift = await shiftService.clockOut(req.params.id, req.user._id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Clocked out successfully', shift))
})