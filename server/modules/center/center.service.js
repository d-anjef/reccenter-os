// server/modules/center/center.service.js

import Center   from './center.model.js'
import User     from '../user/user.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import dns          from 'dns/promises'

const PLATFORM_CNAME = 'centers.anjef.com.np'

// ─── Fields exposed publicly (tenant landing page) ───────────────────────────
const PUBLIC_FIELDS =
  'name slug branding contactInfo address city country phone email ' +
  'operatingHours holidayOverrides enabledFacilities socialLinks ' +
  'isActive subscriptionStatus'

// ═════════════════════════════════════════════════════════════════════════════
// PUBLIC (no auth) — for tenant landing pages
// ═════════════════════════════════════════════════════════════════════════════

export const getCenterBySlug = async (slug) => {
  if (!slug) throw new ApiError(400, 'Slug is required')

  const center = await Center.findOne({
    slug    : slug.toLowerCase(),
    isActive: true,
  })
    .select(PUBLIC_FIELDS)
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

export const getCenterByCustomDomain = async (domain) => {
  if (!domain) throw new ApiError(400, 'Domain is required')

  // Strip port if present (localhost:5000 → localhost)
  const cleanDomain = domain.split(':')[0].toLowerCase()

  const center = await Center.findOne({
    customDomain        : cleanDomain,
    customDomainVerified: true,
    isActive            : true,
  })
    .select(PUBLIC_FIELDS)
    .lean()

  if (!center) throw new ApiError(404, 'Center not found for this domain')
  return center
}

// ═════════════════════════════════════════════════════════════════════════════
// CRUD (authenticated)
// ═════════════════════════════════════════════════════════════════════════════

export const getCenterById = async (centerId) => {
  const center = await Center.findById(centerId)
    .populate('ownerUserId', 'name email phone')
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

// Alias for controller compatibility
export const updateCenterSettings = async (centerId, updates) => {
  const allowedUpdates = [
    'name', 'email', 'phone', 'address', 'city', 'country',
    'contactInfo', 'refundPolicy', 'studentIdPolicy', 'socialLinks',
  ]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  const center = await Center.findByIdAndUpdate(
    centerId,
    { $set: filteredUpdates },
    { new: true, runValidators: true }
  )

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

// Old alias — kept for backward compat
export const updateCenter = updateCenterSettings

export const getAllCenters = async (query) => {
  const filter = {}

  if (query.status) filter.subscriptionStatus = query.status
  if (query.plan)   filter.subscriptionPlan   = query.plan

  if (query.search) {
    filter.$or = [
      { name : { $regex: query.search, $options: 'i' } },
      { slug : { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ]
  }

  const totalCount            = await Center.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const centers = await Center.find(filter)
    .populate('ownerUserId', 'name email')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { centers, meta }
}

// ═════════════════════════════════════════════════════════════════════════════
// BRANDING
// ═════════════════════════════════════════════════════════════════════════════

export const updateBranding = async (centerId, brandingUpdates) => {
  const allowedFields = [
    'logo', 'favicon', 'primaryColor', 'accentColor', 'fontFamily',
    'ga4Id', 'metaPixelId', 'tagline', 'heroImage', 'aboutText',
  ]

  const filtered = Object.fromEntries(
    Object.entries(brandingUpdates).filter(([k]) => allowedFields.includes(k))
  )

  // Build $set with dot notation: branding.logo, branding.primaryColor, etc.
  const setObject = {}
  for (const [key, value] of Object.entries(filtered)) {
    setObject[`branding.${key}`] = value
  }

  const center = await Center.findByIdAndUpdate(
    centerId,
    { $set: setObject },
    { new: true, runValidators: true }
  )

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

// ═════════════════════════════════════════════════════════════════════════════
// OPERATING HOURS
// ═════════════════════════════════════════════════════════════════════════════

export const updateOperatingHours = async (centerId, operatingHours) => {
  const center = await Center.findByIdAndUpdate(
    centerId,
    { $set: { operatingHours } },
    { new: true, runValidators: true }
  )

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

// ═════════════════════════════════════════════════════════════════════════════
// HOLIDAY OVERRIDES
// ═════════════════════════════════════════════════════════════════════════════

export const addHolidayOverride = async (centerId, { date, reason, isClosed = true }) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  if (!center.holidayOverrides) center.holidayOverrides = []

  // Check duplicate
  const exists = center.holidayOverrides.find(
    (h) => new Date(h.date).toISOString().split('T')[0] === new Date(date).toISOString().split('T')[0]
  )
  if (exists) throw new ApiError(409, 'Holiday already exists for this date')

  center.holidayOverrides.push({ date, reason: reason ?? 'Holiday', isClosed })
  await center.save()

  return center
}

export const removeHolidayOverride = async (centerId, date) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  if (!center.holidayOverrides?.length) {
    throw new ApiError(404, 'No holidays to remove')
  }

  const targetDate = new Date(date).toISOString().split('T')[0]

  center.holidayOverrides = center.holidayOverrides.filter(
    (h) => new Date(h.date).toISOString().split('T')[0] !== targetDate
  )

  await center.save()
  return center
}

// ═════════════════════════════════════════════════════════════════════════════
// DOMAIN VERIFICATION
// ═════════════════════════════════════════════════════════════════════════════

export const verifyCustomDomain = async (centerId, customDomain) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  if (center.subscriptionPlan === 'basic') {
    throw new ApiError(403, 'Custom domains require Pro or Enterprise plan')
  }

  try {
    const records    = await dns.resolveCname(customDomain)
    const pointsToUs = records.some((r) =>
      r.includes(PLATFORM_CNAME) || r.includes('anjef.com.np')
    )

    if (!pointsToUs) {
      throw new ApiError(
        400,
        `Domain CNAME does not point to ${PLATFORM_CNAME}. ` +
        `Please update your DNS settings and try again.`
      )
    }

    center.customDomain         = customDomain.toLowerCase()
    center.customDomainVerified = true
    await center.save()

    return {
      message     : 'Custom domain verified successfully',
      customDomain: center.customDomain,
    }
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(400, `DNS lookup failed: ${error.message}`)
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// FACILITY TOGGLE
// ═════════════════════════════════════════════════════════════════════════════

export const toggleFacility = async (centerId, facilityType, enable) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  const isCurrentlyEnabled = center.enabledFacilities.includes(facilityType)

  // If `enable` is explicitly passed, respect it
  // Otherwise toggle current state
  const shouldEnable = enable !== undefined ? enable : !isCurrentlyEnabled

  if (!shouldEnable && isCurrentlyEnabled) {
    // Check for active future bookings before disabling
    const Booking  = (await import('../booking/booking.model.js')).default
    const Facility = (await import('../facility/facility.model.js')).default
    const today    = new Date().toISOString().split('T')[0]

    const facilities = await Facility.find({
      centerId,
      type: facilityType,
    }).select('_id').lean()

    const facilityIds = facilities.map((f) => f._id)

    const activeBookings = await Booking.countDocuments({
      centerId,
      facilityId: { $in: facilityIds },
      date      : { $gte: today },
      status    : { $in: ['confirmed', 'pending', 'pending_cash'] },
    })

    if (activeBookings > 0) {
      throw new ApiError(
        409,
        `Cannot disable ${facilityType} — ${activeBookings} active future booking(s) exist. Handle them first.`
      )
    }

    center.enabledFacilities = center.enabledFacilities.filter((f) => f !== facilityType)
  } else if (shouldEnable && !isCurrentlyEnabled) {
    center.enabledFacilities.push(facilityType)
  }

  await center.save()
  return center
}

// ═════════════════════════════════════════════════════════════════════════════
// STATS
// ═════════════════════════════════════════════════════════════════════════════

export const getCenterStats = async (centerId) => {
  const Booking  = (await import('../booking/booking.model.js')).default
  const Payment  = (await import('../payment/payment.model.js')).default

  const today          = new Date()
  const startOfMonth   = new Date(today.getFullYear(), today.getMonth(), 1)
  const todayStr       = today.toISOString().split('T')[0]

  const [
    totalMembers,
    activeMembers,
    pendingApprovals,
    todayBookings,
    monthRevenue,
  ] = await Promise.all([
    User.countDocuments({ centerId, role: 'member' }),
    User.countDocuments({ centerId, role: 'member', isActive: true, approvalStatus: 'approved' }),
    User.countDocuments({ centerId, role: 'member', approvalStatus: 'pending' }),
    Booking.countDocuments({ centerId, date: todayStr, status: { $ne: 'cancelled' } }),
    Payment.aggregate([
      { $match: { centerId, status: 'completed', createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ])

  return {
    totalMembers,
    activeMembers,
    pendingApprovals,
    todayBookings,
    monthRevenue: monthRevenue[0]?.total ?? 0,
  }
}