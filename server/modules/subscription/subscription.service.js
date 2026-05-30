import Subscription from './subscription.model.js'
import Center       from '../center/center.model.js'
import ApiError     from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'

const PLAN_LIMITS = {
  basic: {
    maxMembers    : 100,
    maxFacilities : 3,
    smsQuota      : 500,
    analyticsDepth: 'basic',
    customDomain  : false,
  },
  pro: {
    maxMembers    : 1000,
    maxFacilities : 10,
    smsQuota      : 5000,
    analyticsDepth: 'advanced',
    customDomain  : true,
  },
  enterprise: {
    maxMembers    : 999999,
    maxFacilities : 999,
    smsQuota      : 50000,
    analyticsDepth: 'advanced',
    customDomain  : true,
  },
}

export const createSubscription = async (centerId, plan = 'basic') => {
  const existing = await Subscription.findOne({ centerId })
  if (existing) return existing

  const now = new Date()
  const end = new Date(now)
  end.setMonth(end.getMonth() + 1)

  const subscription = await Subscription.create({
    centerId,
    plan,
    status            : 'active',
    currentPeriodStart: now,
    currentPeriodEnd  : end,
    limits            : PLAN_LIMITS[plan],
  })

  return subscription
}

export const getSubscriptionByCenter = async (centerId) => {
  const subscription = await Subscription.findOne({ centerId })
    .populate('centerId', 'name slug email')
    .lean()

  if (!subscription) {
    // Auto-create basic subscription if missing
    return createSubscription(centerId)
  }

  return subscription
}

export const upgradePlan = async (centerId, newPlan) => {
  if (!PLAN_LIMITS[newPlan]) {
    throw new ApiError(400, 'Invalid plan: ' + newPlan)
  }

  let subscription = await Subscription.findOne({ centerId })

  if (!subscription) {
    subscription = await createSubscription(centerId, newPlan)
  } else {
    subscription.plan   = newPlan
    subscription.limits = PLAN_LIMITS[newPlan]
    await subscription.save()
  }

  await Center.findByIdAndUpdate(centerId, { subscriptionPlan: newPlan })

  return subscription
}

export const getAllSubscriptions = async (query) => {
  const filter = {}
  if (query.status) filter.status = query.status
  if (query.plan)   filter.plan   = query.plan

  const totalCount            = await Subscription.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const subscriptions = await Subscription.find(filter)
    .populate('centerId', 'name slug email')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { subscriptions, meta }
}

export const suspendSubscription = async (centerId) => {
  await Subscription.findOneAndUpdate({ centerId }, { status: 'suspended' })
  await Center.findByIdAndUpdate(centerId, { subscriptionStatus: 'suspended' })
}

export const activateSubscription = async (centerId) => {
  const now = new Date()
  const end = new Date(now)
  end.setMonth(end.getMonth() + 1)

  await Subscription.findOneAndUpdate(
    { centerId },
    {
      status            : 'active',
      currentPeriodStart: now,
      currentPeriodEnd  : end,
      gracePeriodEndDate: null,
    }
  )

  await Center.findByIdAndUpdate(centerId, { subscriptionStatus: 'active' })
}