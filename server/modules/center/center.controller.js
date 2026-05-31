import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as centerService from './center.service.js'

export const getCenter = asyncHandler(async (req, res) => {
  const center = await centerService.getCenterById(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})

export const updateCenter = asyncHandler(async (req, res) => {
  const center = await centerService.updateCenter(req.tenant._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Center updated', center))
})

export const getAllCenters = asyncHandler(async (req, res) => {
  const result = await centerService.getAllCenters(req.query)
  res.status(200).json(new ApiResponse(200, 'Centers retrieved', result))
})

export const verifyDomain = asyncHandler(async (req, res) => {
  const result = await centerService.verifyCustomDomain(req.tenant._id, req.body.customDomain)
  res.status(200).json(new ApiResponse(200, result.message, result))
})

export const toggleFacility = asyncHandler(async (req, res) => {
  const result = await centerService.toggleFacility(req.tenant._id, req.params.facilityType)
  res.status(200).json(new ApiResponse(200, 'Facility ' + (result.isEnabled ? 'enabled' : 'disabled'), result))
})
export const getPublicCenter = asyncHandler(async (req, res) => {
  const { slug } = req.params
  const center = await centerService.getCenterBySlug(slug)
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})
export const resolvePublicCenter = asyncHandler(async (req, res) => {
  const host = req.headers['x-custom-domain'] ?? req.headers.host
  const center = await centerService.getCenterByCustomDomain(host)
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})