import asyncHandler         from '../../utils/asyncHandler.js'
import ApiResponse          from '../../utils/ApiResponse.js'
import ApiError             from '../../utils/ApiError.js'
import * as facilityService from './facility.service.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'
import Facility             from './facility.model.js'

// ─── Helper ───────────────────────────────────────────────────────────────────
// Owners hit app.reccenteros.xyz  → req.tenant is undefined, use req.user.centerId
// Staff/Members hit slug.reccenteros.xyz → req.tenant._id is set
function resolveCenterId(req) {
  const centerId = req.tenant?._id ?? req.user?.centerId
  if (!centerId) throw new ApiError(400, 'Tenant context missing')
  return centerId
}

// ─── Protected endpoints ──────────────────────────────────────────────────────
export const createFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const facility = await facilityService.createFacility(centerId, req.body)
  res.status(201).json(new ApiResponse(201, 'Facility created', facility))
})

export const getFacilities = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await facilityService.getFacilitiesByCenter(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Facilities retrieved', result))
})

export const getFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const facility = await facilityService.getFacilityById(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Facility retrieved', facility))
})

export const updateFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const facility = await facilityService.updateFacility(req.params.id, centerId, req.body)
  res.status(200).json(new ApiResponse(200, 'Facility updated', facility))
})

export const toggleFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result   = await facilityService.toggleFacilityActive(req.params.id, centerId)
  const message  = result.isActive ? 'Facility enabled' : 'Facility disabled'
  res.status(200).json(new ApiResponse(200, message, result))
})

export const deleteFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  await facilityService.deleteFacility(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Facility deleted', null))
})

export const getAvailableSlots = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await facilityService.getAvailableSlots(
    req.params.id, centerId, req.query.date
  )
  res.status(200).json(new ApiResponse(200, 'Slots retrieved', result))
})

export const getSwimmingSessions = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await facilityService.getSwimmingSessionAvailability(
    req.params.id, centerId, req.query.date
  )
  res.status(200).json(new ApiResponse(200, 'Sessions retrieved', result))
})

export const uploadFacilityImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new ApiError(400, 'No image files provided')

  const uploads = await Promise.all(
    req.files.map((file, i) =>
      uploadBufferToCloudinary(file.buffer, 'facilities', {
        public_id: 'facility_' + req.params.id + '_' + Date.now() + '_' + i,
      })
    )
  )

  const imageUrls = uploads.map((r) => r.secure_url)
  await Facility.findByIdAndUpdate(
    req.params.id,
    { $push: { images: { $each: imageUrls } } }
  )
  res.status(200).json(new ApiResponse(200, 'Images uploaded', { imageUrls }))
})

// ─── Public endpoints ─────────────────────────────────────────────────────────
export const getPublicFacilities = asyncHandler(async (req, res) => {
  if (!req.tenant) throw new ApiError(400, 'Tenant context required')
  const result = await facilityService.getPublicFacilitiesByCenter(req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Facilities retrieved', result))
})

export const getPublicFacilityById = asyncHandler(async (req, res) => {
  if (!req.tenant) throw new ApiError(400, 'Tenant context required')
  const facility = await facilityService.getPublicFacility(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Facility retrieved', facility))
})