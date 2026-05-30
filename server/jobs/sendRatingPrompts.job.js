import cron    from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import Rating  from '../modules/rating/rating.model.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

cron.schedule('30 * * * *', async () => {
  console.log('[CRON] sendRatingPrompts — running')

  try {
    const now       = new Date()
    const twoHrsAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)

    const twoHrDate = twoHrsAgo.toISOString().split('T')[0]
    const twoHrHour = twoHrsAgo.getHours().toString().padStart(2, '0')
    const twoHrMin  = twoHrsAgo.getMinutes().toString().padStart(2, '0')
    const twoHrTime = twoHrHour + ':' + twoHrMin

    const completedBookings = await Booking.find({
      date    : twoHrDate,
      endTime : twoHrTime,
      status  : BOOKING_STATUS.COMPLETED,
    })
      .populate('memberId',   '_id name notificationPrefs')
      .populate('facilityId', 'name')
      .lean()

    for (const booking of completedBookings) {
      if (!booking.memberId) continue

      const hasRating = await Rating.findOne({ bookingId: booking._id })
      if (hasRating) continue

      try {
        const { dispatch } = await import('../modules/notification/notification.service.js')
        await dispatch({
          centerId   : booking.centerId,
          recipientId: booking.memberId._id,
          type       : 'general',
          title      : 'How was your session?',
          message    : 'We would love your feedback on your ' + (booking.facilityId?.name ?? 'session') + ' today.',
          actionUrl  : '/member/bookings/' + booking._id + '/rate',
        })
      } catch (err) {
        console.error('[CRON] Rating prompt failed:', booking._id, err.message)
      }
    }

    console.log('[CRON] Rating prompts sent:', completedBookings.length)
  } catch (error) {
    console.error('[CRON] sendRatingPrompts error:', error.message)
  }
})