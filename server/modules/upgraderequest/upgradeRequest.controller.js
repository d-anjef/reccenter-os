// server/modules/upgradeRequest/upgradeRequest.controller.js

import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse from '../../utils/ApiResponse.js'
import ApiError from '../../utils/ApiError.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'
import * as service from './upgradeRequest.service.js'

// ────── OWNER ──────
export const submitRequest = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    throw new ApiError(400, 'Payment proof image is required')
  }

  // Upload buffer → Cloudinary → get secure URL
  const uploadResult = await uploadBufferToCloudinary(
    req.file.buffer,
    'reccenter/upgrade-proofs',
    { resource_type: 'image' }
  )

  const proofUrl = uploadResult.secure_url
  if (!proofUrl) throw new ApiError(500, 'Failed to upload proof to Cloudinary')

  const data = await service.submitUpgradeRequest({
    centerId: req.tenant?._id || req.centerId,
    requestedBy: req.user._id,
    requestedPlan: req.body.requestedPlan,
    paymentMethod: req.body.paymentMethod,
    transactionId: req.body.transactionId,
    proofUrl,
    notes: req.body.notes,
  })

  res.status(201).json(new ApiResponse(201, 'Upgrade request submitted', data))
})

export const getMyRequests = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id || req.centerId
  const data = await service.getMyUpgradeRequests(centerId)
  res.status(200).json(new ApiResponse(200, 'My requests retrieved', data))
})

export const cancelMyRequest = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id || req.centerId
  await service.cancelUpgradeRequest(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Request cancelled', null))
})

// ────── SUPERADMIN ──────
export const getAllRequests = asyncHandler(async (req, res) => {
  const data = await service.getAllUpgradeRequests({
    status: req.query.status,
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
  })
  res.status(200).json(new ApiResponse(200, 'Upgrade requests retrieved', data))
})

export const approveRequest = asyncHandler(async (req, res) => {
  const data = await service.approveUpgradeRequest(req.params.id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Request approved', data))
})

export const rejectRequest = asyncHandler(async (req, res) => {
  const data = await service.rejectUpgradeRequest(
    req.params.id,
    req.user._id,
    req.body.rejectionReason
  )
  res.status(200).json(new ApiResponse(200, 'Request rejected', data))
})

export const getRequestById = asyncHandler(async (req, res) => {
  const data = await service.getRequestById(req.params.id)
  res.status(200).json(new ApiResponse(200, 'Request retrieved', data))
})