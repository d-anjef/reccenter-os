import mongoose from 'mongoose'
import Booking from './booking.model.js'
import Facility from '../facility/facility.model.js'
import Center from '../center/center.model.js'
import Membership from '../membership/membership.model.js'
import Payment from '../payment/payment.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import {
  resolveSlotPrice,
  resolveOperatingHours,
} from '../facility/facility.service.js'
import { BOOKING_STATUS, PAYMENT_METHODS, PAYMENT_STATUS } from '../../constants/paymentStatus.js'
import { FACILITY_TYPES } from '../../constants/facilityTypes.js'
import { trackFutsalGame, useFreeGame } from '../loyalty/loyalty.service.js'
import { sendBookingNotification, sendMembershipNotification } from './booking.notification.js'
import User from '../user/user.model.js'

const MINUTES_PER_HOUR = 60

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
  const endMins = timeToMinutes(endTime)
  const openMins = timeToMinutes(operatingHours.open)
  const closeMins = timeToMinutes(operatingHours.close)

  if (startMins < openMins || endMins > closeMins) {
    throw new ApiError(
      400,
      'Slot must be within operating hours: ' +
        operatingHours.open +
        '–' +
        operatingHours.close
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
    status: 'active',
    startDate: { $lte: today },
    expiryDate: { $gte: today },
  }).lean()
}

const calculateGroupDiscount = (numberOfPeople, basePrice) => {
  let discountPercent = 0

  if (numberOfPeople >= 50) discountPercent = 15
  else if (numberOfPeople >= 10) discountPercent = 10

  const discountAmount = (basePrice * numberOfPeople * discountPercent) / 100
  const finalAmount = basePrice * numberOfPeople - discountAmount

  return { discountPercent, discountAmount, finalAmount }
}

export const createFutsalBooking = async (data, session) => {
  const {
    facilityId,
    centerId,
    memberId,
    date,
    startTime,
    paymentMethod,
    players,
    advancePaid,
    useFreeGameReward,
  } = data

  const facility = await Facility.findOne({
    _id: facilityId,
    centerId,
    isActive: true,
  })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  if (facility.type !== FACILITY_TYPES.FUTSAL) {
    throw new ApiError(400, 'This facility is not a futsal court')
  }

  const today = new Date().toISOString().split('T')[0]
  const daysDiff = Math.ceil((new Date(date) - new Date(today)) / 86_400_000)

  if (daysDiff < 0) throw new ApiError(400, 'Cannot book for a past date')
  if (daysDiff > facility.advanceBookingDays) {
    throw new ApiError(
      400,
      'Bookings can only be made up to ' +
        facility.advanceBookingDays +
        ' days in advance'
    )
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on this date')

  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(startTime, endTime, operatingHours)

  const price = resolveSlotPrice(startTime, facility.pricingTiers)

  let finalAmount = price
  let advanceAmount = advancePaid || 0
  let remainingAmount = price

  if (useFreeGameReward) {
    await useFreeGame(centerId, memberId, null)
    finalAmount = 0
    advanceAmount = 0
    remainingAmount = 0
  } else {
    if (advanceAmount < 500) {
      throw new ApiError(400, 'Minimum advance payment is Rs 500')
    }
    remainingAmount = price - advanceAmount
  }

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType: 'futsal_slot',
        date,
        startTime,
        endTime,
        players: players ?? null,
        status: getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid: finalAmount,
        advancePaid: advanceAmount,
        remainingAmount: remainingAmount,
      },
    ],
    { session }
  )

  if (!useFreeGameReward && booking[0].status === BOOKING_STATUS.CONFIRMED) {
    await trackFutsalGame(centerId, memberId, booking[0]._id)
  }

  return { booking: booking[0], amount: finalAmount, advance: advanceAmount }
}

export const createRecurringFutsalBooking = async (data, session) => {
  const {
    facilityId,
    centerId,
    memberId,
    startDate,
    endDate,
    startTime,
    frequency,
    dayOfWeek,
    paymentMethod,
    advancePaid,
  } = data

  const facility = await Facility.findOne({
    _id: facilityId,
    centerId,
    isActive: true,
  })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (facility.type !== FACILITY_TYPES.FUTSAL) {
    throw new ApiError(400, 'Recurring bookings only available for futsal')
  }

  const center = await Center.findById(centerId).lean()
  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)

  const slots = []
  let currentDate = new Date(startDate)
  const finalDate = new Date(endDate)

  while (currentDate <= finalDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][
      currentDate.getDay()
    ]

    if (frequency === 'weekly' && dayName === dayOfWeek) {
      const operatingHours = resolveOperatingHours(center, facility, dateStr)
      if (operatingHours) {
        try {
          assertSlotWithinOperatingHours(startTime, endTime, operatingHours)
          slots.push(dateStr)
        } catch (error) {
          console.warn('Skipping slot on', dateStr, ':', error.message)
        }
      }
    }

    currentDate.setDate(currentDate.getDate() + 1)
  }

  if (slots.length === 0) {
    throw new ApiError(400, 'No valid slots found in the selected date range')
  }

  const pricePerSlot = resolveSlotPrice(startTime, facility.pricingTiers)
  const totalAmount = pricePerSlot * slots.length
  const discountAmount = totalAmount * 0.1
  const finalAmount = totalAmount - discountAmount

  const advanceAmount = advancePaid || 0
  if (advanceAmount < 500) {
    throw new ApiError(400, 'Minimum advance payment is Rs 500')
  }

  const parentBooking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType: 'futsal_slot',
        date: startDate,
        startTime,
        endTime,
        isRecurring: true,
        status: getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid: finalAmount,
        advancePaid: advanceAmount,
        remainingAmount: finalAmount - advanceAmount,
        recurringConfig: {
          frequency,
          dayOfWeek,
          startDate,
          endDate,
          totalSlots: slots.length,
          slotsGenerated: 0,
        },
      },
    ],
    { session }
  )

  return {
    booking: parentBooking[0],
    slots,
    totalAmount,
    discountAmount,
    finalAmount,
  }
}

export const generateRecurringSlots = async (parentBookingId) => {
  const parentBooking = await Booking.findById(parentBookingId)
  if (!parentBooking || !parentBooking.isRecurring) {
    throw new ApiError(404, 'Parent booking not found')
  }

  const { recurringConfig } = parentBooking
  if (!recurringConfig) throw new ApiError(400, 'No recurring config found')

  const center = await Center.findById(parentBooking.centerId).lean()
  const facility = await Facility.findById(parentBooking.facilityId).lean()

  const slots = []
  let currentDate = new Date(recurringConfig.startDate)
  const finalDate = new Date(recurringConfig.endDate)

  while (currentDate <= finalDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][
      currentDate.getDay()
    ]

    if (recurringConfig.frequency === 'weekly' && dayName === recurringConfig.dayOfWeek) {
      const existing = await Booking.findOne({
        parentBookingId,
        date: dateStr,
      })

      if (!existing) {
        const operatingHours = resolveOperatingHours(center, facility, dateStr)
        if (operatingHours) {
          await Booking.create({
            centerId: parentBooking.centerId,
            facilityId: parentBooking.facilityId,
            memberId: parentBooking.memberId,
            bookingType: 'futsal_slot',
            date: dateStr,
            startTime: parentBooking.startTime,
            endTime: parentBooking.endTime,
            parentBookingId,
            status: BOOKING_STATUS.CONFIRMED,
            paymentMethod: parentBooking.paymentMethod,
            amountPaid: 0,
          })

          slots.push(dateStr)
        }
      }
    }

    currentDate.setDate(currentDate.getDate() + 1)
  }

  parentBooking.recurringConfig.slotsGenerated += slots.length
  await parentBooking.save()

  return { generatedSlots: slots.length }
}

export const createSwimmingTicket = async (data, session) => {
  const {
    facilityId,
    centerId,
    memberId,
    date,
    startTime,
    paymentMethod,
    ticketCategory,
    studentIdNumber,
    numberOfPeople,
    groupLeaderName,
    groupLeaderPhone,
  } = data

  const facility = await Facility.findOne({
    _id: facilityId,
    centerId,
    isActive: true,
  })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Invalid facility type for swimming booking')
  }

  const sessionCount = await Booking.countDocuments({
    facilityId,
    date,
    startTime,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (sessionCount >= facility.capacity) {
    throw new ApiError(409, 'This swimming session is fully booked')
  }

  const ticketTier = facility.ticketPricing?.find(
    (t) => t.category === ticketCategory
  )
  if (!ticketTier) {
    throw new ApiError(
      400,
      'No pricing configured for category: ' + ticketCategory
    )
  }

  const endTime = calculateEndTime(startTime, facility.sessionDurationMinutes)

  const basePrice = ticketTier.price
  const people = numberOfPeople || 1

  let groupBooking = null
  let finalAmount = basePrice * people

  if (people > 1) {
    const { discountPercent, discountAmount, finalAmount: discountedAmount } =
      calculateGroupDiscount(people, basePrice)

    groupBooking = {
      numberOfPeople: people,
      basePrice,
      discountPercent,
      discountAmount,
      finalAmount: discountedAmount,
      groupLeaderName: groupLeaderName || null,
      groupLeaderPhone: groupLeaderPhone || null,
    }

    finalAmount = discountedAmount
  }

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType: 'swimming_ticket',
        date,
        startTime,
        endTime,
        ticketCategory,
        studentIdNumber: ticketCategory === 'student' ? studentIdNumber : null,
        studentIdVerified: false,
        groupBooking,
        status: getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid: paymentMethod === PAYMENT_METHODS.CASH ? 0 : finalAmount,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: finalAmount }
}

export const createSwimmingTraining = async (data, session) => {
  const {
    facilityId,
    centerId,
    memberId,
    startDate,
    startTime,
    paymentMethod,
    sessionsPerWeek,
  } = data

  const facility = await Facility.findOne({
    _id: facilityId,
    centerId,
    isActive: true,
  })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Training packages only available for swimming')
  }

  const TRAINING_PRICE = 3500
  const DURATION_DAYS = 30
  const expiryDate = new Date(
    new Date(startDate).getTime() + DURATION_DAYS * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .split('T')[0]

  const endTime = calculateEndTime(startTime, facility.sessionDurationMinutes)

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType: 'swimming_training',
        date: startDate,
        startTime,
        endTime,
        trainingPackage: {
          duration: DURATION_DAYS,
          sessionsPerWeek: sessionsPerWeek || 3,
          expiryDate,
        },
        status: getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid: paymentMethod === PAYMENT_METHODS.CASH ? 0 : TRAINING_PRICE,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: TRAINING_PRICE }
}

export const createMembership = async (data, session) => {
  const {
    centerId,
    memberId,
    facilityTypes,
    duration,
    paymentMethod,
  } = data

  const member = await User.findById(memberId)
  if (!member) throw new ApiError(404, 'Member not found')

  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  const PRICING = {
    gym: 2000,
    cardio: 1000,
    zumba: 1000,
  }

  let totalAmount = 0
  const selectedTypes = Array.isArray(facilityTypes) ? facilityTypes : [facilityTypes]

  for (const type of selectedTypes) {
    if (!PRICING[type]) {
      throw new ApiError(400, `Invalid facility type: ${type}`)
    }
    totalAmount += PRICING[type]
  }

  const startDate = new Date().toISOString().split('T')[0]
  const expiryDate = new Date(
    Date.now() + (duration || 30) * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .split('T')[0]

  const membership = await Membership.create(
    [
      {
        centerId,
        memberId,
        planId: null,
        planName: `${selectedTypes.join(' + ')} Membership`,
        planType: duration === 30 ? 'monthly' : 'quarterly',
        facilityTypes: selectedTypes,
        startDate,
        expiryDate,
        status: paymentMethod === PAYMENT_METHODS.CASH ? 'active' : 'active',
        amountPaid: totalAmount,
      },
    ],
    { session }
  )

  await sendMembershipNotification(membership[0], member, center)

  return { membership: membership[0], amount: totalAmount }
}

export const createDayPass = async (data, session) => {
  const { facilityId, centerId, memberId, date, paymentMethod, bookingType } =
    data

  const facility = await Facility.findOne({
    _id: facilityId,
    centerId,
    isActive: true,
  })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  const dayPassTypes = [FACILITY_TYPES.GYM, FACILITY_TYPES.CARDIO]
  if (!dayPassTypes.includes(facility.type)) {
    throw new ApiError(400, 'Day pass is only available for Gym and Cardio')
  }

  if (!facility.dayPassPrice) {
    throw new ApiError(400, 'Day pass is not configured for this facility')
  }

  const activeMembership = await getActiveMembership(
    memberId,
    centerId,
    facility.type
  )
  if (activeMembership) {
    throw new ApiError(
      400,
      'You already have an active membership covering this facility. No day pass needed.'
    )
  }

  const existingDayPass = await Booking.findOne({
    memberId,
    facilityId,
    date,
    bookingType: { $in: ['gym_daypass', 'cardio_daypass'] },
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
  })

  if (existingDayPass) {
    throw new ApiError(
      409,
      'You already have a day pass for this facility on this date'
    )
  }

  const center = await Center.findById(centerId).lean()
  const opHours = resolveOperatingHours(center, facility, date)
  if (!opHours) throw new ApiError(400, 'Center is closed on this date')

  const booking = await Booking.create(
    [
      {
        centerId,
        facilityId,
        memberId,
        bookingType,
        date,
        startTime: opHours.open,
        endTime: opHours.close,
        status: getInitialStatus(paymentMethod),
        paymentMethod,
        amountPaid:
          paymentMethod === PAYMENT_METHODS.CASH ? 0 : facility.dayPassPrice,
      },
    ],
    { session }
  )

  return { booking: booking[0], amount: facility.dayPassPrice }
}

export const createBooking = async (bookingData) => {
  const mongoSession = await mongoose.startSession()
  mongoSession.startTransaction()

  try {
    let result

    switch (bookingData.bookingType) {
      case 'futsal_slot':
        result = await createFutsalBooking(bookingData, mongoSession)
        break

      case 'futsal_recurring':
        result = await createRecurringFutsalBooking(bookingData, mongoSession)
        break

      case 'swimming_ticket':
        result = await createSwimmingTicket(bookingData, mongoSession)
        break

      case 'swimming_training':
        result = await createSwimmingTraining(bookingData, mongoSession)
        break

      case 'gym_membership':
      case 'cardio_membership':
      case 'zumba_membership':
        result = await createMembership(bookingData, mongoSession)
        break

      case 'gym_daypass':
      case 'cardio_daypass':
        result = await createDayPass(bookingData, mongoSession)
        break

      default:
        throw new ApiError(
          400,
          'Unsupported booking type: ' + bookingData.bookingType
        )
    }

    await mongoSession.commitTransaction()

    if (result.booking && result.booking.status === BOOKING_STATUS.CONFIRMED) {
      await sendBookingNotification(result.booking)
    }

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

export const confirmPayment = async (bookingId, staffId) => {
  const booking = await Booking.findById(bookingId)
  if (!booking) throw new ApiError(404, 'Booking not found')

  if (booking.status !== BOOKING_STATUS.PENDING_CASH) {
    throw new ApiError(400, 'Only pending cash bookings can be confirmed')
  }

  booking.status = BOOKING_STATUS.CONFIRMED
  booking.amountPaid = booking.amountPaid + booking.remainingAmount
  booking.remainingAmount = 0
  await booking.save()

  const payment = await Payment.create({
    centerId: booking.centerId,
    memberId: booking.memberId,
    referenceType: 'booking',
    referenceId: booking._id,
    method: PAYMENT_METHODS.CASH,
    amount: booking.amountPaid,
    status: PAYMENT_STATUS.COMPLETED,
    confirmedBy: staffId,
    confirmedAt: new Date(),
  })

  booking.paymentId = payment._id
  await booking.save()

  if (booking.bookingType === 'futsal_slot' && !booking.isRecurring) {
    await trackFutsalGame(booking.centerId, booking.memberId, booking._id)
  }

  await sendBookingNotification(booking, payment)

  return { booking, payment }
}

export const getBookings = async (requestingUser, centerId, query) => {
  const filter = { centerId }

  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  if (query.status) filter.status = query.status
  if (query.facilityId) filter.facilityId = query.facilityId
  if (query.date) filter.date = query.date

  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to) filter.date.$lte = query.to
  }

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type')
    .populate('memberId', 'name email phone')
    .populate('paymentId', 'method status amount')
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
    .populate('memberId', 'name email phone qrCodeUrl dateOfBirth')
    .populate('paymentId', 'method status amount gatewayRef')
    .lean()

  if (!booking) throw new ApiError(404, 'Booking not found')
  return booking
}

export const cancelBooking = async (
  bookingId,
  centerId,
  requestingUser,
  reason
) => {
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
    throw new ApiError(
      400,
      'Cannot cancel a booking with status: ' + booking.status
    )
  }

  if (requestingUser.role === 'member') {
    const facility = await Facility.findById(booking.facilityId)
      .select('cancellationHours')
      .lean()
    const slotStart = new Date(booking.date + 'T' + booking.startTime + ':00')
    const hoursUntilSlot = (slotStart - Date.now()) / (1000 * 60 * 60)

    if (hoursUntilSlot < (facility?.cancellationHours ?? 2)) {
      throw new ApiError(
        400,
        'Cancellation is not allowed within ' +
          (facility?.cancellationHours ?? 2) +
          ' hours of the slot start time'
      )
    }
  }

  booking.status = BOOKING_STATUS.CANCELLED
  booking.cancelledAt = new Date()
  booking.cancelledBy = requestingUser._id
  booking.cancellationReason = reason ?? 'Cancelled by user'
  await booking.save()

  return booking
}

export const rescheduleBooking = async (
  bookingId,
  centerId,
  requestingUser,
  { newDate, newStartTime }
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
    const slotStart = new Date(booking.date + 'T' + booking.startTime + ':00')
    const hoursUntilSlot = (slotStart - Date.now()) / (1000 * 60 * 60)

    if (hoursUntilSlot < facility.cancellationHours) {
      throw new ApiError(
        400,
        'Rescheduling is not allowed this close to the slot'
      )
    }
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, newDate)
  if (!operatingHours)
    throw new ApiError(400, 'Center is closed on the new date')

  const newEndTime = calculateEndTime(newStartTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(newStartTime, newEndTime, operatingHours)

  const slotConflict = await Booking.findOne({
    facilityId: booking.facilityId,
    date: newDate,
    startTime: newStartTime,
    status: { $in: ['confirmed', 'pending', 'pending_cash'] },
    _id: { $ne: bookingId },
  })

  if (slotConflict) throw new ApiError(409, 'The new slot is already booked')

  booking.rescheduledFrom.push({
    fromDate: booking.date,
    fromStartTime: booking.startTime,
    fromEndTime: booking.endTime,
    rescheduledBy: requestingUser._id,
  })

  booking.date = newDate
  booking.startTime = newStartTime
  booking.endTime = newEndTime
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
    memberId: staffId,
    bookingType: 'blocked',
    date,
    startTime,
    endTime,
    status: BOOKING_STATUS.CONFIRMED,
    notes: notes ?? 'Maintenance block',
    amountPaid: 0,
  })

  return booking
}

export const getPendingCashBookings = async (centerId, query) => {
  const filter = { centerId, status: BOOKING_STATUS.PENDING_CASH }

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type')
    .populate('memberId', 'name email phone')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: 1 })
    .lean()

  return { bookings, meta }
}

export const getAvailableSlots = async (facilityId, date) => {
  const facility = await Facility.findById(facilityId).lean()
  if (!facility) throw new ApiError(404, 'Facility not found')

  const center = await Center.findById(facility.centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)

  if (!operatingHours) {
    return { slots: [], message: 'Center is closed on this date' }
  }

  const slots = []
  let currentTime = timeToMinutes(operatingHours.open)
  const closeTime = timeToMinutes(operatingHours.close)

  while (currentTime + facility.slotDurationMinutes <= closeTime) {
    const startTime = minutesToTime(currentTime)
    const endTime = minutesToTime(currentTime + facility.slotDurationMinutes)

    const existingBooking = await Booking.findOne({
      facilityId,
      date,
      startTime,
      status: { $in: ['confirmed', 'pending', 'pending_cash'] },
    })

    const price = resolveSlotPrice(startTime, facility.pricingTiers)

    slots.push({
      startTime,
      endTime,
      available: !existingBooking,
      price,
    })

    currentTime += facility.slotDurationMinutes
  }

  return { slots, facility: { name: facility.name, type: facility.type } }
}