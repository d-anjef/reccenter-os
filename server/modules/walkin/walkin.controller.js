import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as walkinService from './walkin.service.js'

export const createWalkIn = asyncHandler(async (req, res) => {
  const { name, phone, facilityId, date, startTime, endTime, paymentMethod, amountPaid } = req.body
  const walkin = await walkinService.createWalkIn({ centerId: req.tenant._id, facilityId, staffId: req.user._id, name, phone, date, startTime, endTime, paymentMethod, amountPaid })
  res.status(201).json(new ApiResponse(201, 'Walk-in created', walkin))
})

export const getWalkIns = asyncHandler(async (req, res) => {
  const result = await walkinService.getWalkIns(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Walk-ins retrieved', result))
})