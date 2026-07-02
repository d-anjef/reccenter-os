import cron     from 'node-cron'

import Booking  from '../modules/booking/booking.model.js'
import Center   from '../modules/center/center.model.js'
import {
  sendDayBeforeReminderEmail,
  sendFourHourReminderEmail,
  sendThirtyMinReminderEmail,
} from '../shared/email/email.service.js'
import { BOOKING_STATUS } from '../constants/paymentStatus.js'
import { sendPushToUser } from '../modules/push/push.service.js'


const NEPAL_OFFSET_MINUTES = 5 * 60 + 45
const nepalNow = () => new Date(new Date().getTime() + NEPAL_OFFSET_MINUTES * 60 * 1000)
const nepalDateStr = (date) => date.toISOString().split('T')[0]
const NEPAL_TZ = 'Asia/Kathmandu'

const REMINDER_ELIGIBLE_STATUSES = [
  BOOKING_STATUS.CONFIRMED,
  BOOKING_STATUS.PENDING_CASH,
  BOOKING_STATUS.PENDING_BANK_VERIFICATION,
]

const REMINDER_ELIGIBLE_TYPES = [
  'futsal_slot',
  'cardio_slot',
  'swimming_ticket',
  'gym_daypass',
  'cardio_daypass',
]

const toDateTime = (dateStr, timeStr) => {
  // Slot time is Nepal local. Convert to actual UTC instant.
  const naive = new Date(`${dateStr}T${timeStr}:00Z`)  // parse as UTC
  return new Date(naive.getTime() - NEPAL_OFFSET_MINUTES * 60 * 1000)
}

const memberWantsEmail = (user) => user?.notificationPrefs?.email !== false

// ─── Tenant cache ──────────────────────────────────────────────
const centerCache = new Map()
const getTenant = async (centerId) => {
  const key = String(centerId)
  if (centerCache.has(key)) return centerCache.get(key)
  const c = await Center.findById(centerId).lean().catch(() => null)
  centerCache.set(key, c)
  return c
}

// ─── Day-Before Reminder ───────────────────────────────────────
const runDayBeforeReminder = async () => {
  centerCache.clear()
  const tomorrow = nepalDateStr(new Date(nepalNow().getTime() + 86400000))

  try {
    const bookings = await Booking.find({
      date                     : tomorrow,
      status                   : { $in: REMINDER_ELIGIBLE_STATUSES },
      bookingType              : { $in: REMINDER_ELIGIBLE_TYPES },
      'reminders.dayBeforeSent': { $ne: true },
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email notificationPrefs')
    .lean()

    if (!bookings.length) return

    console.log(`[Reminders/24h] Found ${bookings.length} booking(s)`)

    await Promise.allSettled(
      bookings.map(async (booking) => {
        const member = booking.memberId
        if (!member?.email || !memberWantsEmail(member)) {
          await Booking.findByIdAndUpdate(booking._id, { 'reminders.dayBeforeSent': true })
          return
        }

        const facilityName = booking.facilityId?.name ?? 'the center'
        const tenant       = await getTenant(booking.centerId)

        try {
          await sendDayBeforeReminderEmail({
            to        : member.email,
            memberName: member.name ?? 'Member',
            booking,
            tenant,
          })
        } catch (err) {
          console.warn(`[Reminders/24h] Email failed for ${booking._id}:`, err.message)
        }

        if (member.notificationPrefs?.inApp !== false) {
          sendPushToUser(member._id, {
            title: 'Booking Tomorrow',
            body : `Your ${facilityName} booking at ${booking.startTime} tomorrow`,
            url  : '/member/bookings',
            tag  : `booking-${booking._id}-24h`,
          }).catch(() => {})
        }

        await Booking.findByIdAndUpdate(booking._id, { 'reminders.dayBeforeSent': true })
      })
    )
  } catch (err) {
    console.error('[Reminders/24h] Job error:', err.message)
  }
}

// ─── 4-Hour Reminder ───────────────────────────────────────────
const runFourHourReminder = async () => {
  centerCache.clear()
  const now         = new Date()
  const windowStart = new Date(now.getTime() + 3.5 * 60 * 60 * 1000)
  const windowEnd   = new Date(now.getTime() + 4.5 * 60 * 60 * 1000)

  const nowNepal    = nepalNow()
const todayStr    = nepalDateStr(nowNepal)
const tomorrowStr = nepalDateStr(new Date(nowNepal.getTime() + 86400000))

  try {
    const candidates = await Booking.find({
      date                    : { $in: [todayStr, tomorrowStr] },
      status                  : { $in: REMINDER_ELIGIBLE_STATUSES },
      bookingType             : { $in: REMINDER_ELIGIBLE_TYPES },
      'reminders.fourHourSent': { $ne: true },
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email notificationPrefs')
    .lean()

    if (!candidates.length) return

    const inWindow = candidates.filter((b) => {
      const slotStart = toDateTime(b.date, b.startTime)
      return slotStart >= windowStart && slotStart <= windowEnd
    })

    if (!inWindow.length) return

    console.log(`[Reminders/4h] Found ${inWindow.length} booking(s)`)

    await Promise.allSettled(
      inWindow.map(async (booking) => {
        const member = booking.memberId
        if (!member?.email || !memberWantsEmail(member)) {
          await Booking.findByIdAndUpdate(booking._id, { 'reminders.fourHourSent': true })
          return
        }

        const tenant = await getTenant(booking.centerId)

        try {
          await sendFourHourReminderEmail({
            to        : member.email,
            memberName: member.name ?? 'Member',
            booking,
            tenant,
          })
          await Booking.findByIdAndUpdate(booking._id, { 'reminders.fourHourSent': true })
        } catch (err) {
          console.warn(`[Reminders/4h] Failed for ${booking._id}:`, err.message)
        }
      })
    )
  } catch (err) {
    console.error('[Reminders/4h] Job error:', err.message)
  }
}

// ─── 30-Minute Reminder ────────────────────────────────────────
const runThirtyMinReminder = async () => {
  centerCache.clear()
  const now         = new Date()
  const windowStart = new Date(now.getTime() + 25 * 60 * 1000)
  const windowEnd   = new Date(now.getTime() + 35 * 60 * 1000)

  const todayStr = nepalDateStr(nepalNow())

  try {
    const candidates = await Booking.find({
      date                     : todayStr,
      status                   : { $in: REMINDER_ELIGIBLE_STATUSES },
      bookingType              : { $in: REMINDER_ELIGIBLE_TYPES },
      'reminders.thirtyMinSent': { $ne: true },
    })
    .populate('facilityId', 'name')
    .populate('memberId',   'name email notificationPrefs')
    .lean()

    if (!candidates.length) return

    const inWindow = candidates.filter((b) => {
      const slotStart = toDateTime(b.date, b.startTime)
      return slotStart >= windowStart && slotStart <= windowEnd
    })

    if (!inWindow.length) return

    console.log(`[Reminders/30m] Found ${inWindow.length} booking(s)`)

    await Promise.allSettled(
      inWindow.map(async (booking) => {
        const member = booking.memberId
        if (!member?.email || !memberWantsEmail(member)) {
          await Booking.findByIdAndUpdate(booking._id, { 'reminders.thirtyMinSent': true })
          return
        }

        const tenant = await getTenant(booking.centerId)

        try {
          await sendThirtyMinReminderEmail({
            to        : member.email,
            memberName: member.name ?? 'Member',
            booking,
            tenant,
          })
          await Booking.findByIdAndUpdate(booking._id, { 'reminders.thirtyMinSent': true })
        } catch (err) {
          console.warn(`[Reminders/30m] Failed for ${booking._id}:`, err.message)
        }
      })
    )
  } catch (err) {
    console.error('[Reminders/30m] Job error:', err.message)
  }
}

const start = () => {
  cron.schedule('0 10 * * *',   runDayBeforeReminder, { timezone: NEPAL_TZ })
  cron.schedule('*/30 * * * *', runFourHourReminder,  { timezone: NEPAL_TZ })
  cron.schedule('*/5 * * * *',  runThirtyMinReminder, { timezone: NEPAL_TZ })
  console.log('[Reminders] Crons registered — day-before (10 AM), 4h (30 min), 30m (5 min) NPT')
}

export default {
  start,
  runDayBefore : runDayBeforeReminder,
  runFourHour  : runFourHourReminder,
  runThirtyMin : runThirtyMinReminder,
}