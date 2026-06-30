import cron     from 'node-cron'

import Booking  from '../modules/booking/booking.model.js'
import Center   from '../modules/center/center.model.js'
import { sendBookingAutoCancelledEmail } from '../shared/email/email.service.js'
import { sendPushToUser } from '../modules/push/push.service.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'

const STALE_HOURS    = 24
const CRON_SCHEDULE  = '0 * * * *'
const NEPAL_TZ       = 'Asia/Kathmandu'

const STATUSES_TO_CANCEL = [
  BOOKING_STATUS.PENDING_CASH,
  BOOKING_STATUS.PENDING_BANK_VERIFICATION,
]

const toDateTime = (dateStr, timeStr) =>
  new Date(`${dateStr}T${timeStr}:00`)

const centerCache = new Map()
const getTenant = async (centerId) => {
  const key = String(centerId)
  if (centerCache.has(key)) return centerCache.get(key)
  const c = await Center.findById(centerId).lean().catch(() => null)
  centerCache.set(key, c)
  return c
}

const runAutoCancelJob = async () => {
  centerCache.clear()
  const cutoffDate = new Date(Date.now() - STALE_HOURS * 60 * 60 * 1000)

  try {
    const candidates = await Booking.find({
      status   : { $in: STATUSES_TO_CANCEL },
      createdAt: { $lt: cutoffDate },
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email notificationPrefs')
    .lean()

    if (!candidates.length) return

    const now = new Date()
    const toCancel = candidates.filter((booking) => {
      const slotStart = toDateTime(booking.date, booking.startTime)
      return slotStart > now
    })

    if (!toCancel.length) return

    console.log(`[AutoCancel] Found ${toCancel.length} stale unpaid booking(s) to cancel`)

    const results = await Promise.allSettled(
      toCancel.map(async (booking) => {
        await Booking.findByIdAndUpdate(booking._id, {
          status            : BOOKING_STATUS.CANCELLED,
          cancelledAt       : new Date(),
          cancellationReason: `Auto-cancelled: payment not received within ${STALE_HOURS} hours of booking`,
        })

        const member = booking.memberId
        const tenant = await getTenant(booking.centerId)

        if (member?.email) {
          try {
            await sendBookingAutoCancelledEmail({
              to        : member.email,
              memberName: member.name ?? 'Member',
              booking,
              tenant,
            })
          } catch (emailErr) {
            console.warn(`[AutoCancel] Email failed for booking ${booking._id}:`, emailErr.message)
          }
        }

        if (member?._id && member?.notificationPrefs?.inApp !== false) {
          sendPushToUser(member._id, {
            title: 'Booking Cancelled',
            body : `Your ${booking.facilityId?.name ?? 'booking'} was auto-cancelled — payment not received`,
            url  : '/member/book',
            tag  : `autocancel-${booking._id}`,
          }).catch(() => {})
        }

        return booking._id
      })
    )

    const succeeded = results.filter((r) => r.status === 'fulfilled').length
    const failed    = results.filter((r) => r.status === 'rejected').length

    console.log(`[AutoCancel] Done — ${succeeded} cancelled${failed ? `, ${failed} failed` : ''}`)
  } catch (err) {
    console.error('[AutoCancel] Job error:', err.message)
  }
}

const start = () => {
  cron.schedule(CRON_SCHEDULE, runAutoCancelJob, { timezone: NEPAL_TZ })
  console.log('[AutoCancel] Cron job registered — runs hourly (NPT), cancels bookings unpaid for 24+ hours')
}

export default { start, runOnce: runAutoCancelJob }