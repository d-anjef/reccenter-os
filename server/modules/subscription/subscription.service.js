// server/modules/subscription/subscription.service.js

import Subscription, { PLAN_CONFIG } from './subscription.model.js'
import Center                         from '../center/center.model.js'
import AuditLog                       from '../audit/audit.model.js'
import ApiError                       from '../../utils/ApiError.js'
import { generateSubscriptionInvoice } from '../../shared/pdf/subscriptionInvoice.service.js'

// ─────────────────────────────────────────────────────────────
// Create trial subscription for new center
// ─────────────────────────────────────────────────────────────
export async function createTrialSubscription(centerId) {
  const existing = await Subscription.findOne({ centerId })
  if (existing) return existing

  const sub = await Subscription.create({
    centerId,
    plan  : 'trial',
    status: 'trialing',
    limits: {
      maxFacilities  : PLAN_CONFIG.trial.maxFacilities,
      maxStaff       : PLAN_CONFIG.trial.maxStaff,
      analyticsAccess: PLAN_CONFIG.trial.analyticsAccess,
      customDomain   : PLAN_CONFIG.trial.customDomain,
    },
  })

  // Keep Center in sync from the start
  await Center.findByIdAndUpdate(centerId, {
    subscriptionPlan  : 'trial',
    subscriptionStatus: 'trialing',
  })

  return sub
}

// ─────────────────────────────────────────────────────────────
// Get subscription — enforces status transitions on read
// ─────────────────────────────────────────────────────────────
export async function getSubscription(centerId) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) return null
  return enforceSubscriptionStatus(sub)
}

// ─────────────────────────────────────────────────────────────
// SuperAdmin: list all
// ─────────────────────────────────────────────────────────────
export async function getAllSubscriptionsAdmin({ page = 1, limit = 20 } = {}) {
  const skip = (Number(page) - 1) * Number(limit)

  const [subs, total] = await Promise.all([
    Subscription.find()
      .populate('centerId', 'name slug email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Subscription.countDocuments(),
  ])

  return {
    subs,
    total,
    page      : Number(page),
    totalPages: Math.ceil(total / Number(limit)),
  }
}

// ─────────────────────────────────────────────────────────────
// Change plan — THE CORE FIX IS HERE
// ─────────────────────────────────────────────────────────────
export async function changePlan(centerId, newPlan, actorId, actorRole) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new ApiError(404, 'Subscription not found')

  const planConfig = PLAN_CONFIG[newPlan]
  if (!planConfig) throw new ApiError(400, 'Invalid plan')

  const previousPlan = sub.plan
  const now          = new Date()
  const periodEnd    = new Date(now)
  periodEnd.setMonth(periodEnd.getMonth() + 1)

  // ── Update Subscription document ──
  sub.plan               = newPlan
  sub.status             = 'active'
  sub.currentPeriodStart = now
  sub.currentPeriodEnd   = periodEnd
  sub.gracePeriodEndsAt  = undefined
  sub.trialEndsAt        = undefined   // clear trial date
  sub.limits = {
    maxFacilities  : planConfig.maxFacilities,
    maxStaff       : planConfig.maxStaff,
    analyticsAccess: planConfig.analyticsAccess,
    customDomain   : planConfig.customDomain,
  }
  sub.lastModifiedBy = actorId

  // ── Generate invoice ──
  const invoiceNumber = `RCO-${Date.now()}`
  let invoiceUrl      = null
  try {
    invoiceUrl = await generateSubscriptionInvoice({
      invoiceNumber,
      centerId,
      plan       : newPlan,
      amount     : planConfig.price,
      periodStart: now,
      periodEnd,
    })
  } catch (err) {
    console.error('[Invoice] Non-critical failure:', err.message)
  }

  sub.invoices.push({
    invoiceNumber,
    amount       : planConfig.price,
    status       : 'paid',
    paidAt       : now,
    billingPeriod: { start: now, end: periodEnd },
    downloadUrl  : invoiceUrl,
  })

  await sub.save()

  // ── CRITICAL FIX: Sync Center model ──
  // /users/me reads from Center → must be updated
  await Center.findByIdAndUpdate(
    centerId,
    {
      subscriptionPlan  : newPlan,
      subscriptionStatus: 'active',
    },
    { new: true }
  )

  // ── Audit log ──
  await AuditLog.create({
    centerId,
    actor   : { userId: actorId, role: actorRole },
    action  : 'SUBSCRIPTION_UPGRADED',
    target  : 'Subscription',
    targetId: sub._id,
    metadata: { newPlan, previousPlan },
  })

  console.log(
    `[Subscription] Plan changed: ${previousPlan} → ${newPlan} for center ${centerId}`
  )

  return sub
}

// ─────────────────────────────────────────────────────────────
// Suspend center
// ─────────────────────────────────────────────────────────────
export async function suspendCenter(centerId, actorId) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new ApiError(404, 'Subscription not found')

  sub.status         = 'suspended'
  sub.lastModifiedBy = actorId
  await sub.save()

  // Sync Center
  await Center.findByIdAndUpdate(centerId, {
    subscriptionStatus: 'suspended',
  })

  await AuditLog.create({
    centerId,
    actor   : { userId: actorId, role: 'superadmin' },
    action  : 'CENTER_SUSPENDED',
    target  : 'Center',
    targetId: centerId,
  })

  return sub
}

// ─────────────────────────────────────────────────────────────
// Reactivate center
// ─────────────────────────────────────────────────────────────
export async function reactivateCenter(centerId, actorId) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new ApiError(404, 'Subscription not found')

  const now       = new Date()
  const periodEnd = new Date(now)
  periodEnd.setMonth(periodEnd.getMonth() + 1)

  sub.status             = 'active'
  sub.gracePeriodEndsAt  = undefined
  sub.currentPeriodStart = now
  sub.currentPeriodEnd   = periodEnd
  sub.lastModifiedBy     = actorId
  await sub.save()

  // Sync Center
  await Center.findByIdAndUpdate(centerId, {
    subscriptionPlan  : sub.plan,
    subscriptionStatus: 'active',
  })

  await AuditLog.create({
    centerId,
    actor   : { userId: actorId, role: 'superadmin' },
    action  : 'CENTER_REACTIVATED',
    target  : 'Center',
    targetId: centerId,
  })

  return sub
}

// ─────────────────────────────────────────────────────────────
// Enforce status transitions (called on every read)
// ─────────────────────────────────────────────────────────────
export async function enforceSubscriptionStatus(sub) {
  const now   = new Date()
  let changed = false

  // Trial expired → overdue
  if (sub.status === 'trialing' && sub.trialEndsAt && sub.trialEndsAt < now) {
    sub.status            = 'overdue'
    sub.gracePeriodEndsAt = new Date(now.getTime() + 14 * 86400000)
    changed               = true
  }

  // Grace period ended → suspended
  if (
    sub.status === 'overdue' &&
    sub.gracePeriodEndsAt &&
    sub.gracePeriodEndsAt < now
  ) {
    sub.status = 'suspended'
    changed    = true
  }

  if (changed) {
    await sub.save()
    // Sync Center on status change
    await Center.findByIdAndUpdate(sub.centerId, {
      subscriptionStatus: sub.status,
    })
  }

  return sub
}