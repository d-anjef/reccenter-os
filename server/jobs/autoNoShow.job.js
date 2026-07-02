import cron     from 'node-cron'
import Booking  from '../modules/booking/booking.model.js'
import Center   from '../modules/center/center.model.js'
import { adjustScore }     from '../modules/reliability/reliability.service.js'
import { sendNoShowEmail } from '../shared/email/email.service.js'
import { sendPushToUser }  from '../modules/push/push.service.js'
import { BOOKING_STATUS }  from '../constants/paymentStatus.js'



const NEPAL_OFFSET_MINUTES = 5 * 60 + 45
const nepalNow = () => new Date(new Date().getTime() + NEPAL_OFFSET_MINUTES * 60 * 1000)
const nepalDateStr = (date) => date.toISOString().split('T')[0]
const CRON_SCHEDULE = '*/5 * * * *'
const NEPAL_TZ      = 'Asia/Kathmandu'

const DEFAULT_GRACE_MINUTES = 15
const LOOKBACK_HOURS        = 12

const SLOT_TYPES_REQUIRING_CHECKIN = [
  'futsal_slot',
  'cardio_slot',
  'swimming_ticket',
  'gym_daypass',
  'cardio_daypass',
]

const NO_SHOW_ELIGIBLE_STATUSES = [
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.PENDING_CASH,
]

const toDateTime = (dateStr, timeStr) =>
  new Date(`${dateStr}T${timeStr}:00`)

const hasCheckIn = async (bookingId) => {
  try {
    const { default: Attendance } = await import('../modules/attendance/attendance.model.js')
    const record = await Attendance.findOne({ bookingId }).lean()
    return !!record
  } catch {
    return false
  }
}

// ─── Tenant + grace-minutes cache (keyed by centerId) ─────────
const centerCache = new Map()
const getTenant = async (centerId) => {
  const key = String(centerId)
  if (centerCache.has(key)) return centerCache.get(key)
  const c = await Center.findById(centerId).lean().catch(() => null)
  centerCache.set(key, c)
  return c
}
const getGraceMinutes = (tenant) =>
  tenant?.bookingPolicy?.gracePeriodMinutes ?? DEFAULT_GRACE_MINUTES

const runAutoNoShowJob = async () => {
  centerCache.clear()
  const now           = new Date()
  const lookbackStart = new Date(now.getTime() - LOOKBACK_HOURS * 60 * 60 * 1000)

  try {
    const nowNepal     = nepalNow()
const todayStr     = nepalDateStr(nowNepal)
const yesterdayStr = nepalDateStr(new Date(nowNepal.getTime() - 86400000))

    const candidates = await Booking.find({
      status        : { $in: NO_SHOW_ELIGIBLE_STATUSES },
      bookingType   : { $in: SLOT_TYPES_REQUIRING_CHECKIN },
      date          : { $in: [todayStr, yesterdayStr] },
      noShowMarkedAt: null,
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email notificationPrefs')
    .lean()

    if (!candidates.length) return

    const toMark = []
    for (const candidate of candidates) {
      const slotStart = toDateTime(candidate.date, candidate.startTime)
      if (slotStart < lookbackStart) continue
      if (slotStart > now)           continue

      const tenant     = await getTenant(candidate.centerId)
      const graceMins  = getGraceMinutes(tenant)
      const cutoffTime = new Date(slotStart.getTime() + graceMins * 60 * 1000)

      if (now < cutoffTime) continue

      const checkedIn = await hasCheckIn(candidate._id)
      if (checkedIn) continue

      toMark.push({ candidate, tenant })
    }

    if (!toMark.length) return

    console.log(`[AutoNoShow] Marking ${toMark.length} booking(s) as no-show`)

    const results = await Promise.allSettled(
      toMark.map(async ({ candidate: item, tenant }) => {
        await Booking.findByIdAndUpdate(item._id, {
          status            : BOOKING_STATUS.NO_SHOW,
          noShowMarkedAt    : new Date(),
          cancelledAt       : new Date(),
          cancellationReason: 'Auto-marked as no-show (grace period expired)',
        })

        if (item.memberId?._id) {
          adjustScore(item.memberId._id, 'NO_SHOW').catch((err) =>
            console.warn(`[AutoNoShow] Score update failed for ${item._id}:`, err.message)
          )
        }

        if (item.memberId?.email) {
          try {
            await sendNoShowEmail({
              to        : item.memberId.email,
              memberName: item.memberId.name ?? 'Member',
              booking   : item,
              tenant,
            })
          } catch (emailErr) {
            console.warn(`[AutoNoShow] Email failed for ${item._id}:`, emailErr.message)
          }
        }

        if (item.memberId?._id && item.memberId?.notificationPrefs?.inApp !== false) {
          sendPushToUser(item.memberId._id, {
            title: 'You missed your booking',
            body : `Your ${item.facilityId?.name ?? 'booking'} was marked as no-show`,
            url  : '/member/bookings',
            tag  : `noshow-${item._id}`,
          }).catch(() => {})
        }

        return item._id
      })
    )

    const succeeded = results.filter((r) => r.status === 'fulfilled').length
    const failed    = results.filter((r) => r.status === 'rejected').length

    console.log(`[AutoNoShow] Done — ${succeeded} marked${failed ? `, ${failed} failed` : ''}`)
  } catch (err) {
    console.error('[AutoNoShow] Job error:', err.message)
  }
}

const start = () => {
  cron.schedule(CRON_SCHEDULE, runAutoNoShowJob, { timezone: NEPAL_TZ })
  console.log('[AutoNoShow] Cron registered — every 5 minutes (NPT)')
}

export default { start, runOnce: runAutoNoShowJob }