import cron from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

const NEPAL_TZ = 'Asia/Kathmandu'

const expireTentatives = async () => {
  try {
    const result = await Booking.updateMany(
      {
        status            : BOOKING_STATUS.TENTATIVE,
        tentativeExpiresAt: { $lt: new Date() },
      },
      {
        status            : BOOKING_STATUS.CANCELLED,
        cancelledAt       : new Date(),
        cancellationReason: 'Tentative hold expired — auto-released',
        tentativeExpiresAt: null,
      }
    )

    if (result.modifiedCount > 0) {
      console.log(`[expireTentatives] Released ${result.modifiedCount} expired tentative bookings`)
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