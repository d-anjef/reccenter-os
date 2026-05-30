import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import * as subscriptionService from './subscription.service.js'

export const getMySubscription = asyncHandler(async (req, res) => {
  const result = await subscriptionService.getSubscriptionByCenter(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Subscription retrieved', result))
})

export const getAllSubscriptions = asyncHandler(async (req, res) => {
  const result = await subscriptionService.getAllSubscriptions(req.query)
  res.status(200).json(new ApiResponse(200, 'Subscriptions retrieved', result))
})

export const upgradePlan = asyncHandler(async (req, res) => {
  const result = await subscriptionService.upgradePlan(req.tenant._id, req.body.plan)
  res.status(200).json(new ApiResponse(200, 'Plan upgraded', result))
})

export const suspendCenter = asyncHandler(async (req, res) => {
  await subscriptionService.suspendSubscription(req.params.centerId)
  res.status(200).json(new ApiResponse(200, 'Center suspended', null))
})

export const activateCenter = asyncHandler(async (req, res) => {
  await subscriptionService.activateSubscription(req.params.centerId)
  res.status(200).json(new ApiResponse(200, 'Center activated', null))
})