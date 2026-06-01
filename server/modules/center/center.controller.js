import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import ApiError           from '../../utils/ApiError.js'
import * as centerService from './center.service.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'

// ─── Helper ───────────────────────────────────────────────────────────────────
const resolveCenterId = (req) => req.tenant?._id ?? req.user?.centerId

// ─── Get current center ───────────────────────────────────────────────────────
export const getCenter = asyncHandler(async (req, res) => {
  const center = await centerService.getCenterById(resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})

// ─── Update basic info ────────────────────────────────────────────────────────
export const updateCenter = asyncHandler(async (req, res) => {
  const center = await centerService.updateCenterSettings(resolveCenterId(req), req.body)
  res.status(200).json(new ApiResponse(200, 'Center updated', center))
})

// ─── Update branding ──────────────────────────────────────────────────────────
export const updateBranding = asyncHandler(async (req, res) => {
  const center = await centerService.updateBranding(resolveCenterId(req), req.body)
  res.status(200).json(new ApiResponse(200, 'Branding updated', center))
})

// ─── Upload logo ──────────────────────────────────────────────────────────────
export const uploadLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided')

  const result = await uploadBufferToCloudinary(
    req.file.buffer,
    'center-logos',
    { public_id: 'logo_' + resolveCenterId(req), overwrite: true }
  )

  const center = await centerService.updateBranding(resolveCenterId(req), {
    logo: result.secure_url,
  })

  res.status(200).json(new ApiResponse(200, 'Logo uploaded', { logo: result.secure_url, center }))
})

// ─── Upload favicon ───────────────────────────────────────────────────────────
export const uploadFavicon = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided')

  const result = await uploadBufferToCloudinary(
    req.file.buffer,
    'center-favicons',
    { public_id: 'favicon_' + resolveCenterId(req), overwrite: true }
  )

  const center = await centerService.updateBranding(resolveCenterId(req), {
    favicon: result.secure_url,
  })

  res.status(200).json(new ApiResponse(200, 'Favicon uploaded', { favicon: result.secure_url, center }))
})

// ─── Update operating hours ───────────────────────────────────────────────────
export const updateOperatingHours = asyncHandler(async (req, res) => {
  const center = await centerService.updateOperatingHours(resolveCenterId(req), req.body)
  res.status(200).json(new ApiResponse(200, 'Operating hours updated', center))
})

// ─── Holiday overrides ────────────────────────────────────────────────────────
export const addHoliday = asyncHandler(async (req, res) => {
  const center = await centerService.addHolidayOverride(resolveCenterId(req), req.body)
  res.status(200).json(new ApiResponse(200, 'Holiday added', center))
})

export const removeHoliday = asyncHandler(async (req, res) => {
  const center = await centerService.removeHolidayOverride(resolveCenterId(req), req.params.date)
  res.status(200).json(new ApiResponse(200, 'Holiday removed', center))
})

// ─── Toggle facility ──────────────────────────────────────────────────────────
export const toggleFacility = asyncHandler(async (req, res) => {
  const { facilityType } = req.params
  const { enable }       = req.body

  const center = await centerService.toggleFacility(
    resolveCenterId(req),
    facilityType,
    enable
  )

  const isEnabled = center.enabledFacilities.includes(facilityType)

  res.status(200).json(new ApiResponse(
    200,
    facilityType + ' ' + (isEnabled ? 'enabled' : 'disabled'),
    {
      enabledFacilities: center.enabledFacilities,
      facilityType,
      isEnabled,
    }
  ))
})

// ─── Custom domain ────────────────────────────────────────────────────────────
export const verifyDomain = asyncHandler(async (req, res) => {
  const center = await centerService.verifyCustomDomain(
    resolveCenterId(req),
    req.body.customDomain
  )
  res.status(200).json(new ApiResponse(200, 'Domain verified', center))
})

// ─── Super Admin ──────────────────────────────────────────────────────────────
export const getAllCenters = asyncHandler(async (req, res) => {
  const result = await centerService.getAllCenters(req.query)
  res.status(200).json(new ApiResponse(200, 'Centers retrieved', result))
})

export const getCenterStats = asyncHandler(async (req, res) => {
  const stats = await centerService.getCenterStats(resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, 'Stats retrieved', stats))
})

// ─── Public endpoints ─────────────────────────────────────────────────────────
export const getPublicCenter = asyncHandler(async (req, res) => {
  const center = await centerService.getCenterBySlug(req.params.slug)
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})

export const resolvePublicCenter = asyncHandler(async (req, res) => {
  const host = req.headers['x-custom-domain'] ?? req.headers.host
  const center = await centerService.getCenterByCustomDomain(host)
  res.status(200).json(new ApiResponse(200, 'Center retrieved', center))
})