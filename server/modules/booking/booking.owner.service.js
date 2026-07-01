import Booking  from './booking.model.js'
import Payment  from '../payment/payment.model.js'
import Facility from '../facility/facility.model.js'
import { paginate } from '../../utils/pagination.js'
import { BOOKING_STATUS, ACTIVE_BOOKING_STATUSES } from '../../constants/paymentStatus.js'

// ─────────────────────────────────────────────────────────────────────────────
// SUMMARY — per-facility-type stats for dashboard
// ─────────────────────────────────────────────────────────────────────────────

export const getOwnerBookingSummary = async (centerId) => {
  const now       = new Date()
  const todayStr  = now.toISOString().split('T')[0]
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

  // All bookings this month grouped by bookingType + status
  const [monthlyAgg, todayAgg, revenueAgg] = await Promise.all([
    Booking.aggregate([
      {
        $match: {
          centerId,
          date: { $gte: monthStart },
          bookingType: { $ne: 'blocked' },
        },
      },
      {
        $group: {
          _id:   { bookingType: '$bookingType', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]),

    Booking.aggregate([
      {
        $match: {
          centerId,
          date: todayStr,
          bookingType: { $ne: 'blocked' },
        },
      },
      {
        $group: {
          _id:   { bookingType: '$bookingType', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]),

    Booking.aggregate([
      {
        $match: {
          centerId,
          date: { $gte: monthStart },
          status: BOOKING_STATUS.CONFIRMED,
          bookingType: { $ne: 'blocked' },
        },
      },
      {
        $group: {
          _id:   '$bookingType',
          revenue: { $sum: '$amountPaid' },
        },
      },
    ]),
  ])

  // Map bookingType → facility category
  const typeToCategory = {
    futsal_slot      : 'futsal',
    futsal_recurring : 'futsal',
    swimming_ticket  : 'swimming',
    swimming_training: 'swimming',
    gym_daypass      : 'gym',
    gym_membership   : 'gym',
    cardio_slot      : 'cardio',
    cardio_daypass   : 'cardio',
    cardio_membership: 'cardio',
    zumba_enrollment : 'zumba',
    zumba_membership : 'zumba',
  }

  // Build nested summary
  const categories = ['futsal', 'swimming', 'gym', 'cardio', 'zumba']
  const summary = {}
  for (const cat of categories) {
    summary[cat] = {
      monthly : { total: 0, confirmed: 0, pending: 0, cancelled: 0, no_show: 0, completed: 0 },
      today   : { total: 0, confirmed: 0, pending: 0 },
      revenue : 0,
    }
  }

  for (const row of monthlyAgg) {
    const cat = typeToCategory[row._id.bookingType]
    if (!cat) continue
    const s = summary[cat].monthly
    s.total += row.count

    const st = row._id.status
    if (st === BOOKING_STATUS.CONFIRMED)  s.confirmed  += row.count
    if (st === BOOKING_STATUS.COMPLETED)  s.completed  += row.count
    if (st === BOOKING_STATUS.CANCELLED)  s.cancelled  += row.count
    if (st === BOOKING_STATUS.NO_SHOW)    s.no_show    += row.count
    if (
      st === BOOKING_STATUS.PENDING ||
      st === BOOKING_STATUS.PENDING_CASH ||
      st === 'pending_bank_verification' ||
      st === BOOKING_STATUS.TENTATIVE
    ) s.pending += row.count
  }

  for (const row of todayAgg) {
    const cat = typeToCategory[row._id.bookingType]
    if (!cat) continue
    const t = summary[cat].today
    t.total += row.count
    const st = row._id.status
    if (st === BOOKING_STATUS.CONFIRMED)  t.confirmed += row.count
    if (
      st === BOOKING_STATUS.PENDING ||
      st === BOOKING_STATUS.PENDING_CASH ||
      st === 'pending_bank_verification' ||
      st === BOOKING_STATUS.TENTATIVE
    ) t.pending += row.count
  }

  for (const row of revenueAgg) {
    const cat = typeToCategory[row._id]
    if (!cat) continue
    summary[cat].revenue += row.revenue
  }

  // Totals across all categories
  const totals = {
    monthly : { total: 0, confirmed: 0, pending: 0, cancelled: 0, no_show: 0, completed: 0 },
    today   : { total: 0, confirmed: 0, pending: 0 },
    revenue : 0,
  }
  for (const cat of categories) {
    for (const [k, v] of Object.entries(summary[cat].monthly)) totals.monthly[k] += v
    for (const [k, v] of Object.entries(summary[cat].today))   totals.today[k]   += v
    totals.revenue += summary[cat].revenue
  }

  return { summary, totals, month: monthStart, today: todayStr }
}

// ─────────────────────────────────────────────────────────────────────────────
// ALL BOOKINGS — filterable list for owner
// ─────────────────────────────────────────────────────────────────────────────

export const getOwnerBookings = async (centerId, query) => {
  const filter = {
    centerId,
    bookingType: { $ne: 'blocked' },
  }

  // Filters
  if (query.status)       filter.status      = query.status
  if (query.bookingType)  filter.bookingType  = query.bookingType
  if (query.facilityId)   filter.facilityId   = new Object(query.facilityId)
  if (query.memberId)     filter.memberId     = new Object(query.memberId)
  if (query.date)         filter.date         = query.date
  if (query.paymentMethod) filter.paymentMethod = query.paymentMethod

  // Category filter — maps to bookingType array
  if (query.category) {
    const categoryMap = {
      futsal   : ['futsal_slot', 'futsal_recurring'],
      swimming : ['swimming_ticket', 'swimming_training'],
      gym      : ['gym_daypass', 'gym_membership'],
      cardio   : ['cardio_slot', 'cardio_daypass', 'cardio_membership'],
      zumba    : ['zumba_enrollment', 'zumba_membership'],
    }
    const types = categoryMap[query.category]
    if (types) filter.bookingType = { $in: types }
  }

  // Date range
  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to)   filter.date.$lte = query.to
  }

  // Search by member name/phone/email — requires lookup, do after paginate
  const needsMemberSearch = !!query.search

  let bookings, meta

  if (needsMemberSearch) {
    // For search we fetch all matching on member fields via aggregation
    const pipeline = [
      { $match: filter },
      {
        $lookup: {
          from        : 'users',
          localField  : 'memberId',
          foreignField: '_id',
          as          : 'member',
        },
      },
      { $unwind: { path: '$member', preserveNullAndEmpty: true } },
      {
        $match: {
          $or: [
            { 'member.name' : { $regex: query.search, $options: 'i' } },
            { 'member.email': { $regex: query.search, $options: 'i' } },
            { 'member.phone': { $regex: query.search, $options: 'i' } },
          ],
        },
      },
      { $sort: { date: -1, startTime: -1 } },
    ]

    const totalPipeline = [...pipeline, { $count: 'total' }]
    const [countResult, raw] = await Promise.all([
      Booking.aggregate(totalPipeline),
      Booking.aggregate([
        ...pipeline,
        { $skip  : Number(query.page  > 1 ? (query.page - 1) * (query.limit || 20) : 0) },
        { $limit : Number(query.limit || 20) },
        {
          $lookup: {
            from        : 'facilities',
            localField  : 'facilityId',
            foreignField: '_id',
            as          : 'facility',
          },
        },
        { $unwind: { path: '$facility', preserveNullAndEmpty: true } },
        {
          $lookup: {
            from        : 'payments',
            localField  : 'paymentId',
            foreignField: '_id',
            as          : 'payment',
          },
        },
        { $unwind: { path: '$payment', preserveNullAndEmpty: true } },
      ]),
    ])

    const total = countResult[0]?.total ?? 0
    const page  = Number(query.page) || 1
    const limit = Number(query.limit) || 20

    // Reshape aggregation result to match populate shape
    bookings = raw.map((b) => ({
      ...b,
      facilityId: b.facility ?? null,
      memberId  : b.member   ?? null,
      paymentId : b.payment  ?? null,
    }))

    meta = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  } else {
    // Standard paginated query
    const totalCount = await Booking.countDocuments(filter)
    const { skip, limit: lim, meta: paginateMeta } = paginate(query, totalCount)

    bookings = await Booking.find(filter)
      .populate('facilityId', 'name type sport')
      .populate('memberId',   'name email phone profilePhoto')
      .populate('paymentId',  'method status amount confirmedAt')
      .skip(skip)
      .limit(lim)
      .sort({ date: -1, startTime: -1 })
      .lean()

    meta = paginateMeta
  }

  return { bookings, meta }
}

// ─────────────────────────────────────────────────────────────────────────────
// CALENDAR VIEW — futsal slots for a given date range
// ─────────────────────────────────────────────────────────────────────────────

export const getOwnerCalendar = async (centerId, query) => {
  const { facilityId, from, to } = query

  if (!from || !to) {
    throw new Error('from and to date params required')
  }

  const filter = {
    centerId,
    date: { $gte: from, $lte: to },
    bookingType: {
      $in: ['futsal_slot', 'futsal_recurring', 'blocked', 'cardio_slot'],
    },
  }

  if (facilityId) filter.facilityId = facilityId

  const bookings = await Booking.find(filter)
    .populate('memberId',   'name phone')
    .populate('facilityId', 'name type slotDurationMinutes pricingTiers')
    .sort({ date: 1, startTime: 1 })
    .lean()

  // Group by date → facilityId → slots
  const grouped = {}
  for (const b of bookings) {
    const dateKey = b.date
    const facKey  = b.facilityId?._id?.toString() ?? 'unknown'

    if (!grouped[dateKey]) grouped[dateKey] = {}
    if (!grouped[dateKey][facKey]) {
      grouped[dateKey][facKey] = {
        facility: b.facilityId,
        slots   : [],
      }
    }

    grouped[dateKey][facKey].slots.push({
      _id        : b._id,
      startTime  : b.startTime,
      endTime    : b.endTime,
      status     : b.status,
      bookingType: b.bookingType,
      member     : b.memberId,
      totalAmount: b.totalAmount,
      amountPaid : b.amountPaid,
      isFreeReward: b.isFreeReward,
    })
  }

  return { calendar: grouped, from, to }
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCELLATION AUDIT TRAIL
// ─────────────────────────────────────────────────────────────────────────────

export const getCancellationAudit = async (centerId, query) => {
  const filter = {
    centerId,
    status     : BOOKING_STATUS.CANCELLED,
    cancelledAt: { $ne: null },
  }

  if (query.from || query.to) {
    filter.cancelledAt = {}
    if (query.from) filter.cancelledAt.$gte = new Date(query.from)
    if (query.to)   filter.cancelledAt.$lte = new Date(query.to + 'T23:59:59Z')
  }

  if (query.isEmergency === 'true')  filter['emergencyCancel.isEmergency'] = true
  if (query.facilityId)              filter.facilityId = query.facilityId

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId',  'name type')
    .populate('memberId',    'name email phone')
    .populate('cancelledBy', 'name role')
    .skip(skip)
    .limit(limit)
    .sort({ cancelledAt: -1 })
    .lean()

  // Pull payment info for refund status
  const bookingIds = bookings.map((b) => b._id)
  const payments   = await Payment.find({
    referenceId : { $in: bookingIds },
    referenceType: 'booking',
  }).lean()

  const paymentMap = {}
  for (const p of payments) {
    paymentMap[p.referenceId.toString()] = p
  }

  const enriched = bookings.map((b) => ({
    ...b,
    payment      : paymentMap[b._id.toString()] ?? null,
    refundStatus : paymentMap[b._id.toString()]?.status === 'refunded'
      ? 'refunded'
      : b.amountPaid > 0
        ? 'pending_refund'
        : 'no_payment',
  }))

  return { cancellations: enriched, meta }
}

// ─────────────────────────────────────────────────────────────────────────────
// PER-MEMBER BOOKING HISTORY
// ─────────────────────────────────────────────────────────────────────────────

export const getMemberBookingHistory = async (centerId, memberId, query) => {
  const filter = { centerId, memberId }

  if (query.status)      filter.status      = query.status
  if (query.bookingType) filter.bookingType  = query.bookingType
  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to)   filter.date.$lte = query.to
  }

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type sport')
    .populate('paymentId',  'method status amount confirmedAt')
    .skip(skip)
    .limit(limit)
    .sort({ date: -1 })
    .lean()

  // Quick stats for this member at this center
  const [stats] = await Booking.aggregate([
    { $match: { centerId, memberId } },
    {
      $group: {
        _id          : null,
        totalBookings: { $sum: 1 },
        totalSpent   : { $sum: '$amountPaid' },
        completed    : { $sum: { $cond: [{ $eq: ['$status', BOOKING_STATUS.COMPLETED]  }, 1, 0] } },
        noShows      : { $sum: { $cond: [{ $eq: ['$status', BOOKING_STATUS.NO_SHOW]    }, 1, 0] } },
        cancelled    : { $sum: { $cond: [{ $eq: ['$status', BOOKING_STATUS.CANCELLED]  }, 1, 0] } },
        confirmed    : { $sum: { $cond: [{ $eq: ['$status', BOOKING_STATUS.CONFIRMED]  }, 1, 0] } },
      },
    },
  ])

  return {
    bookings,
    meta,
    memberStats: stats ?? {
      totalBookings: 0, totalSpent: 0,
      completed: 0, noShows: 0, cancelled: 0, confirmed: 0,
    },
  }
}