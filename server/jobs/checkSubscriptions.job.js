import cron         from 'node-cron'
import Subscription from '../modules/subscription/subscription.model.js'
import Center       from '../modules/center/center.model.js'

const GRACE_PERIOD_DAYS = 7

cron.schedule('0 1 * * *', async () => {
  console.log('[CRON] checkSubscriptions — running')

  try {
    const today = new Date()

    // Move expired active subscriptions to grace period
    const expiredActive = await Subscription.find({
      status          : 'active',
      currentPeriodEnd: { $lt: today },
    })

    for (const sub of expiredActive) {
      const graceEnd = new Date(sub.currentPeriodEnd)
      graceEnd.setDate(graceEnd.getDate() + GRACE_PERIOD_DAYS)

      sub.status             = 'grace'
      sub.gracePeriodEndDate = graceEnd
      await sub.save()

      await Center.findByIdAndUpdate(sub.centerId, { subscriptionStatus: 'grace' })
      console.log('[CRON] Center moved to grace:', sub.centerId)
    }

    // Suspend centers whose grace period has ended
    const expiredGrace = await Subscription.find({
      status            : 'grace',
      gracePeriodEndDate: { $lt: today },
    })

    for (const sub of expiredGrace) {
      sub.status = 'suspended'
      await sub.save()

      await Center.findByIdAndUpdate(sub.centerId, { subscriptionStatus: 'suspended' })
      console.log('[CRON] Center suspended:', sub.centerId)
    }

    console.log('[CRON] Processed:', expiredActive.length, 'expirations,', expiredGrace.length, 'suspensions')
  } catch (error) {
    console.error('[CRON] checkSubscriptions error:', error.message)
  }
})