// server/modules/superadmin/superadmin.service.js

import mongoose from 'mongoose'
import Center from '../center/center.model.js'
import User from '../user/user.model.js'
import Subscription from '../subscription/subscription.model.js'
import Payment from '../payment/payment.model.js'
import Booking from '../booking/booking.model.js'
import AuditLog from '../audit/audit.model.js'
import { generateAccessToken } from '../../utils/tokenUtils.js'

export async function getPlatformOverview() {
  const [
    totalCenters,
    totalUsers,
    totalBookings,
    gmvResult,
    subscriptionStats,
    recentCenters,
    recentAuditLogs,
  ] = await Promise.all([
    Center.countDocuments(),
    User.countDocuments({ role: 'member' }),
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
  ])

  const stats = subscriptionStats[0]

  return {
    totalCenters,
    totalUsers,
    totalBookings,
    gmv: gmvResult[0]?.total || 0,
    mrr: stats.mrr[0]?.total || 0,
    arr: (stats.mrr[0]?.total || 0) * 12,
    byStatus: Object.fromEntries(stats.byStatus.map((s) => [s._id, s.count])),
    byPlan:   Object.fromEntries(stats.byPlan.map((s)   => [s._id, s.count])),
    recentCenters,
    recentAuditLogs,
  }
}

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
      ownerId: obj.ownerUserId,  // alias for frontend compatibility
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

  const [center, subscription, bookingStats, paymentStats, auditLogs] =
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
    ])

  if (!center) throw new Error('Center not found')

  // Alias for frontend
  const centerObj = center.toJSON()
  centerObj.ownerId = centerObj.ownerUserId

  return {
    center: centerObj,
    subscription,
    bookingStats: Object.fromEntries(bookingStats.map((s) => [s._id, s.count])),
    revenue: paymentStats[0]?.total || 0,
    totalTransactions: paymentStats[0]?.count || 0,
    auditLogs,
  }
}

export async function generateImpersonationToken(centerId, superAdminId) {
  const center = await Center.findById(centerId).populate('ownerUserId')
  if (!center) throw new Error('Center not found')
  if (!center.ownerUserId) throw new Error('Center has no owner assigned')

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