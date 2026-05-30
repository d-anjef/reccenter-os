import mongoose      from 'mongoose'
import Booking       from './booking.model.js'
import Facility      from '../facility/facility.model.js'
import Center        from '../center/center.model.js'
import Membership    from '../membership/membership.model.js'
import ApiError      from '../../utils/ApiError.js'
import { paginate }  from '../../utils/pagination.js'
import {
  resolveSlotPrice,
  resolveOperatingHours,
} from '../facility/facility.service.js'
import { BOOKING_STATUS, PAYMENT_METHODS } from '../../constants/paymentStatus.js'
import { FACILITY_TYPES }                   from '../../constants/facilityTypes.js'

const MINUTES_PER_HOUR = 60

// ─────────────────────────────────────────────────────────────────────────────
// PRIVATE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const timeToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number)
  return h * MINUTES_PER_HOUR + m
}

const minutesToTime = (mins) => {
  const h = Math.floor(mins / MINUTES_PER_HOUR).toString().padStart(2, '0')
  const m = (mins % MINUTES_PER_HOUR).toString().padStart(2, '0')
  return h + ':' + m
}

const calculateEndTime = (startTime, durationMinutes) =>
  minutesToTime(timeToMinutes(startTime) + durationMinutes)

const assertSlotWithinOperatingHours = (startTime, endTime, operatingHours) => {
  const startMins = timeToMinutes(startTime)
  const endMins   = timeToMinutes(endTime)
  const openMins  = timeToMinutes(operatingHours.open)
  const closeMins = timeToMinutes(operatingHours.close)

  if (startMins < openMins || endMins > closeMins) {
    throw new ApiError(
      400,
      'Slot must be within operating hours: ' +
      operatingHours.open + '–' + operatingHours.close
    )
  }
}

const getInitialStatus = (paymentMethod) =>
  paymentMethod === PAYMENT_METHODS.CASH
    ? BOOKING_STATUS.PENDING_CASH
    : BOOKING_STATUS.PENDING

const getActiveMembership = async (memberId, centerId, facilityType) => {
  const today = new Date().toISOString().split('T')[0]
  return Membership.findOne({
    memberId,
    centerId,
    facilityTypes: facilityType,
    status       : 'active',
    startDate    : { $lte: today },
    expiryDate   : { $gte: today },
  }).lean()
}

// ─────────────────────────────────────────────────────────────────────────────
// BOOKING CREATORS — per facility type
// ─────────────────────────────────────────────────────────────────────────────

const createSlotBooking = async (data, session) => {
  const {
    facilityId, centerId, memberId,
    date, startTime, paymentMethod, players, bookingType,
  } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  const allowedTypes = [FACILITY_TYPES.FUTSAL, FACILITY_TYPES.CARDIO]
  if (!allowedTypes.includes(facility.type)) {
    throw new ApiError(400, 'This booking type requires a Futsal or Cardio facility')
  }

  const today    = new Date().toISOString().split('T')[0]
  const daysDiff = Math.ceil((new Date(date) - new Date(today)) / 86_400_000)

  if (daysDiff < 0) throw new ApiError(400, 'Cannot book for a past date')
  if (daysDiff > facility.advanceBookingDays) {
    throw new ApiError(
      400,
      'Bookings can only be made up to ' + facility.advanceBookingDays + ' days in advance'
    )
  }

  const center         = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on this date')

  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(startTime, endTime, operatingHours)

  // Server-side price — never trust client
  const price  = resolveSlotPrice(startTime, facility.pricingTiers)

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType,
        date,
        startTime,
        endTime,
        players    : players ?? null,
        status     : getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid : paymentMethod === PAYMENT_METHODS.CASH ? 0 : price,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: price }
}

const createSwimmingBooking = async (data, session) => {
  const {
    facilityId, centerId, memberId,
    date, startTime, paymentMethod,
    ticketCategory, studentIdNumber, memberDateOfBirth,
  } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Invalid facility type for swimming booking')
  }

  // Capacity check
  const sessionCount = await Booking.countDocuments({
    facilityId,
    date,
    startTime,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (sessionCount >= facility.capacity) {
    throw new ApiError(409, 'This swimming session is fully booked')
  }

  // Resolve ticket pricing server-side
  const ticketTier = facility.ticketPricing?.find((t) => t.category === ticketCategory)
  if (!ticketTier) {
    throw new ApiError(400, 'No pricing configured for category: ' + ticketCategory)
  }

  // Age validation
  if (memberDateOfBirth && ticketCategory !== 'student') {
    const ageYears = Math.floor(
      (Date.now() - new Date(memberDateOfBirth).getTime()) /
      (365.25 * 24 * 3600 * 1000)
    )

    if (ticketCategory === 'child' && ticketTier.ageMax && ageYears > ticketTier.ageMax) {
      throw new ApiError(
        400,
        'Child ticket is for ages ' + ticketTier.ageMax + ' and under. ' +
        'Please select the adult category.'
      )
    }

    if (ticketCategory === 'adult' && ticketTier.ageMin && ageYears < ticketTier.ageMin) {
      throw new ApiError(
        400,
        'Adult ticket requires age ' + ticketTier.ageMin + '+.'
      )
    }
  }

  const endTime = calculateEndTime(startTime, facility.sessionDurationMinutes)

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType      : 'swimming_ticket',
        date,
        startTime,
        endTime,
        ticketCategory,
        studentIdNumber  : ticketCategory === 'student' ? studentIdNumber : null,
        studentIdVerified: false,
        status           : getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid       : paymentMethod === PAYMENT_METHODS.CASH ? 0 : ticketTier.price,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: ticketTier.price }
}

const createDayPassBooking = async (data, session) => {
  const { facilityId, centerId, memberId, date, paymentMethod, bookingType } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  const dayPassTypes = [FACILITY_TYPES.GYM, FACILITY_TYPES.CARDIO]
  if (!dayPassTypes.includes(facility.type)) {
    throw new ApiError(400, 'Day pass is only available for Gym and Cardio')
  }

  if (!facility.dayPassPrice) {
    throw new ApiError(400, 'Day pass is not configured for this facility')
  }

  // Check existing membership
  const activeMembership = await getActiveMembership(memberId, centerId, facility.type)
  if (activeMembership) {
    throw new ApiError(
      400,
      'You already have an active membership covering this facility. No day pass needed.'
    )
  }

  // Prevent duplicate day pass
  const existingDayPass = await Booking.findOne({
    memberId,
    facilityId,
    date,
    bookingType: { $in: ['gym_daypass', 'cardio_daypass'] },
    status     : { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (existingDayPass) {
    throw new ApiError(409, 'You already have a day pass for this facility on this date')
  }

  const center    = await Center.findById(centerId).lean()
  const opHours   = resolveOperatingHours(center, facility, date)
  if (!opHours)   throw new ApiError(400, 'Center is closed on this date')

  const booking   = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType,
        date,
        startTime : opHours.open,
        endTime   : opHours.close,
        status    : getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid: paymentMethod === PAYMENT_METHODS.CASH ? 0 : facility.dayPassPrice,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: facility.dayPassPrice }
}

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC SERVICE METHODS
// ─────────────────────────────────────────────────────────────────────────────

export const createBooking = async (bookingData) => {
  const mongoSession = await mongoose.startSession()
  mongoSession.startTransaction()

  try {
    let result

    switch (bookingData.bookingType) {
      case 'futsal_slot':
      case 'cardio_slot':
        result = await createSlotBooking(bookingData, mongoSession)
        break

      case 'swimming_ticket':
        result = await createSwimmingBooking(bookingData, mongoSession)
        break

      case 'gym_daypass':
      case 'cardio_daypass':
        result = await createDayPassBooking(bookingData, mongoSession)
        break

      default:
        throw new ApiError(400, 'Unsupported booking type: ' + bookingData.bookingType)
    }

    await mongoSession.commitTransaction()
    return result
  } catch (error) {
    await mongoSession.abortTransaction()

    if (error.code === 11000) {
      throw new ApiError(
        409,
        'This slot was just booked by someone else. Please select another.'
      )
    }

    throw error
  } finally {
    mongoSession.endSession()
  }
}

export const getBookings = async (requestingUser, centerId, query) => {
  const filter = { centerId }

  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  if (query.status)     filter.status     = query.status
  if (query.facilityId) filter.facilityId = query.facilityId
  if (query.date)       filter.date       = query.date

  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to)   filter.date.$lte = query.to
  }

  const totalCount            = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type')
    .populate('memberId',   'name email phone')
    .populate('paymentId',  'method status amount')
    .skip(skip)
    .limit(limit)
    .sort({ date: -1, startTime: -1 })
    .lean()

  return { bookings, meta }
}

export const getBookingById = async (bookingId, centerId, requestingUser) => {
  const filter = { _id: bookingId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const booking = await Booking.findOne(filter)
    .populate('facilityId', 'name type slotDurationMinutes cancellationHours')
    .populate('memberId',   'name email phone qrCodeUrl dateOfBirth')
    .populate('paymentId',  'method status amount gatewayRef')
    .lean()

  if (!booking) throw new ApiError(404, 'Booking not found')
  return booking
}

export const cancelBooking = async (bookingId, centerId, requestingUser, reason) => {
  const filter = { _id: bookingId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const booking = await Booking.findOne(filter)
  if (!booking) throw new ApiError(404, 'Booking not found')

  const cancellableStatuses = [
    BOOKING_STATUS.CONFIRMED,
    BOOKING_STATUS.PENDING,
    BOOKING_STATUS.PENDING_CASH,
  ]

  if (!cancellableStatuses.includes(booking.status)) {
    throw new ApiError(400, 'Cannot cancel a booking with status: ' + booking.status)
  }

  // Enforce cancellation window for members
  if (requestingUser.role === 'member') {
    const facility       = await Facility.findById(booking.facilityId)
      .select('cancellationHours')
      .lean()
    const slotStart      = new Date(booking.date + 'T' + booking.startTime + ':00')
    const hoursUntilSlot = (slotStart - Date.now()) / (1000 * 60 * 60)

    if (hoursUntilSlot < (facility?.cancellationHours ?? 2)) {
      throw new ApiError(
        400,
        'Cancellation is not allowed within ' +
        (facility?.cancellationHours ?? 2) + ' hours of the slot start time'
      )
    }
  }

  booking.status             = BOOKING_STATUS.CANCELLED
  booking.cancelledAt        = new Date()
  booking.cancelledBy        = requestingUser._id
  booking.cancellationReason = reason ?? 'Cancelled by user'
  await booking.save()

  return booking
}

export const rescheduleBooking = async (
  bookingId, centerId, requestingUser, { newDate, newStartTime }
) => {
  const filter = { _id: bookingId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const booking = await Booking.findOne(filter)
  if (!booking) throw new ApiError(404, 'Booking not found')

  if (booking.status !== BOOKING_STATUS.CONFIRMED) {
    throw new ApiError(400, 'Only confirmed bookings can be rescheduled')
  }

  const facility = await Facility.findById(booking.facilityId).lean()

  if (requestingUser.role === 'member') {
    const slotStart      = new Date(booking.date + 'T' + booking.startTime + ':00')
    const hoursUntilSlot = (slotStart - Date.now()) / (1000 * 60 * 60)

    if (hoursUntilSlot < facility.cancellationHours) {
      throw new ApiError(400, 'Rescheduling is not allowed this close to the slot')
    }
  }

  const center         = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, newDate)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on the new date')

  const newEndTime = calculateEndTime(newStartTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(newStartTime, newEndTime, operatingHours)

  // Check slot conflict
  const slotConflict = await Booking.findOne({
    facilityId: booking.facilityId,
    date      : newDate,
    startTime : newStartTime,
    status    : { $in: ['confirmed', 'pending', 'pending_cash'] },
    _id       : { $ne: bookingId },
  })

  if (slotConflict) throw new ApiError(409, 'The new slot is already booked')

  booking.rescheduledFrom.push({
    fromDate     : booking.date,
    fromStartTime: booking.startTime,
    fromEndTime  : booking.endTime,
    rescheduledBy: requestingUser._id,
  })

  booking.date            = newDate
  booking.startTime       = newStartTime
  booking.endTime         = newEndTime
  booking.rescheduleCount += 1
  await booking.save()

  return booking
}

export const blockSlot = async (
  { facilityId, centerId, date, startTime, endTime, notes },
  staffId
) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found')

  const existingBlock = await Booking.findOne({
    facilityId,
    date,
    startTime,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (existingBlock) {
    throw new ApiError(409, 'Slot is already occupied or blocked')
  }

  const booking = await Booking.create({
    centerId,
    facilityId,
    memberId   : staffId,
    bookingType: 'blocked',
    date,
    startTime,
    endTime,
    status     : BOOKING_STATUS.CONFIRMED,
    notes      : notes ?? 'Maintenance block',
    amountPaid : 0,
  })

  return booking
}

export const getPendingCashBookings = async (centerId, query) => {
  const filter = { centerId, status: BOOKING_STATUS.PENDING_CASH }

  const totalCount            = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type')
    .populate('memberId',   'name email phone')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: 1 }) // FIFO for staff
    .lean()

  return { bookings, meta }
}