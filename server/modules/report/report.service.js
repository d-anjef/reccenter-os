import mongoose    from 'mongoose'
import Booking     from '../booking/booking.model.js'
import Payment     from '../payment/payment.model.js'
import Membership  from '../membership/membership.model.js'
import Attendance  from '../attendance/attendance.model.js'
import User        from '../user/user.model.js'
import ApiError    from '../../utils/ApiError.js'

// ─── Revenue report ───────────────────────────────────────────────────────────
export const getRevenueReport = async (centerId, { from, to, groupBy = 'day' }) => {
  if (!from || !to) {
    const today = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    from = start.toISOString().split('T')[0]
    to   = today.toISOString().split('T')[0]
  }

  const startDate = new Date(from)
  const endDate   = new Date(to)
  endDate.setHours(23, 59, 59, 999)

  const { default: Payment } = await import('../payment/payment.model.js')

  const groupFormat = {
    day  : { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
    week : { $dateToString: { format: '%Y-W%V',   date: '$createdAt' } },
    month: { $dateToString: { format: '%Y-%m',    date: '$createdAt' } },
  }

  const [revenueByPeriod, revenueByMethod, revenueByReferenceType, totalAgg] = await Promise.all([
    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id             : groupFormat[groupBy] ?? groupFormat.day,
          totalRevenue    : { $sum: '$amount' },
          totalVat        : { $sum: '$vatAmount' },
          transactionCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id         : '$method',
          totalRevenue: { $sum: '$amount' },
          count       : { $sum: 1 },
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id         : '$referenceType',
          totalRevenue: { $sum: '$amount' },
          count       : { $sum: 1 },
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ])

  return {
    revenueByPeriod,
    revenueByMethod,
    revenueByReferenceType,
    totalRevenue: totalAgg[0]?.total ?? 0,
    period: { from, to, groupBy },
  }
}

// ─── Utilization report ───────────────────────────────────────────────────────
export const getUtilizationReport = async (centerId, { from, to }) => {
  if (!from || !to) {
    const today = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    from = start.toISOString().split('T')[0]
    to   = today.toISOString().split('T')[0]
  }

  const startDate = new Date(from)
  const endDate   = new Date(to)
  endDate.setHours(23, 59, 59, 999)

  const { default: Booking } = await import('../booking/booking.model.js')

  const [bookingsByFacility, hourlyHeatmap] = await Promise.all([
    Booking.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : { $in: ['confirmed', 'completed'] },
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id          : '$facilityId',
          totalBookings: { $sum: 1 },
          totalRevenue : { $sum: '$amountPaid' },
        },
      },
      {
        $lookup: {
          from        : 'facilities',
          localField  : '_id',
          foreignField: '_id',
          as          : 'facility',
        },
      },
      { $unwind: '$facility' },
      {
        $project: {
          facilityName : '$facility.name',
          facilityType : '$facility.type',
          totalBookings: 1,
          totalRevenue : 1,
        },
      },
      { $sort: { totalBookings: -1 } },
    ]),

    Booking.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : { $in: ['confirmed', 'completed'] },
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id  : { $substr: ['$startTime', 0, 2] },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ])

  return {
    bookingsByFacility,
    hourlyHeatmap,
    period: { from, to },
  }
}

// ─── Member report ────────────────────────────────────────────────────────────
export const getMemberReport = async (centerId, { from, to }) => {
  if (!from || !to) {
    const today = new Date()
    const start = new Date()
    start.setMonth(start.getMonth() - 6)
    from = start.toISOString().split('T')[0]
    to   = today.toISOString().split('T')[0]
  }

  const startDate = new Date(from)
  const endDate   = new Date(to)
  endDate.setHours(23, 59, 59, 999)

  const { default: User }       = await import('../user/user.model.js')
  const { default: Membership } = await import('../membership/membership.model.js')

  const [newMembersCount, activeMemberships, expiredMemberships, membersByMonth] = await Promise.all([
    User.countDocuments({
      centerId,
      role     : 'member',
      createdAt: { $gte: startDate, $lte: endDate },
    }),

    Membership.countDocuments({
      centerId,
      status    : 'active',
      expiryDate: { $gte: new Date().toISOString().split('T')[0] },
    }),

    Membership.countDocuments({
      centerId,
      status: 'expired',
    }),

    User.aggregate([
      {
        $match: {
          centerId : centerId,
          role     : 'member',
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id  : { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ])

  return {
    newMembersCount,
    activeMemberships,
    expiredMemberships,
    membersByMonth,
    period: { from, to },
  }
}

// ─── Attendance report ────────────────────────────────────────────────────────
export const getAttendanceReport = async (centerId, { from, to, facilityId }) => {
  if (!from || !to) {
    const today = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)
    from = start.toISOString().split('T')[0]
    to   = today.toISOString().split('T')[0]
  }

  const startDate = new Date(from)
  const endDate   = new Date(to)
  endDate.setHours(23, 59, 59, 999)

  const { default: Attendance } = await import('../attendance/attendance.model.js')

  const match = {
    centerId   : centerId,
    checkInTime: { $gte: startDate, $lte: endDate },
  }
  if (facilityId) match.facilityId = facilityId

  const [attendanceByDay, attendanceByFacility, totalAgg] = await Promise.all([
    Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id  : { $dateToString: { format: '%Y-%m-%d', date: '$checkInTime' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id  : '$facilityId',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from        : 'facilities',
          localField  : '_id',
          foreignField: '_id',
          as          : 'facility',
        },
      },
      { $unwind: '$facility' },
      {
        $project: {
          facilityName: '$facility.name',
          facilityType: '$facility.type',
          count       : 1,
        },
      },
      { $sort: { count: -1 } },
    ]),

    Attendance.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: 1 } } },
    ]),
  ])

  return {
    attendanceByDay,
    attendanceByFacility,
    totalAttendance: totalAgg[0]?.total ?? 0,
    period         : { from, to },
  }
}
// ─── Dashboard Stats (owner overview) ─────────────────────────────────────────
export const getDashboardStats = async (centerId) => {
  const now             = new Date()
  const monthStart      = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart  = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd    = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

  // Imports needed
  const { default: Payment }     = await import('../payment/payment.model.js')
  const { default: Booking }     = await import('../booking/booking.model.js')
  const { default: User }        = await import('../user/user.model.js')
  const { default: Membership }  = await import('../membership/membership.model.js')

  // ── Revenue this month + last month ───────────────────────────────────────
  const [thisMonthRevenue, lastMonthRevenue] = await Promise.all([
    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: monthStart },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Payment.aggregate([
      {
        $match: {
          centerId : centerId,
          status   : 'completed',
          createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ])

  const monthlyRevenue     = thisMonthRevenue[0]?.total ?? 0
  const lastMonthTotal     = lastMonthRevenue[0]?.total ?? 0
  const revenueChangePct   = lastMonthTotal > 0
    ? Math.round(((monthlyRevenue - lastMonthTotal) / lastMonthTotal) * 100)
    : 0

  // ── Total bookings this month + last month ────────────────────────────────
  const [thisMonthBookings, lastMonthBookings] = await Promise.all([
    Booking.countDocuments({
      centerId,
      status   : { $in: ['confirmed', 'completed'] },
      createdAt: { $gte: monthStart },
    }),
    Booking.countDocuments({
      centerId,
      status   : { $in: ['confirmed', 'completed'] },
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),
  ])

  const bookingsChangePct = lastMonthBookings > 0
    ? Math.round(((thisMonthBookings - lastMonthBookings) / lastMonthBookings) * 100)
    : 0

  // ── Active members ────────────────────────────────────────────────────────
  const activeMembers = await User.countDocuments({
    centerId,
    role          : 'member',
    isActive      : true,
    approvalStatus: 'approved',
  })

  // Members added this month
  const newMembersThisMonth = await User.countDocuments({
    centerId,
    role     : 'member',
    createdAt: { $gte: monthStart },
  })

  // ── Pending cash + pending approvals ──────────────────────────────────────
  const [pendingCash, pendingApprovals, activeMemberships] = await Promise.all([
    Booking.countDocuments({ centerId, status: 'pending_cash' }),
    User.countDocuments({
      centerId,
      role           : 'member',
      isEmailVerified: true,
      approvalStatus : 'pending',
    }),
    Membership.countDocuments({
      centerId,
      status: 'active',
      expiryDate: { $gte: new Date().toISOString().split('T')[0] },
    }),
  ])

  return {
    monthlyRevenue,
    revenueChangePct,
    totalBookings    : thisMonthBookings,
    bookingsChangePct,
    activeMembers,
    newMembersThisMonth,
    pendingCash,
    pendingApprovals,
    activeMemberships,
  }
}

// ─── Recent Activity Feed ─────────────────────────────────────────────────────
export const getRecentActivity = async (centerId, limit = 10) => {
  const { default: Payment }    = await import('../payment/payment.model.js')
  const { default: Booking }    = await import('../booking/booking.model.js')
  const { default: User }       = await import('../user/user.model.js')
  const { default: Membership } = await import('../membership/membership.model.js')

  const [recentMembers, recentBookings, recentPayments, recentMemberships] = await Promise.all([
    // New member registrations
    User.find({ centerId, role: 'member' })
      .select('name createdAt approvalStatus')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Recent bookings
    Booking.find({ centerId, status: { $in: ['confirmed', 'pending_cash'] } })
      .populate('memberId',   'name')
      .populate('facilityId', 'name type')
      .select('bookingType status date startTime createdAt amountPaid')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Recent payments
    Payment.find({ centerId, status: 'completed' })
      .populate('memberId', 'name')
      .select('amount method referenceType createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Recent memberships
    Membership.find({ centerId, status: 'active' })
      .populate('memberId', 'name')
      .select('planName createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ])

  const activities = []

  recentMembers.forEach((m) => {
    activities.push({
      type     : 'member_registered',
      dotColor : m.approvalStatus === 'approved' ? 'success' : 'warning',
      message  : 'New member ' + (m.approvalStatus === 'approved' ? 'registered' : 'pending approval') + ' — ' + m.name,
      memberName: m.name,
      timestamp: m.createdAt,
    })
  })

  recentBookings.forEach((b) => {
    const facility = b.facilityId?.name ?? 'Facility'
    const memberName = b.memberId?.name ?? 'Member'
    activities.push({
      type     : 'booking',
      dotColor : b.status === 'pending_cash' ? 'warning' : 'info',
      message  : b.status === 'pending_cash'
        ? 'Cash payment pending — ' + memberName + ' (Rs. ' + b.amountPaid + ')'
        : facility + ' booked by ' + memberName + ' — ' + b.startTime + ' slot',
      timestamp: b.createdAt,
    })
  })

  recentPayments.forEach((p) => {
    activities.push({
      type     : 'payment',
      dotColor : 'success',
      message  : 'Payment received — ' + (p.memberId?.name ?? 'Member') + ' (Rs. ' + p.amount + ' via ' + p.method + ')',
      timestamp: p.createdAt,
    })
  })

  recentMemberships.forEach((m) => {
    activities.push({
      type     : 'membership',
      dotColor : 'success',
      message  : 'Membership purchased — ' + (m.memberId?.name ?? 'Member') + ' (' + m.planName + ')',
      timestamp: m.createdAt,
    })
  })

  // Sort by timestamp DESC and limit
  return activities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit)
}