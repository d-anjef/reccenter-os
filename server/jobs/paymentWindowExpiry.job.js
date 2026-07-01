import cron from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

const paymentWindowExpiryJob = cron.schedule('*/2 * * * *', async () => {
  try {
    const now = new Date()

    const expired = await Booking.find({
      status                : BOOKING_STATUS.PENDING_BANK_VERIFICATION,
      paymentWindowExpiresAt: { $ne: null, $lte: now },
    }).lean()

    if (expired.length === 0) return

    for (const b of expired) {
      await Booking.findByIdAndUpdate(b._id, {
        status                : BOOKING_STATUS.CANCELLED,
        cancelledAt           : now,
        cancellationReason    : 'Payment window expired — no proof submitted',
        paymentWindowExpiresAt: null,
      })

      try {
        const { handleSlotFreed } = await import('../modules/waitlist/waitlist.service.js')
        await handleSlotFreed({
          centerId  : b.centerId,
          facilityId: b.facilityId,
          date      : b.date,
          startTime : b.startTime,
          endTime   : b.endTime,
        })
      } catch { }
    }

    console.log(`[PaymentWindow] Cancelled ${expired.length} bookings with expired payment window`)
  } catch (err) {
    console.error('[PaymentWindow] Job failed:', err.message)
  }
}, { timezone: 'Asia/Kathmandu' })

console.log('[PaymentWindow] Cron registered — every 2 minutes (NPT)')

export default paymentWindowExpiryJob