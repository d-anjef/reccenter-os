import cron from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

const NEPAL_TZ = 'Asia/Kathmandu'

const expireTentatives = async () => {
  try {
    const expired = await Booking.find({
      status            : BOOKING_STATUS.TENTATIVE,
      tentativeExpiresAt: { $lt: new Date() },
    }).select('centerId facilityId date startTime endTime bookingType').lean()

    if (!expired.length) return

    await Booking.updateMany(
      { _id: { $in: expired.map((b) => b._id) } },
      {
        status            : BOOKING_STATUS.CANCELLED,
        cancelledAt       : new Date(),
        cancellationReason: 'Tentative hold expired — auto-released',
        tentativeExpiresAt: null,
      }
    )

    console.log(`[expireTentatives] Released ${expired.length} expired tentative bookings`)

    const { handleSlotFreed } = await import('../modules/waitlist/waitlist.service.js')
    for (const b of expired) {
      if (['futsal_slot', 'cardio_slot'].includes(b.bookingType)) {
        handleSlotFreed({
          centerId  : b.centerId,
          facilityId: b.facilityId,
          date      : b.date,
          startTime : b.startTime,
          endTime   : b.endTime,
        }).catch(() => {})
      }
    }
  } catch (err) {
    console.error('[expireTentatives] Failed:', err.message)
  }
}

const start = () => {
  cron.schedule('*/5 * * * *', expireTentatives, { timezone: NEPAL_TZ })
  console.log('[Cron] Tentative expiry job scheduled — every 5 minutes (NPT)')
}

export default { start }