import asyncHandler     from '../../utils/asyncHandler.js'
import ApiResponse      from '../../utils/ApiResponse.js'
import * as promoService from './promo.service.js'

export const createPromo = asyncHandler(async (req, res) => {
  const promo = await promoService.createPromo(req.tenant._id, req.body)
  res.status(201).json(new ApiResponse(201, 'Promo created', promo))
})

export const getPromos = asyncHandler(async (req, res) => {
  const result = await promoService.getPromos(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Promos retrieved', result))
})

export const updatePromo = asyncHandler(async (req, res) => {
  const promo = await promoService.updatePromo(req.params.id, req.tenant._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Promo updated', promo))
})

export const deactivatePromo = asyncHandler(async (req, res) => {
  const promo = await promoService.deactivatePromo(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Promo deactivated', promo))
})