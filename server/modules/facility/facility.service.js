import Facility  from './facility.model.js'
import Center    from '../center/center.model.js'
import Booking   from '../booking/booking.model.js'
import ApiError  from '../../utils/ApiError.js'
import { paginate }       from '../../utils/pagination.js'
import { FACILITY_TYPES } from '../../constants/facilityTypes.js'

const DAYS_OF_WEEK = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const timeToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}

const minutesToTime = (mins) => {
  const h = Math.floor(mins / 60).toString().padStart(2, '0')
  const m = (mins % 60).toString().padStart(2, '0')
  return h + ':' + m
}

export const resolveOperatingHours = (center, facility, dateStr) => {
  // Per-facility override takes highest priority
  if (facility.operatingHoursOverride?.open) {
    return {
      open : facility.operatingHoursOverride.open,
      close: facility.operatingHoursOverride.close,
    }
  }

  const centerHours = center.operatingHours

  // Check date-specific override
  const dateOverride = centerHours?.overrides?.find((o) => o.date === dateStr)
  if (dateOverride) {
    if (dateOverride.closed) return null
    if (dateOverride.open)   return { open: dateOverride.open, close: dateOverride.close }
  }

  // Check weekly schedule
  const dateObj  = new Date(dateStr)
  const dayName  = DAYS_OF_WEEK[dateObj.getUTCDay()]
  const dayHours = centerHours?.weeklySchedule?.[dayName]

  if (dayHours?.open) return { open: dayHours.open, close: dayHours.close }

  // Fall back to center default
  return centerHours?.default ?? { open: '06:00', close: '22:00' }
}

export const resolveSlotPrice = (startTime, pricingTiers) => {
  if (!pricingTiers?.length) return 0

  const startMinutes  = timeToMinutes(startTime)

  const matchedTier   = pricingTiers.find((tier) => {
    const fromMinutes = timeToMinutes(tier.from)
    const toMinutes   = timeToMinutes(tier.to)
    return startMinutes >= fromMinutes && startMinutes < toMinutes
  })

  return matchedTier?.price ?? pricingTiers[0].price
}

const generateTimeSlots = (operatingHours, slotDurationMinutes, pricingTiers) => {
  const openMinutes  = timeToMinutes(operatingHours.open)
  const closeMinutes = timeToMinutes(operatingHours.close)
  const slots        = []

  for (
    let start = openMinutes;
    start + slotDurationMinutes <= closeMinutes;
    start += slotDurationMinutes
  ) {
    const end       = start + slotDurationMinutes
    const startTime = minutesToTime(start)
    const endTime   = minutesToTime(end)
    const price     = resolveSlotPrice(startTime, pricingTiers)
    slots.push({ startTime, endTime, price })
  }

  return slots
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC SERVICE METHODS
// ─────────────────────────────────────────────────────────────────────────────

export const createFacility = async (centerId, facilityData) => {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  if (!center.enabledFacilities.includes(facilityData.type)) {
    throw new ApiError(
      400,
      'Facility type "' + facilityData.type + '" is not enabled for this center'
    )
  }

  const facility = await Facility.create({ ...facilityData, centerId })
  return facility
}

export const getFacilitiesByCenter = async (centerId, query) => {
  const filter = { centerId }

  if (query.type)                   filter.type     = query.type
  if (query.showInactive !== 'true') filter.isActive = true

  const totalCount            = await Facility.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const facilities = await Facility.find(filter)
    .populate('defaultInstructorId', 'name email profilePhoto')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { facilities, meta }
}

export const getFacilityById = async (facilityId, centerId) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
    .populate('defaultInstructorId', 'name email profilePhoto')
    .lean()

  if (!facility) throw new ApiError(404, 'Facility not found')
  return facility
}

export const updateFacility = async (facilityId, centerId, updates) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (updates.type && updates.type !== facility.type) {
    throw new ApiError(400, 'Facility type cannot be changed after creation')
  }

  const allowedUpdates = [
  'name', 'description', 'capacity', 'operatingHoursOverride',
  'slotDurationMinutes', 'advanceBookingDays', 'cancellationHours',
  'pricingTiers', 'dayPassPrice', 'ticketPricing', 'sessionDurationMinutes',
  'classConfig', 'defaultInstructorId', 'isActive',
  'sport', 'sides', 'timeTiers',
]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  Object.assign(facility, filteredUpdates)
  await facility.save()

  return facility
}

export const toggleFacilityActive = async (facilityId, centerId) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (facility.isActive) {
    const today          = new Date().toISOString().split('T')[0]
    const futureBookings = await Booking.countDocuments({
      facilityId,
      date  : { $gte: today },
      status: { $in: ['confirmed', 'pending', 'pending_cash'] },
    })

    if (futureBookings > 0) {
      throw new ApiError(
        409,
        'Cannot disable facility — ' + futureBookings +
        ' active future booking(s) exist. Handle them first.'
      )
    }
  }

  facility.isActive = !facility.isActive
  await facility.save()

  return { isActive: facility.isActive }
}

export const deleteFacility = async (facilityId, centerId) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found')

  const today          = new Date().toISOString().split('T')[0]
  const futureBookings = await Booking.countDocuments({
    facilityId,
    date  : { $gte: today },
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (futureBookings > 0) {
    throw new ApiError(
      409,
      'Cannot delete facility — ' + futureBookings + ' active future booking(s) exist.'
    )
  }

  await Facility.deleteOne({ _id: facilityId })
}

export const getAvailableSlots = async (facilityId, centerId, dateStr) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  const slotBasedTypes = [FACILITY_TYPES.FUTSAL, FACILITY_TYPES.CARDIO]
  if (!slotBasedTypes.includes(facility.type)) {
    throw new ApiError(400, 'Slot availability only applies to Futsal and Cardio')
  }

  const today      = new Date().toISOString().split('T')[0]
  if (dateStr < today) throw new ApiError(400, 'Cannot query slots for past dates')

  const daysDiff   = Math.ceil(
    (new Date(dateStr) - new Date(today)) / (1000 * 60 * 60 * 24)
  )
  if (daysDiff > facility.advanceBookingDays) {
    throw new ApiError(
      400,
      'Bookings can only be made up to ' + facility.advanceBookingDays + ' days in advance'
    )
  }

  const center         = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, dateStr)

  if (!operatingHours) {
    return { date: dateStr, slots: [], message: 'Center is closed on this date' }
  }

  const allSlots   = generateTimeSlots(
    operatingHours,
    facility.slotDurationMinutes,
    facility.pricingTiers
  )

  const bookedSlots = await Booking.find({
    facilityId,
    date  : dateStr,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })
    .select('startTime endTime')
    .lean()

  const bookedStartTimes = new Set(bookedSlots.map((b) => b.startTime))

  const slotsWithAvailability = allSlots.map((slot) => ({
    ...slot,
    isAvailable: !bookedStartTimes.has(slot.startTime),
  }))

  return {
    date               : dateStr,
    facilityId,
    slotDurationMinutes: facility.slotDurationMinutes,
    slots              : slotsWithAvailability,
  }
}

export const getSwimmingSessionAvailability = async (facilityId, centerId, dateStr) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Only applicable for swimming facilities')
  }

  const center         = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, dateStr)

  if (!operatingHours) {
    return { date: dateStr, sessions: [], message: 'Center is closed on this date' }
  }

  const sessions = generateTimeSlots(
    operatingHours,
    facility.sessionDurationMinutes,
    []
  )

  const bookings = await Booking.find({
    facilityId,
    date  : dateStr,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })
    .select('startTime')
    .lean()

  const enrollmentByTime = bookings.reduce((acc, b) => {
    acc[b.startTime] = (acc[b.startTime] ?? 0) + 1
    return acc
  }, {})

  const sessionsWithCapacity = sessions.map((session) => {
    const enrolled  = enrollmentByTime[session.startTime] ?? 0
    const available = facility.capacity - enrolled

    return {
      startTime  : session.startTime,
      endTime    : session.endTime,
      enrolled,
      capacity   : facility.capacity,
      spotsLeft  : Math.max(0, available),
      isAvailable: available > 0,
    }
  })

  return {
    date         : dateStr,
    facilityId,
    ticketPricing: facility.ticketPricing,
    sessions     : sessionsWithCapacity,
  }
}


// ─── Public: List facilities for tenant landing page ─────────────────────────
export const getPublicFacilitiesByCenter = async (centerId) => {
  const Facility = (await import('./facility.model.js')).default

  const facilities = await Facility.find({
    centerId,
    isActive: true,
  })
    .select(
      'name type description capacity images ' +
      'slotDurationMinutes sessionDurationMinutes ' +
      'pricingTiers dayPassPrice ticketPricing ' +
      'amenities rules'
    )
    .sort({ type: 1, name: 1 })
    .lean()

  return { facilities, total: facilities.length }
}

// ─── Public: Single facility details ─────────────────────────────────────────
export const getPublicFacility = async (facilityId, centerId) => {
  const Facility = (await import('./facility.model.js')).default
  const ApiError = (await import('../../utils/ApiError.js')).default

  const facility = await Facility.findOne({
    _id     : facilityId,
    centerId,
    isActive: true,
  })
    .select(
      'name type description capacity images ' +
      'slotDurationMinutes sessionDurationMinutes ' +
      'pricingTiers dayPassPrice ticketPricing ' +
      'amenities rules operatingHours'
    )
    .lean()

  if (!facility) throw new ApiError(404, 'Facility not found')
  return facility
}


export const resolveSidePriceForSlot = (facility, side, startTime) => {
  if (!side) return null

  // Matrix pricing path
  if (side.tierPrices && side.tierPrices.length > 0 && facility.timeTiers?.length) {
    const startMins = timeToMinutes(startTime)
    const matchedTier = facility.timeTiers.find((t) => {
      const fromMins = timeToMinutes(t.from)
      const toMins   = timeToMinutes(t.to)
      return startMins >= fromMins && startMins < toMins
    })

    if (!matchedTier) return null  // no tier covers this time

    const tierPrice = side.tierPrices.find((tp) => tp.tierLabel === matchedTier.label)
    return tierPrice ? tierPrice.price : null
  }

  // Legacy flat price fallback
  if (side.price !== null && side.price !== undefined) {
    return side.price
  }

  return null
}