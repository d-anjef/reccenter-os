// server/modules/subscription/subscription.controller.js

import asyncHandler  from '../../utils/asyncHandler.js'
import ApiResponse   from '../../utils/ApiResponse.js'
import * as service  from './subscription.service.js'

// Owner: get their center's subscription
export const getMySubscription = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id || req.centerId
  const result   = await service.getSubscription(centerId)
  res.status(200).json(new ApiResponse(200, 'Subscription retrieved', result))
})

// SuperAdmin: get all subscriptions
export const getAllSubscriptions = asyncHandler(async (req, res) => {
  const subs = await service.getAllSubscriptionsAdmin(req.query)
  res.status(200).json(new ApiResponse(200, 'Subscriptions retrieved', subs))
})

// Owner: upgrade plan
export const upgradePlan = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id || req.centerId
  const result   = await service.changePlan(
    centerId,
    req.body.plan,
    req.user._id,
    req.user.role
  )
  res.status(200).json(new ApiResponse(200, 'Plan upgraded', result))
})

// SuperAdmin: suspend
export const suspendCenter = asyncHandler(async (req, res) => {
  await service.suspendCenter(req.params.centerId, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Center suspended', null))
})

// SuperAdmin: activate
export const activateCenter = asyncHandler(async (req, res) => {
  await service.reactivateCenter(req.params.centerId, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Center activated', null))
})