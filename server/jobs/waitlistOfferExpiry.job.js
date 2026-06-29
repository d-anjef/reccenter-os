import cron from 'node-cron'
import Waitlist from '../modules/waitlist/waitlist.model.js'
import { offerSlotToNextInLine } from '../modules/waitlist/waitlist.service.js'

const NEPAL_TZ = 'Asia/Kathmandu'
const CRON_SCHEDULE = '*/2 * * * *'

const runOfferExpiry = async () => {
  try {
    const expired = await Waitlist.find({
      status        : 'offered',
      offerExpiresAt: { $lt: new Date() },
    }).lean()

    if (!expired.length) return

    await Waitlist.updateMany(
      { _id: { $in: expired.map((e) => e._id) } },
      { status: 'expired' }
    )

    console.log(`[WaitlistOfferExpiry] ${expired.length} offer(s) expired`)

    for (const entry of expired) {
      offerSlotToNextInLine({
        centerId  : entry.centerId,
        facilityId: entry.facilityId,
        date      : entry.date,
        startTime : entry.startTime,
        endTime   : entry.endTime,
      }).catch((err) => console.warn('[WaitlistOfferExpiry] Next offer failed:', err.message))
    }
  } catch (err) {
    console.error('[WaitlistOfferExpiry] Job error:', err.message)
  }
}

const start = () => {
  cron.schedule(CRON_SCHEDULE, runOfferExpiry, { timezone: NEPAL_TZ })
  console.log('[WaitlistOfferExpiry] Cron registered — every 2 minutes (NPT)')
}

export default { start, runOnce: runOfferExpiry }