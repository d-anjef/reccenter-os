import Waitlist from './waitlist.model.js'
import Booking  from '../booking/booking.model.js'
import User     from '../user/user.model.js'
import Facility from '../facility/facility.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { ACTIVE_BOOKING_STATUSES, RELIABILITY_TIERS } from '../../constants/paymentStatus.js'
import { sendPushToUser } from '../push/push.service.js'
import {
  sendWaitlistJoinedEmail,
  sendWaitlistOfferEmail,
  sendWaitlistBroadcastEmail,
} from '../../shared/email/email.service.js'

const TIER_PRIORITY = {
  trusted   : 4,
  average   : 3,
  new       : 2,
  high_risk : 1,
}

const calculateOfferWindowMinutes = (slotDate, slotStartTime) => {
  const slotMoment = new Date(`${slotDate}T${slotStartTime}:00`)
  const hoursUntil = (slotMoment.getTime() - Date.now()) / (1000 * 60 * 60)

  if (hoursUntil >= 24) return 180
  if (hoursUntil >= 12) return 120
  if (hoursUntil >= 4)  return 60
  if (hoursUntil >= 1)  return 30
  return 0
}

export const joinWaitlist = async ({ memberId, centerId, facilityId, date, startTime, endTime }) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')

  const slotMoment = new Date(`${date}T${startTime}:00`)
  if (slotMoment <= new Date()) {
    throw new ApiError(400, 'Cannot join waitlist for past slots')
  }

  const slotIsAvailable = await Booking.findOne({
    facilityId, date, startTime,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  }).lean()

  if (!slotIsAvailable) {
    throw new ApiError(400, 'This slot is currently available — book it directly instead')
  }

  const existingSameDayActive = await Waitlist.findOne({
    memberId,
    date,
    status: { $in: ['waiting', 'offered'] },
  }).lean()

  if (existingSameDayActive) {
    throw new ApiError(
      409,
      `You're already on a waitlist for ${existingSameDayActive.startTime} on this date. Cancel that first to switch.`
    )
  }

  const ownBooking = await Booking.findOne({
    memberId, date,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  }).lean()

  if (ownBooking) {
    throw new ApiError(409, 'You already have a booking on this date')
  }

  const member = await User.findById(memberId).lean()
  const tier   = member?.reliability?.tier ?? RELIABILITY_TIERS.NEW

  const entry = await Waitlist.create({
    centerId, facilityId, memberId,
    date, startTime, endTime,
    priorityTier: tier,
    status      : 'waiting',
  })

  if (member?.email) {
    const tenant = await (await import('../center/center.model.js')).default.findById(centerId).lean().catch(() => null)

    sendWaitlistJoinedEmail({
      to        : member.email,
      memberName: member.name,
      facility,
      date,
      startTime,
      endTime,
      tenant,
    }).catch((err) => console.warn('[Waitlist] Email failed:', err.message))
  }

  if (member?.notificationPrefs?.inApp !== false) {
    sendPushToUser(memberId, {
      title: 'Added to Waitlist',
      body : `You'll be notified if ${startTime} opens up at ${facility.name}`,
      url  : '/member/bookings',
      tag  : `waitlist-${entry._id}`,
    }).catch(() => {})
  }

  return entry
}

export const leaveWaitlist = async ({ waitlistId, memberId }) => {
  const entry = await Waitlist.findOne({ _id: waitlistId, memberId })
  if (!entry) throw new ApiError(404, 'Waitlist entry not found')

  if (!['waiting', 'offered'].includes(entry.status)) {
    throw new ApiError(400, `Cannot leave waitlist with status: ${entry.status}`)
  }

  entry.status = 'cancelled'
  await entry.save()

  return entry
}

export const getMyWaitlist = async (memberId, centerId) => {
  const entries = await Waitlist.find({
    memberId, centerId,
    status: { $in: ['waiting', 'offered'] },
  })
    .populate('facilityId', 'name type sport')
    .sort({ date: 1, startTime: 1 })
    .lean()

  // Group entries by slot key to fetch queues efficiently
  const enriched = await Promise.all(
    entries.map(async (entry) => {
      if (entry.status === 'offered') {
        return { ...entry, position: 0, totalInQueue: 0 }
      }

      const queue = await getWaitlistForSlot({
        centerId  : entry.centerId,
        facilityId: entry.facilityId._id,
        date      : entry.date,
        startTime : entry.startTime,
      })

      const pos = computePositionInQueue(queue, entry._id)
      return { ...entry, position: pos?.position ?? null, totalInQueue: pos?.totalInQueue ?? queue.length }
    })
  )

  return enriched
}

export const getWaitlistForSlot = async ({ centerId, facilityId, date, startTime }) => {
  const entries = await Waitlist.find({
    centerId, facilityId, date, startTime,
    status: 'waiting',
  })
    .populate('memberId', 'name email phone reliability notificationPrefs')
    .sort({ createdAt: 1 })
    .lean()

  entries.sort((a, b) => {
    const pa = TIER_PRIORITY[a.priorityTier] ?? 0
    const pb = TIER_PRIORITY[b.priorityTier] ?? 0
    if (pa !== pb) return pb - pa
    return new Date(a.createdAt) - new Date(b.createdAt)
  })

  return entries
}

export const offerSlotToNextInLine = async ({ centerId, facilityId, date, startTime, endTime }) => {
  const slotMoment = new Date(`${date}T${startTime}:00`)
  const minutesUntilSlot = (slotMoment.getTime() - Date.now()) / (1000 * 60)

  if (minutesUntilSlot < 60) {
    return broadcastSlotToMembers({ centerId, facilityId, date, startTime, endTime })
  }

  const queue = await getWaitlistForSlot({ centerId, facilityId, date, startTime })
  if (!queue.length) {
    return { type: 'no_one_waiting', offered: 0 }
  }

  const nextEntry = queue[0]
  const offerWindowMins = calculateOfferWindowMinutes(date, startTime)
  const offerExpiresAt  = new Date(Date.now() + offerWindowMins * 60 * 1000)

  await Waitlist.findByIdAndUpdate(nextEntry._id, {
    status            : 'offered',
    offeredAt         : new Date(),
    offerExpiresAt,
    'notifiedVia.email': true,
    'notifiedVia.push' : true,
  })

  const facility = await Facility.findById(facilityId).lean()
  const member   = nextEntry.memberId

  if (member?.email) {
    const tenant = await (await import('../center/center.model.js')).default.findById(centerId).lean().catch(() => null)

    sendWaitlistOfferEmail({
      to        : member.email,
      memberName: member.name,
      facility,
      date,
      startTime,
      endTime,
      tenant,
    }).catch((err) => console.warn('[Waitlist] Email failed:', err.message))
  }

  if (member?.notificationPrefs?.inApp !== false) {
    sendPushToUser(member._id, {
      title: '🎉 Slot Available!',
      body : `${facility.name} ${startTime} just opened. Confirm within ${offerWindowMins} min!`,
      url  : '/member/bookings',
      tag  : `waitlist-offer-${nextEntry._id}`,
    }).catch(() => {})
  }

  return { type: 'offered', offered: 1, memberId: member._id, expiresAt: offerExpiresAt }
}

export const broadcastSlotToMembers = async ({ centerId, facilityId, date, startTime, endTime }) => {
  const facility = await Facility.findById(facilityId).lean()
  const center   = await (await import('../center/center.model.js')).default.findById(centerId).lean()

  if (center?.bookingPolicy?.broadcastEnabled === false) {
    return { type: 'broadcast_disabled', notified: 0 }
  }

  const members = await User.find({
    centerId,
    role          : 'member',
    isActive      : true,
    approvalStatus: 'approved',
  })
    .select('name email reliability notificationPrefs')
    .lean()

  if (!members.length) return { type: 'no_members', notified: 0 }

  const tasks = members.map(async (member) => {
    if (member.email && member.notificationPrefs?.email !== false) {
      // Reuses the pre-fetched center variable configuration as tenant
      sendWaitlistBroadcastEmail({
        to        : member.email,
        memberName: member.name,
        facility,
        date,
        startTime,
        endTime,
        tenant    : center,
      }).catch((err) => console.warn('[Waitlist] Broadcast Email failed:', err.message))
    }

    if (member.notificationPrefs?.inApp !== false) {
      sendPushToUser(member._id, {
        title: '🔥 Last-Minute Slot Available',
        body : `${facility.name} ${startTime} just opened. Call now to grab it!`,
        url  : '/member/bookings',
        tag  : `broadcast-${facilityId}-${date}-${startTime}`,
      }).catch(() => {})
    }
  })

  await Promise.allSettled(tasks)

  return { type: 'broadcast', notified: members.length }
}

export const confirmWaitlistOffer = async ({ waitlistId, memberId, paymentMethod }) => {
  const entry = await Waitlist.findOne({ _id: waitlistId, memberId, status: 'offered' })
    .populate('facilityId')
    .populate('centerId')

  if (!entry) throw new ApiError(404, 'No active offer found')

  if (entry.offerExpiresAt && entry.offerExpiresAt < new Date()) {
    entry.status = 'expired'
    await entry.save()
    throw new ApiError(410, 'This offer has expired')
  }

  const slotConflict = await Booking.findOne({
    facilityId: entry.facilityId._id,
    date      : entry.date,
    startTime : entry.startTime,
    status    : { $in: ACTIVE_BOOKING_STATUSES },
  })

  if (slotConflict) {
    entry.status = 'expired'
    await entry.save()
    throw new ApiError(409, 'Slot was claimed by someone else')
  }

  const bookingService = await import('../booking/booking.service.js')

  const result = await bookingService.createBooking({
    centerId    : entry.centerId._id,
    facilityId  : entry.facilityId._id,
    memberId,
    bookingType : 'futsal_slot',
    date        : entry.date,
    startTime   : entry.startTime,
    paymentMethod: paymentMethod ?? 'cash',
  })

  entry.status      = 'confirmed'
  entry.confirmedAt = new Date()
  await entry.save()

  await Waitlist.updateMany(
    {
      memberId,
      date  : entry.date,
      status: 'waiting',
      _id   : { $ne: entry._id },
    },
    { status: 'cancelled' }
  )

  return result
}

export const declineWaitlistOffer = async ({ waitlistId, memberId }) => {
  const entry = await Waitlist.findOne({ _id: waitlistId, memberId, status: 'offered' })
  if (!entry) throw new ApiError(404, 'No active offer found')

  entry.status     = 'declined'
  entry.declinedAt = new Date()
  await entry.save()

  offerSlotToNextInLine({
    centerId  : entry.centerId,
    facilityId: entry.facilityId,
    date      : entry.date,
    startTime : entry.startTime,
    endTime   : entry.endTime,
  }).catch((err) => console.warn('[Waitlist] Next offer failed:', err.message))

  return entry
}

export const clearMemberWaitlistsForDate = async (memberId, date) => {
  await Waitlist.updateMany(
    { memberId, date, status: { $in: ['waiting', 'offered'] } },
    { status: 'cancelled' }
  )
}

export const handleSlotFreed = async ({ centerId, facilityId, date, startTime, endTime }) => {
  return offerSlotToNextInLine({ centerId, facilityId, date, startTime, endTime })
}

// ─── POSITION CALCULATION ────────────────────────────────────

const computePositionInQueue = (queue, waitlistId) => {
  const index = queue.findIndex((e) => e._id.toString() === String(waitlistId))
  if (index === -1) return null
  return {
    position   : index + 1,
    totalInQueue: queue.length,
  }
}

export const getWaitlistPosition = async (waitlistId, memberId) => {
  const entry = await Waitlist.findOne({ _id: waitlistId, memberId }).lean()
  if (!entry) throw new ApiError(404, 'Waitlist entry not found')

  if (entry.status === 'offered') {
    return { position: 0, totalInQueue: 0, status: 'offered', message: 'Slot offered to you' }
  }

  if (entry.status !== 'waiting') {
    return { position: null, totalInQueue: 0, status: entry.status }
  }

  const queue = await getWaitlistForSlot({
    centerId  : entry.centerId,
    facilityId: entry.facilityId,
    date      : entry.date,
    startTime : entry.startTime,
  })

  const pos = computePositionInQueue(queue, waitlistId)
  return { ...pos, status: 'waiting' }
}

export const getWaitlistCountForSlot = async ({ centerId, facilityId, date, startTime }) => {
  const count = await Waitlist.countDocuments({
    centerId, facilityId, date, startTime,
    status: 'waiting',
  })
  return count
}