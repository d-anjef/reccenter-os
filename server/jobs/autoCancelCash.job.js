import cron    from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import Payment from '../modules/payment/payment.model.js'
import { BOOKING_STATUS, PAYMENT_STATUS } from '../constants/paymentStatus.js'

const CANCEL_AFTER_MINUTES = 30

cron.schedule('*/15 * * * *', async () => {
  console.log('[CRON] autoCancelCash — running')

  try {
    const now       = new Date()
    const threshold = CANCEL_AFTER_MINUTES * 60 * 1000

    const pendingCash = await Booking.find({
      status: BOOKING_STATUS.PENDING_CASH,
    }).lean()

    const toCancel = pendingCash.filter((booking) => {
      const slotStart = new Date(booking.date + 'T' + booking.startTime + ':00')
      return now - slotStart > threshold
    })

    for (const booking of toCancel) {
      await Booking.findByIdAndUpdate(booking._id, {
        status            : BOOKING_STATUS.CANCELLED,
        cancelledAt       : now,
        cancellationReason: 'Auto-cancelled: cash not received within 30 minutes of slot start',
      })

      await Payment.findOneAndUpdate(
        { referenceId: booking._id, status: PAYMENT_STATUS.PENDING_CASH },
        { status: PAYMENT_STATUS.FAILED, failureReason: 'Auto-cancelled: no-show' }
      )
    }

    if (toCancel.length > 0) {
      console.log('[CRON] Auto-cancelled cash bookings:', toCancel.length)
    }
  } catch (error) {
    console.error('[CRON] autoCancelCash error:', error.message)
  }
})