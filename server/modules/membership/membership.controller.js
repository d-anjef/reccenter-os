import asyncHandler          from '../../utils/asyncHandler.js'
import ApiResponse           from '../../utils/ApiResponse.js'
import * as membershipService from './membership.service.js'

export const createPlan = asyncHandler(async (req, res) => {
  const plan = await membershipService.createPlan(req.tenant._id, req.body)
  res.status(201).json(new ApiResponse(201, 'Plan created', plan))
})

export const getPlans = asyncHandler(async (req, res) => {
  const result = await membershipService.getPlans(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Plans retrieved', result))
})

export const getPlan = asyncHandler(async (req, res) => {
  const plan = await membershipService.getPlanById(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Plan retrieved', plan))
})

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await membershipService.updatePlan(req.params.id, req.tenant._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Plan updated', plan))
})

export const deactivatePlan = asyncHandler(async (req, res) => {
  const plan = await membershipService.deactivatePlan(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Plan deactivated', plan))
})

export const purchaseMembership = asyncHandler(async (req, res) => {
  const { planId, paymentMethod, startDate } = req.body
  const result = await membershipService.purchaseMembership({ memberId: req.user._id, centerId: req.tenant._id, planId, paymentMethod, startDate })
  res.status(201).json(new ApiResponse(201, 'Membership purchased', result))
})

export const getMyMemberships = asyncHandler(async (req, res) => {
  const result = await membershipService.getMemberMemberships(req.user._id, req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Memberships retrieved', result))
})

export const getAllMemberships = asyncHandler(async (req, res) => {
  const result = await membershipService.getAllMemberships(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'All memberships retrieved', result))
})

export const getMembership = asyncHandler(async (req, res) => {
  const membership = await membershipService.getMembershipById(req.params.id, req.tenant._id, req.user)
  res.status(200).json(new ApiResponse(200, 'Membership retrieved', membership))
})

export const requestFreeze = asyncHandler(async (req, res) => {
  const { startDate, days, reason } = req.body
  const result = await membershipService.requestFreeze(req.params.id, req.user._id, req.tenant._id, { startDate, days, reason })
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const approveFreeze = asyncHandler(async (req, res) => {
  const membership = await membershipService.approveFreeze(req.params.id, req.tenant._id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Freeze approved', membership))
})

export const rejectFreeze = asyncHandler(async (req, res) => {
  const result = await membershipService.rejectFreeze(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, result.message, null))
})


export const getPublicPlans = asyncHandler(async (req, res) => {
  if (!req.tenant) {
    const ApiError = (await import('../../utils/ApiError.js')).default
    throw new ApiError(400, 'Tenant context required')
  }
  const result = await membershipService.getPublicPlans(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Plans retrieved', result))
})
