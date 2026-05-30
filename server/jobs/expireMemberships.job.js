import cron       from 'node-cron'
import Membership from '../modules/membership/membership.model.js'

cron.schedule('5 0 * * *', async () => {
  console.log('[CRON] expireMemberships — running')

  try {
    const today     = new Date().toISOString().split('T')[0]
    const threeDays = new Date()
    threeDays.setDate(threeDays.getDate() + 3)
    const threeDaysStr = threeDays.toISOString().split('T')[0]

    // Expire overdue active memberships
    const expired = await Membership.updateMany(
      { status: 'active', expiryDate: { $lt: today } },
      { status: 'expired' }
    )
    console.log('[CRON] Expired memberships:', expired.modifiedCount)

    // Send 3-day expiry reminders
    const expiringSoon = await Membership.find({
      status            : 'active',
      expiryDate        : threeDaysStr,
      expiryReminderSent: false,
    })
      .populate('memberId', 'name email phone notificationPrefs')
      .lean()

    for (const membership of expiringSoon) {
      if (!membership.memberId) continue

      try {
        const { dispatch } = await import('../modules/notification/notification.service.js')
        await dispatch({
          centerId   : membership.centerId,
          recipientId: membership.memberId._id,
          type       : 'membership_expiry',
          title      : 'Membership Expiring Soon',
          message    : 'Your ' + membership.planName + ' membership expires on ' + membership.expiryDate + '. Renew now.',
          actionUrl  : '/member/membership',
          smsText    : 'Hi ' + membership.memberId.name + ', your membership expires on ' + membership.expiryDate + '. Renew now!',
        })
      } catch (err) {
        console.error('[CRON] Notification failed for membership:', membership._id, err.message)
      }

      await Membership.findByIdAndUpdate(membership._id, { expiryReminderSent: true })
    }

    console.log('[CRON] Expiry reminders sent:', expiringSoon.length)
  } catch (error) {
    console.error('[CRON] expireMemberships error:', error.message)
  }
})