import Membership    from './membership.model.js'
import MembershipPlan from './package.model.js'
import ApiError      from '../../utils/ApiError.js'
import { paginate }  from '../../utils/pagination.js'
import { PAYMENT_METHODS,
  PAYMENT_STATUS,
  BOOKING_STATUS
 } from '../../constants/paymentStatus.js'
 import Booking from '../booking/booking.model.js'

const PLAN_DURATION_DAYS = {
  monthly  : 30,
  quarterly: 90,
  yearly   : 365,
}

const MAX_FREEZE_DAYS_PER_YEAR = 30

const getInitialStatus = (paymentMethod) => {
  switch (paymentMethod) {
    case PAYMENT_METHODS.CASH:          return BOOKING_STATUS.PENDING_CASH
    case PAYMENT_METHODS.BANK_TRANSFER: return BOOKING_STATUS.PENDING_BANK_VERIFICATION
    default:                             return BOOKING_STATUS.PENDING
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const addDays = (dateStr, days) => {
  const date = new Date(dateStr)
  date.setDate(date.getDate() + days)
  return date.toISOString().split('T')[0]
}

const calculateExpiryDate = (startDate, planType, durationDaysOverride) => {
  const days = durationDaysOverride ?? PLAN_DURATION_DAYS[planType]
  return addDays(startDate, days)
}

// ─────────────────────────────────────────────────────────────────────────────
// PLAN MANAGEMENT (owner)
// ─────────────────────────────────────────────────────────────────────────────

export const createPlan = async (centerId, planData) => {
  const plan = await MembershipPlan.create({ ...planData, centerId })
  return plan
}

export const getPlans = async (centerId, query) => {
  const filter = { centerId }
  if (!query.includeInactive) filter.isActive = true

  const totalCount            = await MembershipPlan.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const plans = await MembershipPlan.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ price: 1 })
    .lean()

  return { plans, meta }
}

export const getPlanById = async (planId, centerId) => {
  const plan = await MembershipPlan.findOne({ _id: planId, centerId }).lean()
  if (!plan) throw new ApiError(404, 'Membership plan not found')
  return plan
}

export const updatePlan = async (planId, centerId, updates) => {
  const plan = await MembershipPlan.findOne({ _id: planId, centerId })
  if (!plan) throw new ApiError(404, 'Membership plan not found')

  const allowedUpdates = [
    'name', 'description', 'planType', 'facilityTypes',
    'price', 'durationDays', 'maxFreezeDaysPerYear', 'features',
  ]

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  Object.assign(plan, filteredUpdates)
  await plan.save()
  return plan
}

export const deactivatePlan = async (planId, centerId) => {
  const plan = await MembershipPlan.findOne({ _id: planId, centerId })
  if (!plan) throw new ApiError(404, 'Membership plan not found')

  plan.isActive = false
  await plan.save()
  return plan
}

// ─────────────────────────────────────────────────────────────────────────────
// MEMBERSHIP PURCHASE (member)
// ─────────────────────────────────────────────────────────────────────────────

export const purchaseMembership = async ({
  memberId, centerId, planId, paymentMethod, startDate,
}) => {
  const plan = await MembershipPlan.findOne({ _id: planId, centerId, isActive: true })
  if (!plan) throw new ApiError(404, 'Membership plan not found or inactive')

  // Check overlap with ACTIVE memberships only
  const today = new Date().toISOString().split('T')[0]
  const overlappingActive = await Membership.findOne({
    memberId,
    centerId,
    facilityTypes: { $in: plan.facilityTypes },
    status       : 'active',
    expiryDate   : { $gte: today },
  })

  if (overlappingActive) {
    throw new ApiError(
      409,
      'You already have an active membership covering one or more of these facilities'
    )
  }

  // Block duplicate pending purchases
  const pendingDuplicate = await Membership.findOne({
    memberId,
    centerId,
    planId,
    status: 'pending',
  })

  if (pendingDuplicate) {
    throw new ApiError(
      409,
      'You already have a pending purchase for this plan. Please complete or cancel it first.'
    )
  }

  const effectiveStartDate = startDate ?? today
  const expiryDate         = calculateExpiryDate(
    effectiveStartDate, plan.planType, plan.durationDays
  )

  // Step 1: Create pending Membership
  const membership = await Membership.create({
    centerId,
    memberId,
    planId,
    planName     : plan.name,
    planType     : plan.planType,
    facilityTypes: plan.facilityTypes,
    startDate    : effectiveStartDate,
    expiryDate,
    status       : 'pending',
    amountPaid   : 0,
  })

  // Step 2: Map plan facility type to bookingType
  // (Pick first facility — if plan has gym+cardio, count it as gym_membership)
  const primaryFacility = plan.facilityTypes[0]
  const bookingTypeMap = {
    gym   : 'gym_membership',
    cardio: 'cardio_membership',
    zumba : 'zumba_membership',
  }
  const bookingType = bookingTypeMap[primaryFacility] || 'gym_membership'

  // Step 3: Create matching Booking (so staff Pending Cash tab sees it)
  // For day-spanning memberships, use 00:00-23:59 as times
  // facilityId is null because memberships aren't tied to a specific facility
  const booking = await Booking.create({
    centerId,
    facilityId      : null,           // Memberships don't have a specific facility
    memberId,
    bookingType,
    date            : effectiveStartDate,
    startTime       : '00:00',
    endTime         : '23:59',
    membershipId    : membership._id,
    status          : getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid      : 0,
    totalAmount     : plan.price,
    remainingAmount : plan.price,
  })

  return {
    membership,
    booking,                    // ⭐ return booking too
    plan,
    amount       : plan.price,
    paymentMethod,
  }
}
// ─────────────────────────────────────────────────────────────────────────────
// MEMBER QUERIES
// ─────────────────────────────────────────────────────────────────────────────

export const getMemberMemberships = async (memberId, centerId, query) => {
  const filter = { memberId, centerId }
  if (query.status) filter.status = query.status

  const totalCount            = await Membership.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const memberships = await Membership.find(filter)
    .populate('planId', 'name planType price facilityTypes features')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { memberships, meta }
}

export const getMembershipById = async (membershipId, centerId, requestingUser) => {
  const filter = { _id: membershipId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const membership = await Membership.findOne(filter)
    .populate('memberId', 'name email phone')
    .populate('planId',   'name planType facilityTypes price')
    .lean()

  if (!membership) throw new ApiError(404, 'Membership not found')
  return membership
}

export const getAllMemberships = async (centerId, query) => {
  const filter = { centerId }
  if (query.status)   filter.status   = query.status
  if (query.memberId) filter.memberId = query.memberId

  const totalCount            = await Membership.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const memberships = await Membership.find(filter)
    .populate('memberId', 'name email phone')
    .populate('planId',   'name planType')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { memberships, meta }
}

// ─────────────────────────────────────────────────────────────────────────────
// FREEZE / PAUSE
// ─────────────────────────────────────────────────────────────────────────────

export const requestFreeze = async (membershipId, memberId, centerId, { startDate, days, reason }) => {
  const membership = await Membership.findOne({
    _id     : membershipId,
    memberId,
    centerId,
    status  : 'active',
  })

  if (!membership) throw new ApiError(404, 'Active membership not found')
  if (membership.isFrozen) throw new ApiError(400, 'Membership is already frozen')

  const plan       = await MembershipPlan.findById(membership.planId).lean()
  const maxDays    = plan?.maxFreezeDaysPerYear ?? MAX_FREEZE_DAYS_PER_YEAR
  const yearlyUsed = membership.totalFrozenDaysThisYear ?? 0

  if (yearlyUsed + days > maxDays) {
    throw new ApiError(
      400,
      'Freeze limit exceeded. You have ' + (maxDays - yearlyUsed) +
      ' freeze days remaining this year.'
    )
  }

  membership.freezeHistory.push({
    startDate,
    endDate: addDays(startDate, days),
    days,
    reason,
  })

  await membership.save()

  return { message: 'Freeze request submitted. Awaiting owner approval.' }
}

export const approveFreeze = async (membershipId, centerId, approvedBy) => {
  const membership = await Membership.findOne({ _id: membershipId, centerId })
  if (!membership) throw new ApiError(404, 'Membership not found')

  const pendingFreeze = membership.freezeHistory.find((f) => !f.approvedBy)
  if (!pendingFreeze) throw new ApiError(400, 'No pending freeze request found')

  const freezeDays = pendingFreeze.days

  pendingFreeze.approvedBy = approvedBy
  pendingFreeze.approvedAt = new Date()

  membership.expiryDate              = addDays(membership.expiryDate, freezeDays)
  membership.isFrozen                = true
  membership.frozenUntil             = pendingFreeze.endDate
  membership.status                  = 'frozen'
  membership.totalFrozenDaysThisYear += freezeDays

  await membership.save()
  return membership
}

export const rejectFreeze = async (membershipId, centerId) => {
  const membership = await Membership.findOne({ _id: membershipId, centerId })
  if (!membership) throw new ApiError(404, 'Membership not found')

  const pendingIndex = membership.freezeHistory.findIndex((f) => !f.approvedBy)
  if (pendingIndex === -1) throw new ApiError(400, 'No pending freeze request found')

  membership.freezeHistory.splice(pendingIndex, 1)
  await membership.save()

  return { message: 'Freeze request rejected' }
}

// ─── Public: List active plans for tenant landing page ───────────────────────
export const getPublicPlans = async (centerId) => {
  const plans = await MembershipPlan.find({
    centerId,
    isActive: true,
  })
    .select('name description planType price durationDays facilityTypes features displayOrder isPopular')
    .sort({ price: 1 })
    .lean()

  return { plans, total: plans.length }
}

// ─── Get member's own memberships ────────────────────────────
export const getMyMemberships = async (memberId, centerId) => {
  const today = new Date().toISOString().split('T')[0]

  const memberships = await Membership.find({ memberId, centerId })
    .sort({ createdAt: -1 })
    .lean()

  // Categorize
  const active = []
  const expired = []
  const pending = []
  const cancelled = []

  for (const m of memberships) {
    const isCurrentlyValid = m.startDate <= today && m.expiryDate >= today

    if (m.status === 'cancelled') {
      cancelled.push(m)
    } else if (m.status === 'pending') {
      pending.push(m)
    } else if (isCurrentlyValid && m.status === 'active') {
      // Add days remaining
      const daysRemaining = Math.ceil(
        (new Date(m.expiryDate) - new Date(today)) / (1000 * 60 * 60 * 24)
      )
      active.push({ ...m, daysRemaining })
    } else {
      expired.push(m)
    }
  }

  return { active, pending, expired, cancelled }
}