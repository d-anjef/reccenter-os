import webpush from 'web-push'
import PushSubscription from './pushSubscription.model.js'

const VAPID_CONFIGURED = !!(
  process.env.VAPID_PUBLIC_KEY &&
  process.env.VAPID_PRIVATE_KEY &&
  process.env.VAPID_SUBJECT
)

if (VAPID_CONFIGURED) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  )
  console.log('[Push] VAPID configured')
} else {
  console.warn('[Push] VAPID keys missing — push notifications disabled')
}

export const subscribeToPush = async ({ userId, centerId, subscription, userAgent }) => {
  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    throw new Error('Invalid push subscription')
  }

  const existing = await PushSubscription.findOne({ endpoint: subscription.endpoint })

  if (existing) {
    existing.userId     = userId
    existing.centerId   = centerId
    existing.userAgent  = userAgent
    existing.lastUsedAt = new Date()
    await existing.save()
    return existing
  }

  return PushSubscription.create({
    userId,
    centerId,
    endpoint  : subscription.endpoint,
    keys      : subscription.keys,
    userAgent,
  })
}

export const unsubscribeFromPush = async ({ endpoint, userId }) => {
  const filter = { userId }
  if (endpoint) filter.endpoint = endpoint
  await PushSubscription.deleteMany(filter)
}

export const sendPushToUser = async (userId, payload) => {
  if (!VAPID_CONFIGURED) return { sent: 0, failed: 0 }

  const subs = await PushSubscription.find({ userId }).lean()
  if (!subs.length) return { sent: 0, failed: 0 }

  let sent = 0
  let failed = 0
  const expiredIds = []

  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          JSON.stringify(payload)
        )
        sent++
      } catch (err) {
        failed++
        if (err.statusCode === 404 || err.statusCode === 410) {
          expiredIds.push(sub._id)
        } else {
          console.warn(`[Push] Send failed for ${sub.endpoint.slice(-20)}:`, err.message)
        }
      }
    })
  )

  if (expiredIds.length) {
    await PushSubscription.deleteMany({ _id: { $in: expiredIds } })
  }

  return { sent, failed }
}

export const sendPushToCenter = async (centerId, payload) => {
  if (!VAPID_CONFIGURED) return { sent: 0, failed: 0 }

  const subs = await PushSubscription.find({ centerId }).lean()
  if (!subs.length) return { sent: 0, failed: 0 }

  let sent = 0
  let failed = 0

  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          JSON.stringify(payload)
        )
        sent++
      } catch {
        failed++
      }
    })
  )

  return { sent, failed }
}