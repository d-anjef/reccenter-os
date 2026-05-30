import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as refundService from './refund.service.js'

export const requestRefund = asyncHandler(async (req, res) => {
  const { bookingId, paymentId, reason } = req.body
  const refund = await refundService.requestRefund({ bookingId, paymentId, memberId: req.user._id, centerId: req.tenant._id, reason })
  res.status(201).json(new ApiResponse(201, 'Refund request submitted', refund))
})

export const approveRefund = asyncHandler(async (req, res) => {
  const refund = await refundService.approveRefund(req.params.id, req.tenant._id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Refund approved', refund))
})

export const rejectRefund = asyncHandler(async (req, res) => {
  const refund = await refundService.rejectRefund(req.params.id, req.tenant._id, req.user._id, req.body.notes)
  res.status(200).json(new ApiResponse(200, 'Refund rejected', refund))
})

export const getRefunds = asyncHandler(async (req, res) => {
  const result = await refundService.getRefunds(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Refunds retrieved', result))
})