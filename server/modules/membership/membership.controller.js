import asyncHandler         from '../../utils/asyncHandler.js'
import ApiResponse          from '../../utils/ApiResponse.js'
import ApiError             from '../../utils/ApiError.js'
import * as membershipService from './membership.service.js'
import { resolveCenterId }  from '../../utils/resolveCenterId.js'

// ─── Plans (Owner/Staff) ──────────────────────────────────────────────────────
export const createPlan = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const plan = await membershipService.createPlan(centerId, req.body)
  res.status(201).json(new ApiResponse(201, 'Plan created', plan))
})

export const getPlans = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await membershipService.getPlans(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Plans retrieved', result))
})

export const getPlanById = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const plan = await membershipService.getPlanById(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Plan retrieved', plan))
})

export const updatePlan = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const plan = await membershipService.updatePlan(req.params.id, centerId, req.body)
  res.status(200).json(new ApiResponse(200, 'Plan updated', plan))
})

export const deactivatePlan = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const plan = await membershipService.deactivatePlan(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Plan deactivated', plan))
})

// ─── Member Memberships ───────────────────────────────────────────────────────
export const purchaseMembership = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { planId, paymentMethod, startDate } = req.body
  const result = await membershipService.purchaseMembership({
    memberId: req.user._id,
    centerId,
    planId,
    paymentMethod,
    startDate,
  })
  
  // Return both membership AND booking IDs so frontend can navigate
  res.status(201).json(new ApiResponse(201, 'Membership purchased', {
    membership: result.membership,
    booking   : result.booking,
    amount    : result.amount,
  }))
})

export const getMemberMemberships = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await membershipService.getMemberMemberships(
    req.user._id, centerId, req.query
  )
  res.status(200).json(new ApiResponse(200, 'Memberships retrieved', result))
})

export const getAllMemberships = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await membershipService.getAllMemberships(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'All memberships retrieved', result))
})

export const getMembershipById = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const membership = await membershipService.getMembershipById(
    req.params.id, centerId, req.user
  )
  res.status(200).json(new ApiResponse(200, 'Membership retrieved', membership))
})

export const getMyMembershipsGrouped = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await membershipService.getMyMemberships(req.user._id, centerId)
  res.status(200).json(new ApiResponse(200, 'Memberships retrieved', result))
})
// ─── Freeze ───────────────────────────────────────────────────────────────────
export const requestFreeze = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const { startDate, days, reason } = req.body
  const result = await membershipService.requestFreeze(
    req.params.id, req.user._id, centerId, { startDate, days, reason }
  )
  res.status(200).json(new ApiResponse(200, 'Freeze requested', result))
})

export const approveFreeze = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const membership = await membershipService.approveFreeze(
    req.params.id, centerId, req.user._id
  )
  res.status(200).json(new ApiResponse(200, 'Freeze approved', membership))
})

export const rejectFreeze = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await membershipService.rejectFreeze(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Freeze rejected', result))
})

// ─── Public ───────────────────────────────────────────────────────────────────
export const getPublicPlans = asyncHandler(async (req, res) => {
  if (!req.tenant) throw new ApiError(400, 'Tenant context required')
  const result = await membershipService.getPublicPlans(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Plans retrieved', result))
})

// ─── Aliases ──────────────────────────────────────────────────────────────────
export const getPlan          = getPlanById
export const getMyMemberships = getMemberMemberships
export const getMembership    = getMembershipById


