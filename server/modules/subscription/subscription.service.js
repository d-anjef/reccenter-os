// server/modules/subscription/subscription.service.js

import Subscription, { PLAN_CONFIG } from './subscription.model.js'
import AuditLog from '../audit/audit.model.js'
import { generateSubscriptionInvoice } from '../../shared/pdf/subscriptionInvoice.service.js'

export async function createTrialSubscription(centerId) {
  const existing = await Subscription.findOne({ centerId })
  if (existing) return existing

  return Subscription.create({
    centerId,
    plan:   'trial',
    status: 'trialing',
    limits: {
      maxFacilities:   PLAN_CONFIG.trial.maxFacilities,
      maxStaff:        PLAN_CONFIG.trial.maxStaff,
      analyticsAccess: PLAN_CONFIG.trial.analyticsAccess,
      customDomain:    PLAN_CONFIG.trial.customDomain,
    },
  })
}

export async function getSubscription(centerId) {
  return Subscription.findOne({ centerId })
}

export async function getAllSubscriptionsAdmin({ page = 1, limit = 20 } = {}) {
  const skip = (Number(page) - 1) * Number(limit)
  const [subs, total] = await Promise.all([
    Subscription.find()
      .populate('centerId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Subscription.countDocuments(),
  ])
  return { subs, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) }
}

export async function changePlan(centerId, newPlan, actorId, actorRole) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new Error('Subscription not found')

  const planConfig = PLAN_CONFIG[newPlan]
  if (!planConfig) throw new Error('Invalid plan')

  const previousPlan = sub.plan
  const now          = new Date()
  const periodEnd    = new Date(now)
  periodEnd.setMonth(periodEnd.getMonth() + 1)

  sub.plan               = newPlan
  sub.status             = 'active'
  sub.currentPeriodStart = now
  sub.currentPeriodEnd   = periodEnd
  sub.gracePeriodEndsAt  = undefined
  sub.limits = {
    maxFacilities:   planConfig.maxFacilities,
    maxStaff:        planConfig.maxStaff,
    analyticsAccess: planConfig.analyticsAccess,
    customDomain:    planConfig.customDomain,
  }
  sub.lastModifiedBy = actorId

  // Generate PDF invoice
  const invoiceNumber = `RCO-${Date.now()}`
  let invoiceUrl = null
  try {
    invoiceUrl = await generateSubscriptionInvoice({
      invoiceNumber,
      centerId,
      plan:        newPlan,
      amount:      planConfig.price,
      periodStart: now,
      periodEnd,
    })
  } catch {
    // Non-critical — invoice generation failure shouldn't block plan change
  }

  sub.invoices.push({
    invoiceNumber,
    amount:  planConfig.price,
    status:  'paid',
    paidAt:  now,
    billingPeriod: { start: now, end: periodEnd },
    downloadUrl:   invoiceUrl,
  })

  await sub.save()

  await AuditLog.create({
    centerId,
    actor:    { userId: actorId, role: actorRole },
    action:   'SUBSCRIPTION_UPGRADED',
    target:   'Subscription',
    targetId: sub._id,
    metadata: { newPlan, previousPlan },
  })

  return sub
}

export async function suspendCenter(centerId, actorId) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new Error('Subscription not found')

  sub.status         = 'suspended'
  sub.lastModifiedBy = actorId
  await sub.save()

  await AuditLog.create({
    centerId,
    actor:    { userId: actorId, role: 'superadmin' },
    action:   'CENTER_SUSPENDED',
    target:   'Center',
    targetId: centerId,
  })

  return sub
}

export async function reactivateCenter(centerId, actorId) {
  const sub = await Subscription.findOne({ centerId })
  if (!sub) throw new Error('Subscription not found')

  const now       = new Date()
  const periodEnd = new Date(now)
  periodEnd.setMonth(periodEnd.getMonth() + 1)

  sub.status             = 'active'
  sub.gracePeriodEndsAt  = undefined
  sub.currentPeriodStart = now
  sub.currentPeriodEnd   = periodEnd
  sub.lastModifiedBy     = actorId
  await sub.save()

  await AuditLog.create({
    centerId,
    actor:    { userId: actorId, role: 'superadmin' },
    action:   'CENTER_REACTIVATED',
    target:   'Center',
    targetId: centerId,
  })

  return sub
}

export async function enforceSubscriptionStatus(sub) {
  const now     = new Date()
  let changed   = false

  if (sub.status === 'trialing' && sub.trialEndsAt < now) {
    sub.status            = 'overdue'
    sub.gracePeriodEndsAt = new Date(now.getTime() + 14 * 86400000)
    changed               = true
  }

  if (sub.status === 'overdue' && sub.gracePeriodEndsAt < now) {
    sub.status = 'suspended'
    changed    = true
  }

  if (changed) await sub.save()
  return sub
}