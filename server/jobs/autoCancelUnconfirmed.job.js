/**
 * Auto-Cancel Unconfirmed Bookings
 *
 * Runs every 15 minutes.
 * Cancels any booking that is still pending_cash or pending_bank_verification
 * when the slot start time is less than 2 hours away.
 *
 * Email sent to member on cancellation.
 */

import cron    from 'node-cron'
import Booking from '../modules/booking/booking.model.js'
import User    from '../modules/user/user.model.js'
import { sendEmail } from '../shared/email/email.service.js'

// ─── Config ───────────────────────────────────────────────────────────────────

const CANCEL_WINDOW_HOURS = 2      // cancel if slot is within this many hours
const CRON_SCHEDULE       = '*/15 * * * *'  // every 15 minutes

const STATUSES_TO_CANCEL = [
  'pending_cash',
  'pending_bank_verification',
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Combine a date string "2025-07-14" and time string "14:30"
 * into a real JS Date object in local time.
 */
const toDateTime = (dateStr, timeStr) => {
  // dateStr: "2025-07-14"  timeStr: "14:30"
  return new Date(`${dateStr}T${timeStr}:00`)
}

/**
 * Build the cancellation email HTML inline
 * (no template file needed — keeps the job self-contained).
 */
const buildCancelEmail = (memberName, booking) => {
  const facilityName = booking.facilityId?.name ?? 'your facility'
  const slotDateTime = toDateTime(booking.date, booking.startTime)
  const formattedDate = slotDateTime.toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const formattedTime = booking.startTime

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:0;background:#f5f5fa;font-family:-apple-system,Segoe UI,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0"
                style="background:#fff;border-radius:16px;overflow:hidden;
                       box-shadow:0 4px 16px rgba(0,0,0,0.06);">

                <!-- Header -->
                <tr>
                  <td style="background:#ef4444;padding:24px 32px;">
                    <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">
                      Booking Auto-Cancelled
                    </h1>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:32px;color:#1a1a2e;line-height:1.6;font-size:14px;">
                    <p>Hi <strong>${memberName}</strong>,</p>

                    <p>
                      Your booking for <strong>${facilityName}</strong> has been
                      <strong style="color:#ef4444;">automatically cancelled</strong>
                      because payment was not confirmed before the 2-hour deadline.
                    </p>

                    <!-- Booking details box -->
                    <div style="background:#fef2f2;border-left:4px solid #ef4444;
                                padding:16px;margin:20px 0;border-radius:6px;">
                      <table style="width:100%;border-collapse:collapse;">
                        <tr>
                          <td style="padding:6px 0;color:#666;width:120px;">Facility</td>
                          <td style="padding:6px 0;font-weight:600;">${facilityName}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666;">Date</td>
                          <td style="padding:6px 0;font-weight:600;">${formattedDate}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666;">Time</td>
                          <td style="padding:6px 0;font-weight:600;">${formattedTime}</td>
                        </tr>
                        <tr>
                          <td style="padding:6px 0;color:#666;">Reason</td>
                          <td style="padding:6px 0;color:#991b1b;">
                            Payment not confirmed within 2 hours of slot time
                          </td>
                        </tr>
                      </table>
                    </div>

                    <p>
                      If you still want to book, please make a new booking and complete
                      your payment promptly.
                    </p>

                    <p style="margin-top:32px;color:#999;font-size:12px;
                               border-top:1px solid #f0f0f0;padding-top:16px;">
                      — RecCenter Team
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `
}

// ─── Core Job Function ────────────────────────────────────────────────────────

const runAutoCancelJob = async () => {
  const now         = new Date()
  const cutoff      = new Date(now.getTime() + CANCEL_WINDOW_HOURS * 60 * 60 * 1000)

  // Format cutoff as "YYYY-MM-DD" and "HH:MM" for string comparison
  // We need to find bookings where date+startTime < cutoff
  // Strategy: pull candidates from DB (today + tomorrow), filter in JS
  // This is safe because the window is only 2 hours — never more than 2 days of data

  const todayStr    = now.toISOString().split('T')[0]
  const tomorrowStr = new Date(now.getTime() + 86400000).toISOString().split('T')[0]

  try {
    // Step 1: Fetch candidates — bookings in target statuses for today/tomorrow
    const candidates = await Booking.find({
      status: { $in: STATUSES_TO_CANCEL },
      date  : { $in: [todayStr, tomorrowStr] },
    })
    .populate('facilityId', 'name')   // for email
    .populate('memberId',   'name email') // for email
    .lean()

    if (!candidates.length) return  // nothing to process — exit silently

    // Step 2: Filter to bookings whose slot starts within the cancel window
    const toCancel = candidates.filter((booking) => {
      const slotStart = toDateTime(booking.date, booking.startTime)
      return slotStart <= cutoff && slotStart > now  // slot is in the past-ish window
    })

    if (!toCancel.length) return  // nothing qualifies — exit silently

    console.log(`[AutoCancel] Found ${toCancel.length} booking(s) to cancel`)

    // Step 3: Cancel each one and send email
    const results = await Promise.allSettled(
      toCancel.map(async (booking) => {
        // Cancel in DB
        await Booking.findByIdAndUpdate(booking._id, {
          status            : 'cancelled',
          cancelledAt       : new Date(),
          cancellationReason: 'Auto-cancelled: payment not confirmed within 2 hours of slot time',
        })

        // Send email to member (non-blocking — don't let email failure stop cancellation)
        const member = booking.memberId
        if (member?.email) {
          try {
            await sendEmail({
              to     : member.email,
              subject: 'Your booking has been auto-cancelled — RecCenter',
              html   : buildCancelEmail(member.name ?? 'Member', booking),
            })
          } catch (emailErr) {
            // Log but don't rethrow — cancellation already happened
            console.warn(
              `[AutoCancel] Email failed for booking ${booking._id}:`,
              emailErr.message
            )
          }
        }

        return booking._id
      })
    )

    // Step 4: Log summary
    const succeeded = results.filter((r) => r.status === 'fulfilled').length
    const failed    = results.filter((r) => r.status === 'rejected').length

    console.log(
      `[AutoCancel] Done — ${succeeded} cancelled` +
      (failed ? `, ${failed} failed` : '')
    )

  } catch (err) {
    // Top-level catch — never crash the server
    console.error('[AutoCancel] Job error:', err.message)
  }
}

// ─── Register Cron ────────────────────────────────────────────────────────────

cron.schedule(CRON_SCHEDULE, runAutoCancelJob, {
  timezone: 'Asia/Kathmandu',   // NPT — bookings are in Nepal time
})

console.log('[AutoCancel] Cron job registered — runs every 15 minutes (NPT)')

// Run once immediately on startup so we don't wait 15 minutes on first deploy
runAutoCancelJob()