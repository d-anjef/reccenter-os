import mongoose from 'mongoose'
import Event from './event.model.js'
import Booking from '../booking/booking.model.js'
import Facility from '../facility/facility.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { ACTIVE_BOOKING_STATUSES } from '../../constants/paymentStatus.js'

// ─────────────────────────────────────────────────────────────────────────────
// CREATE EVENT
// ─────────────────────────────────────────────────────────────────────────────

export const createEvent = async (data, createdBy) => {
  const {
    centerId, facilityId, name, description, posterImage,
    startDate, endDate, blockType, startTime, endTime,
    organizer, contactPhone, contactEmail,
    registrationFee, maxParticipants, registrationLink,
  } = data

  // Verify facility belongs to center
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found in this center')

  // Check for conflicting active bookings in the date range
  const conflicts = await Booking.find({
    facilityId,
    date: { $gte: startDate, $lte: endDate },
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })
    .populate('memberId', 'name email')
    .lean()

  if (conflicts.length > 0) {
    // For time_range: only conflict if times overlap
    if (blockType === 'time_range' && startTime && endTime) {
      const filtered = conflicts.filter((b) => {
        const slotStart = timeToMinutes(b.startTime)
        const slotEnd = timeToMinutes(b.endTime)
        const eventStart = timeToMinutes(startTime)
        const eventEnd = timeToMinutes(endTime)
        return slotStart < eventEnd && slotEnd > eventStart
      })

      if (filtered.length > 0) {
        throw new ApiError(
          409,
          `${filtered.length} booking(s) conflict with this event time. Please cancel or reschedule them first.`,
          [{ conflicts: filtered.map((c) => ({
            bookingId: c._id,
            date: c.date,
            time: `${c.startTime}-${c.endTime}`,
            memberName: c.memberId?.name,
          })) }]
        )
      }
    } else {
      // Full-day block: any booking in range conflicts
      throw new ApiError(
        409,
        `${conflicts.length} booking(s) exist in this date range. Please cancel or reschedule them first.`,
        [{ conflicts: conflicts.map((c) => ({
          bookingId: c._id,
          date: c.date,
          time: `${c.startTime}-${c.endTime}`,
          memberName: c.memberId?.name,
        })) }]
      )
    }
  }

  const event = await Event.create({
    centerId, facilityId, name, description, posterImage,
    startDate, endDate, blockType,
    startTime: blockType === 'time_range' ? startTime : null,
    endTime: blockType === 'time_range' ? endTime : null,
    organizer, contactPhone, contactEmail,
    registrationFee: registrationFee || 0,
    maxParticipants: maxParticipants || null,
    registrationLink: registrationLink || '',
    status: 'scheduled',
    createdBy,
  })

  return event
}

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE EVENT
// ─────────────────────────────────────────────────────────────────────────────

export const updateEvent = async (eventId, centerId, updates) => {
  const event = await Event.findOne({ _id: eventId, centerId })
  if (!event) throw new ApiError(404, 'Event not found')

  if (event.status === 'completed') {
    throw new ApiError(400, 'Completed events cannot be edited')
  }

  const allowedFields = [
    'name', 'description', 'posterImage',
    'startDate', 'endDate', 'blockType', 'startTime', 'endTime',
    'organizer', 'contactPhone', 'contactEmail',
    'registrationFee', 'maxParticipants', 'registrationLink', 'status',
  ]

  for (const key of allowedFields) {
    if (updates[key] !== undefined) event[key] = updates[key]
  }

  // If changing to time_range, ensure times provided
  if (event.blockType === 'time_range' && (!event.startTime || !event.endTime)) {
    throw new ApiError(400, 'Time range events require startTime and endTime')
  }
  if (event.blockType === 'full_day') {
    event.startTime = null
    event.endTime = null
  }

  await event.save()
  return event
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCEL EVENT
// ─────────────────────────────────────────────────────────────────────────────

export const cancelEvent = async (eventId, centerId, reason) => {
  const event = await Event.findOne({ _id: eventId, centerId })
  if (!event) throw new ApiError(404, 'Event not found')

  if (event.status === 'cancelled' || event.status === 'completed') {
    throw new ApiError(400, `Event is already ${event.status}`)
  }

  event.status = 'cancelled'
  event.description = (event.description || '') + (reason ? `\n\n[CANCELLED: ${reason}]` : '')
  await event.save()

  return event
}

// ─────────────────────────────────────────────────────────────────────────────
// QUERIES
// ─────────────────────────────────────────────────────────────────────────────

export const getEvents = async (centerId, query) => {
  const filter = { centerId }

  if (query.facilityId) filter.facilityId = query.facilityId
  if (query.status) filter.status = query.status
  if (query.from || query.to) {
    if (query.from) filter.endDate = { ...filter.endDate, $gte: query.from }
    if (query.to) filter.startDate = { ...filter.startDate, $lte: query.to }
  }

  // Default: upcoming + ongoing events
  if (!query.status && !query.includeAll) {
    const today = new Date().toISOString().split('T')[0]
    filter.endDate = { $gte: today }
    filter.status = { $in: ['scheduled', 'ongoing'] }
  }

  const totalCount = await Event.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const events = await Event.find(filter)
    .populate('facilityId', 'name type')
    .populate('createdBy', 'name')
    .skip(skip)
    .limit(limit)
    .sort({ startDate: 1 })
    .lean()

  return { events, meta }
}

export const getEventById = async (eventId, centerId) => {
  const event = await Event.findOne({ _id: eventId, centerId })
    .populate('facilityId', 'name type')
    .populate('createdBy', 'name email')
    .lean()

  if (!event) throw new ApiError(404, 'Event not found')
  return event
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC — for tenant landing page
// ─────────────────────────────────────────────────────────────────────────────

export const getPublicUpcomingEvents = async (centerId) => {
  const today = new Date().toISOString().split('T')[0]

  return Event.find({
    centerId,
    endDate: { $gte: today },
    status: { $in: ['scheduled', 'ongoing'] },
  })
    .populate('facilityId', 'name type')
    .sort({ startDate: 1 })
    .limit(10)
    .lean()
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTO-UPDATE STATUS (called by cron or on read)
// ─────────────────────────────────────────────────────────────────────────────

export const refreshEventStatuses = async () => {
  const today = new Date().toISOString().split('T')[0]

  // Scheduled → Ongoing
  await Event.updateMany(
    {
      status: 'scheduled',
      startDate: { $lte: today },
      endDate: { $gte: today },
    },
    { status: 'ongoing' }
  )

  // Ongoing → Completed
  await Event.updateMany(
    {
      status: { $in: ['scheduled', 'ongoing'] },
      endDate: { $lt: today },
    },
    { status: 'completed' }
  )
}

// ─── Helpers ────────────────────────────────────────────────
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}