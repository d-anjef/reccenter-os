import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse  from '../../utils/ApiResponse.js'
import ApiError     from '../../utils/ApiError.js'
import * as service from './subscription.service.js'
import { PLAN_CONFIG } from './subscription.model.js'

// ── Owner: get their subscription (enriched for billing page) ──
export const getMySubscription = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id || req.centerId
  if (!centerId) throw new ApiError(400, 'Center not resolved')

  const sub = await service.getSubscription(centerId)
  if (!sub) throw new ApiError(404, 'Subscription not found')

  // ── Enrich with plan config ──
  const planConfig = PLAN_CONFIG[sub.plan] ?? PLAN_CONFIG.trial

  const enriched = sub.toJSON()   // includes virtuals (graceDaysRemaining etc.)
  enriched.planConfig = planConfig // attach full plan details

  res.status(200).json(new ApiResponse(200, 'Subscription retrieved', enriched))
})

// ── SuperAdmin: list all ──
export const getAllSubscriptions = asyncHandler(async (req, res) => {
  const subs = await service.getAllSubscriptionsAdmin(req.query)
  res.status(200).json(new ApiResponse(200, 'Subscriptions retrieved', subs))
})

// ── Owner: upgrade plan (direct — only for superadmin-triggered) ──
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

// ── SuperAdmin: suspend ──
export const suspendCenter = asyncHandler(async (req, res) => {
  await service.suspendCenter(req.params.centerId, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Center suspended', null))
})

// ── SuperAdmin: activate ──
export const activateCenter = asyncHandler(async (req, res) => {
  await service.reactivateCenter(req.params.centerId, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Center activated', null))
})