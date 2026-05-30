import Center   from './center.model.js'
import User     from '../user/user.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import dns          from 'dns/promises'

const PLATFORM_CNAME = 'centers.anjef.com.np'

// ─────────────────────────────────────────────────────────────────────────────
// CRUD
// ─────────────────────────────────────────────────────────────────────────────

export const getCenterById = async (centerId) => {
  const center = await Center.findById(centerId)
    .populate('ownerUserId', 'name email phone')
    .lean()

  if (!center) throw new ApiError(404, 'Center not found')
  return center
}

export const updateCenter = async (centerId, updates) => {
  const allowedUpdates = [
    'name', 'email', 'phone', 'address', 'city', 'country',
    'operatingHours', 'branding', 'refundPolicy', 'studentIdPolicy',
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

// ─────────────────────────────────────────────────────────────────────────────
// DOMAIN
// ─────────────────────────────────────────────────────────────────────────────

export const verifyCustomDomain = async (centerId, customDomain) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  // Check plan allows custom domain
  if (center.subscriptionPlan === 'basic') {
    throw new ApiError(403, 'Custom domains require Pro or Enterprise plan')
  }

  try {
    const records      = await dns.resolveCname(customDomain)
    const pointsToUs   = records.some((r) =>
      r.includes(PLATFORM_CNAME) || r.includes('anjef.com.np')
    )

    if (!pointsToUs) {
      throw new ApiError(
        400,
        'Domain CNAME does not point to ' + PLATFORM_CNAME +
        '. Please update your DNS settings and try again.'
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
    throw new ApiError(400, 'DNS lookup failed: ' + error.message)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// FACILITY TOGGLE
// ─────────────────────────────────────────────────────────────────────────────

export const toggleFacility = async (centerId, facilityType) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  const isCurrentlyEnabled = center.enabledFacilities.includes(facilityType)

  if (isCurrentlyEnabled) {
    // Check for active future bookings before disabling
    const Booking      = (await import('../booking/booking.model.js')).default
    const today        = new Date().toISOString().split('T')[0]
    const Facility     = (await import('../facility/facility.model.js')).default

    const facilities   = await Facility.find({
      centerId,
      type: facilityType,
    }).select('_id').lean()

    const facilityIds  = facilities.map((f) => f._id)

    const activeBookings = await Booking.countDocuments({
      centerId,
      facilityId: { $in: facilityIds },
      date      : { $gte: today },
      status    : { $in: ['confirmed', 'pending', 'pending_cash'] },
    })

    if (activeBookings > 0) {
      throw new ApiError(
        409,
        'Cannot disable ' + facilityType + ' — ' + activeBookings +
        ' active future booking(s) exist. Handle them first.'
      )
    }

    center.enabledFacilities = center.enabledFacilities.filter(
      (f) => f !== facilityType
    )
  } else {
    center.enabledFacilities.push(facilityType)
  }

  await center.save()

  return {
    facilityType,
    isEnabled        : !isCurrentlyEnabled,
    enabledFacilities: center.enabledFacilities,
  }
}