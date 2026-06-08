// server/middleware/checkSubscription.js

import Subscription from '../modules/subscription/subscription.model.js'
import { enforceSubscriptionStatus } from '../modules/subscription/subscription.service.js'

export async function checkSubscription(req, res, next) {
  try {
    // SuperAdmin bypasses everything
    if (req.user?.role === 'superadmin') return next()

    // Only enforce if tenant is resolved
    const centerId = req.centerId
    if (!centerId) return next()

    let sub = await Subscription.findOne({ centerId })
    if (!sub) return next()

    // Auto-transition: trialing→overdue→suspended
    sub = await enforceSubscriptionStatus(sub)

    if (sub.status === 'suspended') {
      return res.status(402).json({
        success: false,
        code: 'CENTER_SUSPENDED',
        message: 'This center subscription has been suspended. Contact support@reccenter.app',
      })
    }

    if (sub.status === 'overdue') {
      res.set(
        'X-Subscription-Warning',
        `Payment overdue. Grace period ends in ${sub.graceDaysRemaining} days.`
      )
    }

    req.subscription = sub
    next()
  } catch (err) {
    next(err)
  }
}

export function requireFeature(feature) {
  return (req, res, next) => {
    const sub = req.subscription
    if (!sub) return next()
    if (!sub.limits?.[feature]) {
      return res.status(403).json({
        success: false,
        code: 'FEATURE_NOT_IN_PLAN',
        message: 'This feature requires a higher subscription plan.',
        feature,
        currentPlan: sub.plan,
      })
    }
    next()
  }
}