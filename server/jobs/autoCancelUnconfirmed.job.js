import cron    from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import { sendEmail } from '../shared/email/email.service.js'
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

const buildCancelEmail = (memberName, booking) => {
  const facilityName  = booking.facilityId?.name ?? 'your facility'
  const slotDateTime  = toDateTime(booking.date, booking.startTime)
  const formattedDate = slotDateTime.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr><td align="center">
            <table width="600" cellpadding="0" cellspacing="0"
              style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
              <tr><td style="background:#ef4444;padding:24px 32px;">
                <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">Booking Cancelled</h1>
              </td></tr>
              <tr><td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                <p>Hi <strong>${memberName}</strong>,</p>
                <p>Your booking for <strong>${facilityName}</strong> on
                   <strong>${formattedDate} at ${booking.startTime}</strong>
                   has been cancelled because it remained unpaid for over ${STALE_HOURS} hours.</p>
                <p>If you still want this slot, please book again and complete payment promptly.</p>
                <p style="margin-top:32px;color:#999;font-size:12px;border-top:1px solid #f0f0f0;padding-top:16px;">
                  — RecCenter Team
                </p>
              </td></tr>
            </table>
          </td></tr>
        </table>
      </body>
    </html>
  `
}

const runAutoCancelJob = async () => {
  const cutoffDate = new Date(Date.now() - STALE_HOURS * 60 * 60 * 1000)

  try {
    const candidates = await Booking.find({
      status   : { $in: STATUSES_TO_CANCEL },
      createdAt: { $lt: cutoffDate },
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email')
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
        if (member?.email) {
          try {
            await sendEmail({
              to     : member.email,
              subject: 'Your unpaid booking has been cancelled — RecCenter',
              html   : buildCancelEmail(member.name ?? 'Member', booking),
            })
          } catch (emailErr) {
            console.warn(`[AutoCancel] Email failed for booking ${booking._id}:`, emailErr.message)
          }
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

cron.schedule(CRON_SCHEDULE, runAutoCancelJob, { timezone: NEPAL_TZ })
console.log('[AutoCancel] Cron job registered — runs hourly (NPT), cancels bookings unpaid for 24+ hours')