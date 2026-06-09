// server/modules/superadmin/superadmin.service.js

import mongoose from 'mongoose'
import Center from '../center/center.model.js'
import User from '../user/user.model.js'
import Subscription from '../subscription/subscription.model.js'
import Payment from '../payment/payment.model.js'
import Booking from '../booking/booking.model.js'
import AuditLog from '../audit/audit.model.js'
import { generateAccessToken } from '../../utils/tokenUtils.js'
import ApiError from '../../utils/ApiError.js'

// ═══════════════════════════════════════════════════════════════
// PLATFORM OVERVIEW
// ═══════════════════════════════════════════════════════════════

export async function getPlatformOverview() {
  const [
    totalCenters,
    totalUsers,
    totalMembers,
    totalStaff,
    totalOwners,
    totalBookings,
    gmvResult,
    subscriptionStats,
    recentCenters,
    recentAuditLogs,
    recentUsers,
  ] = await Promise.all([
    Center.countDocuments(),
    User.countDocuments(),
    User.countDocuments({ role: 'member' }),
    User.countDocuments({ role: 'staff' }),
    User.countDocuments({ role: 'owner' }),
    Booking.countDocuments(),
    Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Subscription.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byPlan:   [{ $group: { _id: '$plan',   count: { $sum: 1 } } }],
          mrr: [
            { $match: { status: 'active' } },
            {
              $group: {
                _id: null,
                total: {
                  $sum: {
                    $switch: {
                      branches: [
                        { case: { $eq: ['$plan', 'starter']    }, then: 3000  },
                        { case: { $eq: ['$plan', 'pro']        }, then: 7000  },
                        { case: { $eq: ['$plan', 'enterprise'] }, then: 15000 },
                      ],
                      default: 0,
                    },
                  },
                },
              },
            },
          ],
        },
      },
    ]),
    Center.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('ownerUserId', 'name email'),
    AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('actor.userId', 'name'),
    User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email role centerId createdAt')
      .populate('centerId', 'name'),
  ])

  const stats = subscriptionStats[0]

  return {
    totalCenters,
    totalUsers,
    totalMembers,
    totalStaff,
    totalOwners,
    totalBookings,
    gmv: gmvResult[0]?.total || 0,
    mrr: stats.mrr[0]?.total || 0,
    arr: (stats.mrr[0]?.total || 0) * 12,
    byStatus: Object.fromEntries(stats.byStatus.map((s) => [s._id, s.count])),
    byPlan:   Object.fromEntries(stats.byPlan.map((s)   => [s._id, s.count])),
    recentCenters,
    recentAuditLogs,
    recentUsers,
  }
}

// ═══════════════════════════════════════════════════════════════
// CENTERS — existing + enhanced
// ═══════════════════════════════════════════════════════════════

export async function getAllCenters({ page = 1, limit = 20, status, plan, search }) {
  const subQuery = {}
  if (status) subQuery.status = status
  if (plan)   subQuery.plan   = plan

  let centerIdFilter
  if (status || plan) {
    const subs = await Subscription.find(subQuery).select('centerId')
    centerIdFilter = subs.map((s) => s.centerId)
  }

  const centerQuery = {}
  if (centerIdFilter) centerQuery._id = { $in: centerIdFilter }
  if (search) {
    centerQuery.$or = [
      { name: { $regex: search, $options: 'i' } },
      { 'contact.email': { $regex: search, $options: 'i' } },
      { slug: { $regex: search, $options: 'i' } },
    ]
  }

  const skip = (page - 1) * limit

  const [centers, total] = await Promise.all([
    Center.find(centerQuery)
      .populate('ownerUserId', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Center.countDocuments(centerQuery),
  ])

  const ids  = centers.map((c) => c._id)
  const subs = await Subscription.find({ centerId: { $in: ids } })
  const subMap = Object.fromEntries(subs.map((s) => [s.centerId.toString(), s]))

  const enriched = centers.map((c) => {
    const obj = c.toJSON()
    return {
      ...obj,
      ownerId: obj.ownerUserId,
      subscription: subMap[c._id.toString()] || null,
    }
  })

  return {
    centers: enriched,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getCenterDetail(centerId) {
  const oid = new mongoose.Types.ObjectId(centerId)

  const [center, subscription, bookingStats, paymentStats, auditLogs, userCounts] =
    await Promise.all([
      Center.findById(oid).populate('ownerUserId', 'name email phone createdAt'),
      Subscription.findOne({ centerId: oid }),
      Booking.aggregate([
        { $match: { centerId: oid } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { centerId: oid, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      AuditLog.find({ centerId: oid })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('actor.userId', 'name'),
      User.aggregate([
        { $match: { centerId: oid } },
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
    ])

  if (!center) throw new ApiError(404, 'Center not found')

  const centerObj = center.toJSON()
  centerObj.ownerId = centerObj.ownerUserId

  return {
    center: centerObj,
    subscription,
    bookingStats: Object.fromEntries(bookingStats.map((s) => [s._id, s.count])),
    revenue: paymentStats[0]?.total || 0,
    totalTransactions: paymentStats[0]?.count || 0,
    auditLogs,
    userCounts: Object.fromEntries(userCounts.map((u) => [u._id, u.count])),
  }
}

export async function deleteCenter(centerId, superAdminId) {
  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  // Soft delete — mark inactive, keep data for 90 days
  center.isActive = false
  center.deletedAt = new Date()
  center.deletedBy = superAdminId
  await center.save()

  // Also suspend subscription
  await Subscription.updateOne(
    { centerId: center._id },
    { status: 'cancelled', cancelledAt: new Date() }
  )

  await AuditLog.create({
    centerId: center._id,
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'CENTER_DELETED',
    target: 'Center',
    targetId: center._id,
    metadata: { centerName: center.name, slug: center.slug },
  })

  return { message: 'Center deleted (soft delete — recoverable for 90 days)' }
}

export async function generateImpersonationToken(centerId, superAdminId) {
  const center = await Center.findById(centerId).populate('ownerUserId')
  if (!center) throw new ApiError(404, 'Center not found')
  if (!center.ownerUserId) throw new ApiError(404, 'Center has no owner assigned')

  await AuditLog.create({
    centerId,
    actor:    { userId: superAdminId, role: 'superadmin' },
    action:   'OWNER_IMPERSONATED',
    target:   'User',
    targetId: center.ownerUserId._id,
    metadata: { ownerEmail: center.ownerUserId.email },
  })

  const token = generateAccessToken({
    userId:         center.ownerUserId._id,
    role:           center.ownerUserId.role,
    centerId:       center._id,
    impersonatedBy: superAdminId,
  })

  return { token, owner: center.ownerUserId }
}

// ═══════════════════════════════════════════════════════════════
// USERS — NEW
// ═══════════════════════════════════════════════════════════════

export async function getAllUsers({
  page = 1, limit = 20, role, status, centerId, search,
}) {
  const query = {}
  if (role)     query.role     = role
  if (centerId) query.centerId = centerId
  if (status === 'active')   query.isActive = true
  if (status === 'inactive') query.isActive = false
  if (status === 'unverified') query.isEmailVerified = false
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { username: { $regex: search, $options: 'i' } },
    ]
  }

  const skip = (page - 1) * limit

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password -refreshTokenHash -twoFactor.secret -twoFactor.backupCodes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('centerId', 'name slug'),
    User.countDocuments(query),
  ])

  return {
    users,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getUserDetail(userId) {
  const user = await User.findById(userId)
    .select('-password -refreshTokenHash -twoFactor.secret -twoFactor.backupCodes')
    .populate('centerId', 'name slug')
    .populate('approvedBy', 'name email')

  if (!user) throw new ApiError(404, 'User not found')

  // Get user activity stats
  const [bookingCount, paymentTotal, lastBooking, recentAudit] = await Promise.all([
    Booking.countDocuments({ userId: user._id }),
    Payment.aggregate([
      { $match: { userId: user._id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Booking.findOne({ userId: user._id })
      .sort({ createdAt: -1 })
      .select('createdAt status'),
    AuditLog.find({ 'actor.userId': user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('centerId', 'name'),
  ])

  return {
    user,
    stats: {
      totalBookings: bookingCount,
      totalSpent: paymentTotal[0]?.total || 0,
      lastBookingDate: lastBooking?.createdAt || null,
    },
    recentActivity: recentAudit,
  }
}

export async function suspendUser(userId, superAdminId, reason = '') {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.role === 'superadmin') {
    throw new ApiError(403, 'Cannot suspend a superadmin')
  }

  user.isActive = false
  user.refreshTokenHash = null   // force logout
  await user.save()

  await AuditLog.create({
    centerId: user.centerId,
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'USER_SUSPENDED',
    target: 'User',
    targetId: user._id,
    metadata: { email: user.email, role: user.role, reason },
  })

  return { message: 'User suspended successfully' }
}

export async function activateUser(userId, superAdminId) {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, 'User not found')

  user.isActive = true
  await user.save()

  await AuditLog.create({
    centerId: user.centerId,
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'USER_ACTIVATED',
    target: 'User',
    targetId: user._id,
    metadata: { email: user.email, role: user.role },
  })

  return { message: 'User activated successfully' }
}

export async function deleteUser(userId, superAdminId) {
  const user = await User.findById(userId)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.role === 'superadmin') {
    throw new ApiError(403, 'Cannot delete a superadmin')
  }
  if (user.role === 'owner') {
    throw new ApiError(403, 'Cannot delete an owner — delete the center instead')
  }

  await AuditLog.create({
    centerId: user.centerId,
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'USER_DELETED',
    target: 'User',
    targetId: user._id,
    metadata: { email: user.email, name: user.name, role: user.role },
  })

  await user.deleteOne()
  return { message: 'User deleted permanently' }
}

// ═══════════════════════════════════════════════════════════════
// OWNERS — Quick contact view
// ═══════════════════════════════════════════════════════════════

export async function getAllOwners({ page = 1, limit = 50, search }) {
  const query = { role: 'owner' }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ]
  }

  const skip = (page - 1) * limit

  const [owners, total] = await Promise.all([
    User.find(query)
      .select('name email phone profilePhoto isActive isEmailVerified createdAt centerId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('centerId', 'name slug isActive'),
    User.countDocuments(query),
  ])

  // Attach subscription info per owner
  const centerIds = owners.map((o) => o.centerId?._id).filter(Boolean)
  const subs = await Subscription.find({ centerId: { $in: centerIds } })
  const subMap = Object.fromEntries(subs.map((s) => [s.centerId.toString(), s]))

  const enriched = owners.map((o) => ({
    ...o.toJSON(),
    subscription: o.centerId ? subMap[o.centerId._id.toString()] : null,
  }))

  return {
    owners: enriched,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

// ═══════════════════════════════════════════════════════════════
// EXPORT — CSV
// ═══════════════════════════════════════════════════════════════

export async function exportUsers({ role }) {
  const query = role ? { role } : {}
  const users = await User.find(query)
    .select('name email phone role isActive isEmailVerified createdAt centerId')
    .populate('centerId', 'name')
    .lean()

  const rows = users.map((u) => ({
    Name: u.name,
    Email: u.email || '',
    Phone: u.phone || '',
    Role: u.role,
    Center: u.centerId?.name || '',
    Active: u.isActive ? 'Yes' : 'No',
    Verified: u.isEmailVerified ? 'Yes' : 'No',
    CreatedAt: new Date(u.createdAt).toISOString().split('T')[0],
  }))

  return rows
}

export async function exportCenters() {
  const centers = await Center.find()
    .populate('ownerUserId', 'name email phone')
    .lean()

  const centerIds = centers.map((c) => c._id)
  const subs = await Subscription.find({ centerId: { $in: centerIds } })
  const subMap = Object.fromEntries(subs.map((s) => [s.centerId.toString(), s]))

  const rows = centers.map((c) => {
    const sub = subMap[c._id.toString()]
    return {
      Name: c.name,
      Slug: c.slug,
      Owner: c.ownerUserId?.name || '',
      OwnerEmail: c.ownerUserId?.email || '',
      OwnerPhone: c.ownerUserId?.phone || '',
      Plan: sub?.plan || 'none',
      Status: sub?.status || 'none',
      Active: c.isActive ? 'Yes' : 'No',
      CreatedAt: new Date(c.createdAt).toISOString().split('T')[0],
    }
  })

  return rows
}

// ═══════════════════════════════════════════════════════════════
// AUDIT LOGS
// ═══════════════════════════════════════════════════════════════

export async function getAuditLogs({ centerId, page = 1, limit = 50, action }) {
  const query = {}
  if (centerId) query.centerId = new mongoose.Types.ObjectId(centerId)
  if (action)   query.action   = action

  const skip = (page - 1) * limit

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actor.userId', 'name email')
      .populate('centerId', 'name'),
    AuditLog.countDocuments(query),
  ])

  return { logs, total, page, totalPages: Math.ceil(total / limit) }
}

// ═══════════════════════════════════════════════════════════════
// REVENUE ANALYTICS
// ═══════════════════════════════════════════════════════════════

export async function getRevenueAnalytics({ period = '30d' }) {
  const now = new Date()
  let startDate

  switch (period) {
    case '7d':  startDate = new Date(now - 7  * 86400000); break
    case '30d': startDate = new Date(now - 30 * 86400000); break
    case '90d': startDate = new Date(now - 90 * 86400000); break
    case '1y':  startDate = new Date(now - 365 * 86400000); break
    default:    startDate = new Date(now - 30 * 86400000)
  }

  const [
    revenueOverTime,
    revenueByCenterTop,
    revenueByMethod,
    platformMrrTrend,
    totalGmv,
    totalTransactions,
    avgOrderValue,
    newCentersOverTime,
  ] = await Promise.all([

    // Daily revenue over time
    Payment.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    // Top 10 centers by revenue
    Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$centerId',
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'centers',
          localField: '_id',
          foreignField: '_id',
          as: 'center',
        },
      },
      { $unwind: { path: '$center', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          centerName: '$center.name',
          centerSlug: '$center.slug',
          revenue: 1,
          count: 1,
        },
      },
    ]),

    // Revenue by payment method
    Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$method',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),

    // // Platform subscription MRR trend (last 6 months)
Subscription.aggregate([
  { $match: { currentPeriodStart: { $ne: null } } },
  {
    $group: {
      _id: {
        $dateToString: {
          format: '%Y-%m',
          date: '$currentPeriodStart',
        },
      },
      mrr: {
        $sum: {
          $switch: {
            branches: [
              { case: { $eq: ['$plan', 'starter']    }, then: 3000  },
              { case: { $eq: ['$plan', 'pro']        }, then: 7000  },
              { case: { $eq: ['$plan', 'enterprise'] }, then: 15000 },
            ],
            default: 0,
          },
        },
      },
      count: { $sum: 1 },
    },
  },
  { $sort: { _id: 1 } },
  { $limit: 6 },
]),

    // Total GMV
    Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),

    // Total transactions in period
    Payment.countDocuments({
      status: 'completed',
      createdAt: { $gte: startDate },
    }),

    // Average order value in period
    Payment.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      { $group: { _id: null, avg: { $avg: '$amount' } } },
    ]),

    // New centers over time
    Center.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ])

  return {
    revenueOverTime,
    revenueByCenterTop,
    revenueByMethod,
    platformMrrTrend,
    totalGmv: totalGmv[0]?.total || 0,
    totalTransactions,
    avgOrderValue: Math.round(avgOrderValue[0]?.avg || 0),
    newCentersOverTime,
  }
}

// ═══════════════════════════════════════════════════════════════
// SUBSCRIPTION ANALYTICS
// ═══════════════════════════════════════════════════════════════

export async function getSubscriptionAnalytics() {
  const [
    byPlan,
    byStatus,
    trialConversionData,
    recentUpgrades,
    churnData,
    growthData,
  ] = await Promise.all([

    // Distribution by plan
    Subscription.aggregate([
      {
        $group: {
          _id: '$plan',
          count: { $sum: 1 },
          mrr: {
            $sum: {
              $switch: {
                branches: [
                  { case: { $eq: ['$plan', 'starter']    }, then: 3000  },
                  { case: { $eq: ['$plan', 'pro']        }, then: 7000  },
                  { case: { $eq: ['$plan', 'enterprise'] }, then: 15000 },
                ],
                default: 0,
              },
            },
          },
        },
      },
      { $sort: { mrr: -1 } },
    ]),

    // Distribution by status
    Subscription.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // Trial → paid conversion
    Subscription.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          converted: {
            $sum: {
              $cond: [{ $ne: ['$plan', 'trial'] }, 1, 0],
            },
          },
          trialing: {
            $sum: {
              $cond: [{ $eq: ['$status', 'trialing'] }, 1, 0],
            },
          },
          active: {
            $sum: {
              $cond: [{ $eq: ['$status', 'active'] }, 1, 0],
            },
          },
          suspended: {
            $sum: {
              $cond: [{ $eq: ['$status', 'suspended'] }, 1, 0],
            },
          },
        },
      },
    ]),

    // Recent plan upgrades
    Subscription.find({ plan: { $ne: 'trial' }, status: 'active' })
      .sort({ updatedAt: -1 })
      .limit(10)
      .populate('centerId', 'name slug'),

    // Cancelled / churned this month
    Subscription.countDocuments({
      status: 'cancelled',
      updatedAt: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      },
    }),

    // Monthly growth (centers created per month last 6 months)
    Center.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]),
  ])

  const conv = trialConversionData[0] || {}
  const conversionRate = conv.total > 0
    ? ((conv.converted / conv.total) * 100).toFixed(1)
    : 0

  return {
    byPlan,
    byStatus,
    summary: {
      total: conv.total || 0,
      converted: conv.converted || 0,
      trialing: conv.trialing || 0,
      active: conv.active || 0,
      suspended: conv.suspended || 0,
      conversionRate: parseFloat(conversionRate),
    },
    recentUpgrades,
    churnThisMonth: churnData,
    growthData,
  }
}

// ═══════════════════════════════════════════════════════════════
// EMAIL BROADCAST
// ═══════════════════════════════════════════════════════════════

export async function sendBroadcast({
  subject,
  message,
  targetRole,
  targetPlan,
  superAdminId,
}) {
  // Build user query
  const userQuery = {}
  if (targetRole) userQuery.role = targetRole
  if (!targetRole) userQuery.role = { $in: ['owner', 'staff', 'member'] }

  // If targeting by plan — find centers on that plan first
  if (targetPlan) {
    const subs = await Subscription.find({ plan: targetPlan }).select('centerId')
    const centerIds = subs.map((s) => s.centerId)
    userQuery.centerId = { $in: centerIds }
  }

  const users = await User.find(userQuery)
    .select('name email')
    .lean()

  const recipients = users.filter((u) => u.email)

  if (recipients.length === 0) {
    throw new ApiError(400, 'No recipients found matching criteria')
  }

  // Send emails in batches of 50 (Resend rate limit)
  const BATCH = 50
  let sent = 0
  let failed = 0

  const { default: resendClient } = await import('../../config/resend.js')
  const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'noreply@anjef.com.np'

  for (let i = 0; i < recipients.length; i += BATCH) {
    const batch = recipients.slice(i, i + BATCH)

    const batchPromises = batch.map(async (user) => {
      const html = `
        <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
          <div style="margin-bottom: 24px;">
            <div style="width: 36px; height: 36px; background: #0a0a0a; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; color: white; font-weight: 800; font-size: 16px; margin-bottom: 12px;">R</div>
            <strong style="display: block; font-size: 18px; color: #0a0a0a;">RecCenterOS</strong>
          </div>
          <h2 style="color: #0a0a0a; font-size: 22px; font-weight: 700; margin: 0 0 16px; letter-spacing: -0.02em;">
            ${subject}
          </h2>
          <div style="color: #4a4a4a; font-size: 14px; line-height: 1.7; margin-bottom: 32px; white-space: pre-wrap;">
Hi ${user.name},

${message}
          </div>
          <div style="border-top: 1px solid #ededed; padding-top: 20px;">
            <p style="color: #8a8a8a; font-size: 12px; margin: 0;">
              This message was sent by the RecCenterOS team to all platform users.
              If you have questions, contact <a href="mailto:support@reccenteros.xyz" style="color: #0a0a0a;">support@reccenteros.xyz</a>.
            </p>
          </div>
        </div>
      `

      try {
        await resendClient.emails.send({
          from: `RecCenterOS <${FROM_EMAIL}>`,
          to: [user.email],
          subject,
          html,
        })
        return 'sent'
      } catch {
        return 'failed'
      }
    })

    const results = await Promise.all(batchPromises)
    sent   += results.filter((r) => r === 'sent').length
    failed += results.filter((r) => r === 'failed').length

    // Small delay between batches
    if (i + BATCH < recipients.length) {
      await new Promise((r) => setTimeout(r, 200))
    }
  }

  // Audit log
  await AuditLog.create({
    actor: { userId: superAdminId, role: 'superadmin' },
    action: 'BROADCAST_SENT',
    target: 'User',
    metadata: {
      subject,
      targetRole,
      targetPlan,
      totalRecipients: recipients.length,
      sent,
      failed,
    },
  })

  return {
    totalRecipients: recipients.length,
    sent,
    failed,
  }
}