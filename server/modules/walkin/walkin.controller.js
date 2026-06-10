import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as walkinService from './walkin.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const createWalkIn = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { facilityId, name, phone, date, startTime, endTime, paymentMethod, amountPaid } = req.body
  const walkin = await walkinService.createWalkIn({
    centerId,
    facilityId,
    staffId: req.user._id,
    name, phone, date, startTime, endTime, paymentMethod, amountPaid,
  })
  res.status(201).json(new ApiResponse(201, 'Walk-in recorded', walkin))
})

export const getWalkIns = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await walkinService.getWalkIns(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Walk-ins retrieved', result))
})