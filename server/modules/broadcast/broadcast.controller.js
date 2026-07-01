import asyncHandler        from '../../utils/asyncHandler.js'
import ApiResponse         from '../../utils/ApiResponse.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'
import * as service        from './broadcast.service.js'

export const previewAudience = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await service.previewAudience({
    centerId,
    audienceFilter: req.query.audienceFilter ?? 'all',
    facilityTypes : req.query.facilityTypes?.split(',') ?? [],
  })
  res.status(200).json(new ApiResponse(200, 'Preview retrieved', result))
})

export const sendBroadcast = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await service.sendBroadcast({
    centerId,
    sentBy        : req.user._id,
    subject       : req.body.subject,
    message       : req.body.message,
    audienceFilter: req.body.audienceFilter,
    facilityTypes : req.body.facilityTypes,
    channels      : req.body.channels ?? { email: true, push: false },
  })
  res.status(201).json(new ApiResponse(201, 'Broadcast queued', result))
})

export const getBroadcastHistory = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await service.getBroadcastHistory(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Broadcasts retrieved', result))
})

export const getBroadcastById = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await service.getBroadcastById(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Broadcast retrieved', result))
})