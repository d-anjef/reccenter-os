import cron    from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

cron.schedule('0 * * * *', async () => {
  console.log('[CRON] sendReminders — running')

  try {
    const now          = new Date()
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000)

    const reminderDate = oneHourLater.toISOString().split('T')[0]
    const reminderHour = oneHourLater.getHours().toString().padStart(2, '0')
    const reminderMin  = oneHourLater.getMinutes().toString().padStart(2, '0')
    const reminderTime = reminderHour + ':' + reminderMin

    const upcomingBookings = await Booking.find({
      date     : reminderDate,
      startTime: reminderTime,
      status   : BOOKING_STATUS.CONFIRMED,
    })
      .populate('memberId',   'name email phone notificationPrefs')
      .populate('facilityId', 'name type')
      .lean()

    for (const booking of upcomingBookings) {
      if (!booking.memberId) continue

      try {
        const { dispatch } = await import('../modules/notification/notification.service.js')
        await dispatch({
          centerId   : booking.centerId,
          recipientId: booking.memberId._id,
          type       : 'booking_reminder',
          title      : 'Booking Reminder',
          message    : 'Your ' + (booking.facilityId?.name ?? 'facility') + ' booking starts at ' + booking.startTime + ' today.',
          actionUrl  : '/member/bookings/' + booking._id,
          smsText    : 'Reminder: Your booking at ' + (booking.facilityId?.name ?? 'the facility') + ' is at ' + booking.startTime + '. See you soon!',
        })
      } catch (err) {
        console.error('[CRON] Reminder failed for booking:', booking._id, err.message)
      }
    }

    console.log('[CRON] Booking reminders sent:', upcomingBookings.length)
  } catch (error) {
    console.error('[CRON] sendReminders error:', error.message)
  }
})