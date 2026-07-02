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
import {
  BOOKING_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  ACTIVE_BOOKING_STATUSES,
} from '../../constants/paymentStatus.js'
import { adjustScore } from '../reliability/reliability.service.js'
import {
  calculateRequiredDeposit,
  calculateTentativeHoldHours,
  isWithinCancellationCutoff,
  classifyCancellationTiming,
  getCancellationCutoffMinutes,
} from './booking.policy.js'
import { FACILITY_TYPES } from '../../constants/facilityTypes.js'
import { trackFutsalGame, useFreeGame } from '../loyalty/loyalty.service.js'
import { sendMembershipNotification } from './booking.notification.js'
import User from '../user/user.model.js'

const MINUTES_PER_HOUR = 60
const MIN_ADVANCE = 500

// ─────────────────────────────────────────────────────────────────────────────
// NEPAL TIMEZONE HELPERS (UTC+5:45)
// ─────────────────────────────────────────────────────────────────────────────

const NEPAL_OFFSET_MINUTES = 5 * 60 + 45

const nepalNow = () => {
  const nowUtc = new Date()
  return new Date(nowUtc.getTime() + NEPAL_OFFSET_MINUTES * 60 * 1000)
}

const nepalTodayStr = () => nepalNow().toISOString().split('T')[0]

const nepalCurrentMinutes = () => {
  const n = nepalNow()
  return n.getUTCHours() * 60 + n.getUTCMinutes()
}

// ─────────────────────────────────────────────────────────────────────────────
// TIME HELPERS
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
  const endMins = timeToMinutes(endTime)
  const openMins = timeToMinutes(operatingHours.open)
  const closeMins = timeToMinutes(operatingHours.close)

  if (startMins < openMins || endMins > closeMins) {
    throw new ApiError(
      400,
      `Slot must be within operating hours: ${operatingHours.open}–${operatingHours.close}`
    )
  }
}

const getInitialStatus = (paymentMethod) => {
  switch (paymentMethod) {
    case PAYMENT_METHODS.CASH:          return BOOKING_STATUS.PENDING_CASH
    case PAYMENT_METHODS.BANK_TRANSFER: return BOOKING_STATUS.PENDING_BANK_VERIFICATION
    default:                             return BOOKING_STATUS.PENDING
  }
}

const getActiveMembership = async (memberId, centerId, facilityType) => {
  const today = nepalTodayStr()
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

const checkEventBlock = async (facilityId, date, startTime = null) => {
  const { default: Event } = await import('../event/event.model.js').catch(() => ({ default: null }))
  if (!Event) return null

  const filter = {
    facilityId,
    status: { $in: ['scheduled', 'ongoing'] },
    startDate: { $lte: date },
    endDate: { $gte: date },
  }

  const events = await Event.find(filter).lean()

  for (const event of events) {
    if (event.blockType === 'full_day') return event

    if (event.blockType === 'time_range' && startTime) {
      const slotMins = timeToMinutes(startTime)
      const eventStart = timeToMinutes(event.startTime)
      const eventEnd = timeToMinutes(event.endTime)
      if (slotMins >= eventStart && slotMins < eventEnd) return event
    }
  }

  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// EMAIL NOTIFICATION HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const notifyBookingConfirmed = async (bookingId) => {
  try {
    const populatedBooking = await Booking.findById(bookingId)
      .populate('facilityId', 'name type sport')
      .populate('memberId',   'name email phone')
      .lean()

    if (!populatedBooking) return

    const tenant = await Center.findById(populatedBooking.centerId).lean().catch(() => null)

    const {
      sendBookingConfirmationEmail,
      sendOwnerNewBookingEmail,
    } = await import('../../shared/email/email.service.js')

    if (populatedBooking.memberId?.email) {
      sendBookingConfirmationEmail({
        to        : populatedBooking.memberId.email,
        memberName: populatedBooking.memberId.name,
        booking   : populatedBooking,
        tenant,
      }).catch((err) => console.warn('[Email] Member booking confirmation failed:', err.message))
    }

    if (tenant?.email) {
      sendOwnerNewBookingEmail({
        to           : tenant.email,
        recipientName: 'Owner',
        memberName   : populatedBooking.memberId?.name,
        memberPhone  : populatedBooking.memberId?.phone,
        memberEmail  : populatedBooking.memberId?.email,
        booking      : populatedBooking,
        paymentMethod: populatedBooking.paymentMethod,
        status       : populatedBooking.status,
        tenant,
      }).catch((err) => console.warn('[Email] Owner new-booking email failed:', err.message))
    }
  } catch (err) {
    console.warn('[Email] notifyBookingConfirmed failed:', err.message)
  }
}

export const notifyOwnerOfNewBooking = async (bookingId) => {
  try {
    const populatedBooking = await Booking.findById(bookingId)
      .populate('facilityId', 'name type sport')
      .populate('memberId',   'name email phone')
      .lean()

    if (!populatedBooking) return

    const tenant = await Center.findById(populatedBooking.centerId).lean().catch(() => null)
    if (!tenant?.email) return

    const { sendOwnerNewBookingEmail } = await import('../../shared/email/email.service.js')

    sendOwnerNewBookingEmail({
      to           : tenant.email,
      recipientName: 'Owner',
      memberName   : populatedBooking.memberId?.name,
      memberPhone  : populatedBooking.memberId?.phone,
      memberEmail  : populatedBooking.memberId?.email,
      booking      : populatedBooking,
      paymentMethod: populatedBooking.paymentMethod,
      status       : populatedBooking.status,
      tenant,
    }).catch((err) => console.warn('[Email] Owner new-booking email failed:', err.message))
  } catch (err) {
    console.warn('[Email] notifyOwnerOfNewBooking failed:', err.message)
  }
}

const notifyBookingCancelled = async (booking) => {
  try {
    const populatedBooking = await Booking.findById(booking._id)
      .populate('facilityId', 'name type sport')
      .populate('memberId',   'name email phone')
      .lean()

    if (!populatedBooking) return

    const tenant = await Center.findById(booking.centerId).lean().catch(() => null)

    const {
      sendBookingCancelledEmail,
      sendOwnerBookingCancelledEmail,
    } = await import('../../shared/email/email.service.js')

    if (populatedBooking.memberId?.email) {
      sendBookingCancelledEmail({
        to         : populatedBooking.memberId.email,
        memberName : populatedBooking.memberId.name,
        booking    : populatedBooking,
        reason     : booking.cancellationReason,
        isEmergency: !!booking.emergencyCancel?.isEmergency,
        tenant,
      }).catch((err) => console.warn('[Email] Member cancellation email failed:', err.message))
    }

    if (tenant?.email) {
      sendOwnerBookingCancelledEmail({
        to           : tenant.email,
        recipientName: 'Owner',
        memberName   : populatedBooking.memberId?.name,
        memberPhone  : populatedBooking.memberId?.phone,
        booking      : populatedBooking,
        reason       : booking.cancellationReason,
        isEmergency  : !!booking.emergencyCancel?.isEmergency,
        tenant,
      }).catch((err) => console.warn('[Email] Owner cancellation email failed:', err.message))
    }
  } catch (err) {
    console.warn('[Email] notifyBookingCancelled failed:', err.message)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// FUTSAL BOOKING
// ─────────────────────────────────────────────────────────────────────────────

export const createFutsalBooking = async (data, session) => {
  const {
    facilityId, centerId, memberId, date, startTime, paymentMethod,
    players, useFreeGameReward, sideId,
  } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')
  if (facility.type !== FACILITY_TYPES.FUTSAL) {
    throw new ApiError(400, 'This facility is not a futsal court')
  }

  const today = nepalTodayStr()

  if (date === today) {
    const currentMinutesNow = nepalCurrentMinutes()
    if (timeToMinutes(startTime) <= currentMinutesNow) {
      throw new ApiError(400, 'Cannot book a time slot that has already passed')
    }
  }

  const daysDiff = Math.ceil((new Date(date) - new Date(today)) / 86_400_000)
  if (daysDiff < 0) throw new ApiError(400, 'Cannot book for a past date')
  if (daysDiff > facility.advanceBookingDays) {
    throw new ApiError(400, `Bookings can only be made up to ${facility.advanceBookingDays} days in advance`)
  }

  const blockedByEvent = await checkEventBlock(facilityId, date, startTime)
  if (blockedByEvent) {
    throw new ApiError(409, `This facility is reserved for "${blockedByEvent.name}" on this date`)
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on this date')

  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(startTime, endTime, operatingHours)

  const slotConflict = await Booking.findOne({
    facilityId, date, startTime,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })
  if (slotConflict) throw new ApiError(409, 'This slot is already booked')

  let price
  let selectedSide = null

  if (facility.sides && facility.sides.length > 0) {
    if (!sideId) {
      throw new ApiError(400, 'Please select a side for this court')
    }
    selectedSide = facility.sides.find((s) => s._id.toString() === String(sideId))
    if (!selectedSide) {
      throw new ApiError(400, 'Selected side not found on this court')
    }

    const { resolveSidePriceForSlot } = await import('../facility/facility.service.js')
    const resolvedPrice = resolveSidePriceForSlot(facility, selectedSide, startTime)

    if (resolvedPrice === null || resolvedPrice === undefined) {
      throw new ApiError(
        400,
        `Pricing not defined for ${selectedSide.label} at ${startTime}. Please contact the center.`
      )
    }
    price = resolvedPrice
  } else {
    price = resolveSlotPrice(startTime, facility.pricingTiers)
  }

  const sideFields = {
    sideId      : selectedSide?._id ?? null,
    sideLabel   : selectedSide?.label ?? null,
    sideSnapshot: selectedSide ? { label: selectedSide.label, price: price } : null,
  }

  if (useFreeGameReward) {
    await useFreeGame(centerId, memberId, null)

    const booking = await Booking.create([{
      centerId, facilityId, memberId,
      bookingType    : 'futsal_slot',
      date, startTime, endTime,
      players        : players ?? null,
      status         : BOOKING_STATUS.CONFIRMED,
      paymentMethod  : PAYMENT_METHODS.CASH,
      amountPaid     : 0,
      advancePaid    : 0,
      remainingAmount: 0,
      totalAmount    : 0,
      isFreeReward   : true,
      confirmedAt    : new Date(),
      ...sideFields,
    }], { session })

    await trackFutsalGame(centerId, memberId, booking[0]._id)
    return { booking: booking[0], amount: 0, advance: 0 }
  }

  const member         = await User.findById(memberId)
  const requiredAdv    = calculateRequiredDeposit(member, price, center)
  const holdHours      = calculateTentativeHoldHours(date, startTime, center)
  const tentativeUntil = holdHours > 0 ? new Date(Date.now() + holdHours * 60 * 60 * 1000) : null

  if (holdHours > 0) {
    const booking = await Booking.create([{
      centerId, facilityId, memberId,
      bookingType       : 'futsal_slot',
      date, startTime, endTime,
      players           : players ?? null,
      status            : BOOKING_STATUS.TENTATIVE,
      paymentMethod,
      amountPaid        : 0,
      advancePaid       : 0,
      remainingAmount   : price,
      totalAmount       : price,
      tentativeExpiresAt: tentativeUntil,
      ...sideFields,
    }], { session })

    return {
      booking: booking[0],
      amount : price,
      advance: 0,
      tentativeExpiresAt: tentativeUntil,
    }
  }

  if (paymentMethod === PAYMENT_METHODS.CASH) {
    const booking = await Booking.create([{
      centerId, facilityId, memberId,
      bookingType    : 'futsal_slot',
      date, startTime, endTime,
      players        : players ?? null,
      status         : BOOKING_STATUS.PENDING_CASH,
      paymentMethod  : PAYMENT_METHODS.CASH,
      amountPaid     : 0,
      advancePaid    : 0,
      remainingAmount: price,
      totalAmount    : price,
      ...sideFields,
    }], { session })

    return { booking: booking[0], amount: price, advance: 0 }
  }

  const booking = await Booking.create([{
    centerId, facilityId, memberId,
    bookingType    : 'futsal_slot',
    date, startTime, endTime,
    players        : players ?? null,
    status         : getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid     : 0,
    advancePaid    : 0,
    remainingAmount: price,
    totalAmount    : price,
    ...sideFields,
  }], { session })

  return { booking: booking[0], amount: price, advance: 0 }
}

// ─────────────────────────────────────────────────────────────────────────────
// RECURRING FUTSAL
// ─────────────────────────────────────────────────────────────────────────────

export const createRecurringFutsalBooking = async (data, session) => {
  const {
    facilityId, centerId, memberId,
    endDate, startTime, daysOfWeek, paymentMethod,
    advancePaid, sideId,
  } = data

  if (paymentMethod !== PAYMENT_METHODS.CASH) {
    throw new ApiError(400, 'Recurring bookings currently support cash payment only')
  }

  const startDate = data.startDate || data.date
  if (!startDate) throw new ApiError(400, 'Start date is required')
  if (!endDate)   throw new ApiError(400, 'End date is required')
  if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0) {
    throw new ApiError(400, 'Select at least one day of the week')
  }

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')
  if (facility.type !== FACILITY_TYPES.FUTSAL) {
    throw new ApiError(400, 'Recurring bookings only available for courts')
  }

  const center  = await Center.findById(centerId).lean()
  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)

  let selectedSide = null
  if (facility.sides && facility.sides.length > 0) {
    if (!sideId) throw new ApiError(400, 'Please select a side')
    selectedSide = facility.sides.find((s) => s._id.toString() === String(sideId))
    if (!selectedSide) throw new ApiError(400, 'Selected side not found')
  }

  const { resolveSidePriceForSlot } = await import('../facility/facility.service.js')

  const eligibleSessions = []
  let currentDate = new Date(startDate)
  const finalDate = new Date(endDate)

  while (currentDate <= finalDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][currentDate.getDay()]

    if (daysOfWeek.includes(dayName)) {
      const operatingHours = resolveOperatingHours(center, facility, dateStr)
      if (!operatingHours) { currentDate.setDate(currentDate.getDate() + 1); continue }

      const blockedByEvent = await checkEventBlock(facilityId, dateStr, startTime)
      if (blockedByEvent) { currentDate.setDate(currentDate.getDate() + 1); continue }

      try { assertSlotWithinOperatingHours(startTime, endTime, operatingHours) }
      catch { currentDate.setDate(currentDate.getDate() + 1); continue }

      const conflict = await Booking.findOne({
        facilityId, date: dateStr, startTime,
        status: { $in: ACTIVE_BOOKING_STATUSES },
      })
      if (conflict) { currentDate.setDate(currentDate.getDate() + 1); continue }

      let price
      if (selectedSide) {
        const resolved = resolveSidePriceForSlot(facility, selectedSide, startTime)
        if (resolved === null || resolved === undefined) {
          currentDate.setDate(currentDate.getDate() + 1); continue
        }
        price = resolved
      } else {
        price = resolveSlotPrice(startTime, facility.pricingTiers)
      }

      eligibleSessions.push({ date: dateStr, price })
    }
    currentDate.setDate(currentDate.getDate() + 1)
  }

  if (eligibleSessions.length === 0) {
    throw new ApiError(400, 'No valid slots found in the selected date range')
  }

  const subtotal        = eligibleSessions.reduce((sum, s) => sum + s.price, 0)
  const discountPercent = 10
  const discountAmount  = Math.round(subtotal * (discountPercent / 100))
  const finalAmount     = subtotal - discountAmount

  const MIN_ADVANCE_RECURRING = 500
  const advance = paymentMethod === PAYMENT_METHODS.CASH
    ? Math.max(advancePaid || 0, MIN_ADVANCE_RECURRING)
    : finalAmount

  if (paymentMethod === PAYMENT_METHODS.CASH && (advancePaid || 0) < MIN_ADVANCE_RECURRING) {
    throw new ApiError(400, `Minimum advance is Rs ${MIN_ADVANCE_RECURRING}`)
  }

  const sideFields = selectedSide ? {
    sideId      : selectedSide._id,
    sideLabel   : selectedSide.label,
    sideSnapshot: { label: selectedSide.label, price: selectedSide.price ?? null },
  } : { sideId: null, sideLabel: null, sideSnapshot: null }

  const parentBooking = await Booking.create([{
    centerId, facilityId, memberId,
    bookingType    : 'futsal_recurring',
    date           : startDate,
    startTime, endTime,
    isRecurring    : true,
    status         : getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid     : paymentMethod === PAYMENT_METHODS.CASH ? advance : 0,
    advancePaid    : advance,
    remainingAmount: paymentMethod === PAYMENT_METHODS.CASH ? finalAmount - advance : finalAmount,
    totalAmount    : finalAmount,
    recurringConfig: {
      frequency     : 'weekly',
      daysOfWeek,
      startDate,
      endDate,
      totalSlots    : eligibleSessions.length,
      slotsGenerated: 0,
      discountPercent,
    },
    ...sideFields,
  }], { session })

  return {
    booking       : parentBooking[0],
    eligibleDates : eligibleSessions.map((s) => s.date),
    totalSessions : eligibleSessions.length,
    subtotal,
    discountAmount,
    finalAmount,
    amount        : paymentMethod === PAYMENT_METHODS.CASH ? advance : finalAmount,
    advance,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE RECURRING SLOTS
// ─────────────────────────────────────────────────────────────────────────────

export const generateRecurringSlots = async (parentBookingId) => {
  const parentBooking = await Booking.findById(parentBookingId)
  if (!parentBooking || !parentBooking.isRecurring) {
    throw new ApiError(404, 'Parent booking not found')
  }

  if (parentBooking.status !== BOOKING_STATUS.CONFIRMED) {
    throw new ApiError(400, 'Recurring slots can only be generated for confirmed bookings')
  }

  const { recurringConfig } = parentBooking
  if (!recurringConfig) throw new ApiError(400, 'No recurring config found')

  const center   = await Center.findById(parentBooking.centerId).lean()
  const facility = await Facility.findById(parentBooking.facilityId).lean()

  const daysOfWeek = recurringConfig.daysOfWeek?.length > 0
    ? recurringConfig.daysOfWeek
    : (recurringConfig.dayOfWeek ? [recurringConfig.dayOfWeek] : [])

  let selectedSide = null
  if (parentBooking.sideId && facility.sides?.length) {
    selectedSide = facility.sides.find((s) => s._id.toString() === parentBooking.sideId.toString())
  }

  const { resolveSidePriceForSlot } = await import('../facility/facility.service.js')

  const isCash = parentBooking.paymentMethod === PAYMENT_METHODS.CASH
  let advanceRemaining = parentBooking.advancePaid || 0

  const generated = []
  let currentDate = new Date(recurringConfig.startDate)
  const finalDate = new Date(recurringConfig.endDate)
  let sessionIndex = 0

  while (currentDate <= finalDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][currentDate.getDay()]

    if (daysOfWeek.includes(dayName)) {
      const existing = await Booking.findOne({ parentBookingId, date: dateStr })

      if (!existing) {
        const operatingHours = resolveOperatingHours(center, facility, dateStr)
        const blockedByEvent = await checkEventBlock(parentBooking.facilityId, dateStr, parentBooking.startTime)

        if (operatingHours && !blockedByEvent) {
          let sessionPrice = 0
          if (selectedSide) {
            sessionPrice = resolveSidePriceForSlot(facility, selectedSide, parentBooking.startTime) ?? 0
          } else {
            sessionPrice = resolveSlotPrice(parentBooking.startTime, facility.pricingTiers) ?? 0
          }

          let sessionAmountPaid  = 0
          let sessionRemaining   = sessionPrice
          let sessionStatus      = BOOKING_STATUS.CONFIRMED
          let sessionPaymentMeth = parentBooking.paymentMethod

          if (isCash) {
            if (advanceRemaining >= sessionPrice) {
              sessionAmountPaid = sessionPrice
              sessionRemaining  = 0
              advanceRemaining -= sessionPrice
            } else if (advanceRemaining > 0) {
              sessionAmountPaid = advanceRemaining
              sessionRemaining  = sessionPrice - advanceRemaining
              advanceRemaining  = 0
            } else {
              sessionAmountPaid = 0
              sessionRemaining  = sessionPrice
            }
          } else {
            sessionAmountPaid = sessionPrice
            sessionRemaining  = 0
          }

          try {
            await Booking.create({
              centerId       : parentBooking.centerId,
              facilityId     : parentBooking.facilityId,
              memberId       : parentBooking.memberId,
              bookingType    : 'futsal_slot',
              date           : dateStr,
              startTime      : parentBooking.startTime,
              endTime        : parentBooking.endTime,
              parentBookingId,
              status         : sessionStatus,
              paymentMethod  : sessionPaymentMeth,
              amountPaid     : sessionAmountPaid,
              totalAmount    : sessionPrice,
              remainingAmount: sessionRemaining,
              sideId         : parentBooking.sideId  ?? null,
              sideLabel      : parentBooking.sideLabel ?? null,
              sideSnapshot   : parentBooking.sideSnapshot ?? null,
              notes          : `Session ${sessionIndex + 1} of recurring series`,
            })
            try {
  const { generateTicketQr } = await import('./ticketQr.service.js')
  const created = await Booking.findOne({ parentBookingId, date: dateStr })
  if (created) await generateTicketQr(created._id)
} catch { /* ok */ }
            generated.push(dateStr)
            sessionIndex++
          } catch { /* slot taken — skip */ }
        }
      }
    }
    currentDate.setDate(currentDate.getDate() + 1)
  }

  parentBooking.recurringConfig.slotsGenerated += generated.length
  await parentBooking.save()

  return { generatedSlots: generated.length, slots: generated }
}

// ─────────────────────────────────────────────────────────────────────────────
// PREVIEW RECURRING
// ─────────────────────────────────────────────────────────────────────────────

export const previewRecurringBooking = async (data) => {
  const {
    facilityId, centerId, memberId,
    endDate, startTime, daysOfWeek, sideId,
  } = data

  const startDate = data.startDate || data.date
  if (!startDate) throw new ApiError(400, 'Start date is required')
  if (!endDate)   throw new ApiError(400, 'End date is required')
  if (!Array.isArray(daysOfWeek) || daysOfWeek.length === 0) {
    throw new ApiError(400, 'Select at least one day of the week')
  }

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')
  if (facility.type !== FACILITY_TYPES.FUTSAL) {
    throw new ApiError(400, 'Recurring bookings only available for courts')
  }

  const center  = await Center.findById(centerId).lean()
  const endTime = calculateEndTime(startTime, facility.slotDurationMinutes)

  let selectedSide = null
  if (facility.sides && facility.sides.length > 0) {
    if (!sideId) throw new ApiError(400, 'Please select a side')
    selectedSide = facility.sides.find((s) => s._id.toString() === String(sideId))
    if (!selectedSide) throw new ApiError(400, 'Selected side not found')
  }

  const { resolveSidePriceForSlot } = await import('../facility/facility.service.js')

  const eligibleSessions = []
  const skippedSessions  = []

  let currentDate = new Date(startDate)
  const finalDate = new Date(endDate)

  while (currentDate <= finalDate) {
    const dateStr = currentDate.toISOString().split('T')[0]
    const dayName = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][currentDate.getDay()]

    if (daysOfWeek.includes(dayName)) {
      const operatingHours = resolveOperatingHours(center, facility, dateStr)
      const blockedByEvent = await checkEventBlock(facilityId, dateStr, startTime)

      let reason = null
      let price  = 0

      if (!operatingHours) {
        reason = 'closed'
      } else if (blockedByEvent) {
        reason = 'event'
      } else {
        try {
          assertSlotWithinOperatingHours(startTime, endTime, operatingHours)
        } catch {
          reason = 'outside_hours'
        }
      }

      if (!reason) {
        const conflict = await Booking.findOne({
          facilityId, date: dateStr, startTime,
          status: { $in: ACTIVE_BOOKING_STATUSES },
        }).lean()
        if (conflict) reason = 'booked'
      }

      if (!reason) {
        if (selectedSide) {
          const resolved = resolveSidePriceForSlot(facility, selectedSide, startTime)
          if (resolved === null || resolved === undefined) {
            reason = 'no_price'
          } else {
            price = resolved
          }
        } else {
          price = resolveSlotPrice(startTime, facility.pricingTiers)
        }
      }

      if (reason) {
        skippedSessions.push({ date: dateStr, reason })
      } else {
        eligibleSessions.push({ date: dateStr, price })
      }
    }

    currentDate.setDate(currentDate.getDate() + 1)
  }

  const subtotal        = eligibleSessions.reduce((sum, s) => sum + s.price, 0)
  const discountPercent = 10
  const discountAmount  = Math.round(subtotal * (discountPercent / 100))
  const finalAmount     = subtotal - discountAmount

  return {
    eligibleSessions,
    skippedSessions,
    totalEligible: eligibleSessions.length,
    totalSkipped : skippedSessions.length,
    subtotal,
    discountPercent,
    discountAmount,
    finalAmount,
    side         : selectedSide ? { _id: selectedSide._id, label: selectedSide.label } : null,
    startTime,
    endTime,
    startDate,
    endDate,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// RECURRING SESSIONS
// ─────────────────────────────────────────────────────────────────────────────

export const getRecurringSessions = async (parentId, centerId, requestingUser) => {
  const filter = { _id: parentId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const parent = await Booking.findOne(filter)
    .populate('facilityId', 'name type sport')
    .lean()
  if (!parent) throw new ApiError(404, 'Recurring booking not found')

  const sessions = await Booking.find({ parentBookingId: parentId })
    .sort({ date: 1, startTime: 1 })
    .lean()

  return { parent, sessions, totalSessions: sessions.length }
}

export const cancelRecurringSession = async (parentId, sessionId, centerId, requestingUser) => {
  const parentFilter = { _id: parentId, centerId, isRecurring: true }
  if (requestingUser.role === 'member') parentFilter.memberId = requestingUser._id

  const parent = await Booking.findOne(parentFilter)
  if (!parent) throw new ApiError(404, 'Recurring booking not found')

  const session = await Booking.findOne({
    _id            : sessionId,
    parentBookingId: parentId,
    centerId,
  })
  if (!session) throw new ApiError(404, 'Session not found in this recurring series')

  const cancellableStatuses = [
    BOOKING_STATUS.CONFIRMED,
    BOOKING_STATUS.PENDING,
    BOOKING_STATUS.PENDING_CASH,
    BOOKING_STATUS.PENDING_BANK_VERIFICATION,
  ]
  if (!cancellableStatuses.includes(session.status)) {
    throw new ApiError(400, `Cannot cancel session with status: ${session.status}`)
  }

  session.status             = BOOKING_STATUS.CANCELLED
  session.cancelledAt        = new Date()
  session.cancelledBy        = requestingUser._id
  session.cancellationReason = 'Individual session cancelled from recurring series'
  await session.save()

  try {
  const { invalidateTicketQr } = await import('./ticketQr.service.js')
  await invalidateTicketQr(booking._id)
} catch { /* ok */ }

  const waitlistTypes = ['futsal_slot', 'cardio_slot']
  if (waitlistTypes.includes(session.bookingType)) {
    const { handleSlotFreed } = await import('../waitlist/waitlist.service.js')
    handleSlotFreed({
      centerId  : session.centerId,
      facilityId: session.facilityId,
      date      : session.date,
      startTime : session.startTime,
      endTime   : session.endTime,
    }).catch((err) => console.warn('[Waitlist trigger] Failed:', err.message))
  }

  return session
}

export const cancelRecurringSeries = async (parentId, centerId, requestingUser, options = {}) => {
  const parentFilter = { _id: parentId, centerId, isRecurring: true }
  if (requestingUser.role === 'member') parentFilter.memberId = requestingUser._id

  const parent = await Booking.findOne(parentFilter)
  if (!parent) throw new ApiError(404, 'Recurring booking not found')

  const today = nepalTodayStr()

  const playedSessions = await Booking.countDocuments({
    parentBookingId: parentId,
    date           : { $lt: today },
    status         : { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.COMPLETED] },
  })

  const futureSessions = await Booking.find({
    parentBookingId: parentId,
    date           : { $gte: today },
    status         : { $in: ACTIVE_BOOKING_STATUSES },
  })

  const advancePaid     = parent.advancePaid || 0
  const totalAmount     = parent.totalAmount || 0
  const cancellationFee = playedSessions > 0 ? Math.round(totalAmount * 0.10) : 0
  const refundAmount    = Math.max(0, advancePaid - cancellationFee)

  parent.status             = BOOKING_STATUS.CANCELLED
  parent.cancelledAt        = new Date()
  parent.cancelledBy        = requestingUser._id
  parent.cancellationReason = options.reason ?? 'Recurring series cancelled'
  await parent.save()

  try {
  const { invalidateTicketQr } = await import('./ticketQr.service.js')
  await invalidateTicketQr(booking._id)
} catch { /* ok */ }

  await Booking.updateMany(
    {
      parentBookingId: parentId,
      date           : { $gte: today },
      status         : { $in: ACTIVE_BOOKING_STATUSES },
    },
    {
      status            : BOOKING_STATUS.CANCELLED,
      cancelledAt       : new Date(),
      cancelledBy       : requestingUser._id,
      cancellationReason: 'Parent recurring series cancelled',
    }
  )

  for (const session of futureSessions) {
    try {
      const { handleSlotFreed } = await import('../waitlist/waitlist.service.js')
      handleSlotFreed({
        centerId  : session.centerId,
        facilityId: session.facilityId,
        date      : session.date,
        startTime : session.startTime,
        endTime   : session.endTime,
      }).catch(() => {})
    } catch { /* ok */ }
  }

  return {
    parent,
    playedSessions,
    cancelledSessions: futureSessions.length,
    cancellationFee,
    advancePaid,
    refundAmount,
  }
}

export const getRecurringSeriesCancelPreview = async (parentId, centerId, requestingUser) => {
  const parentFilter = { _id: parentId, centerId, isRecurring: true }
  if (requestingUser.role === 'member') parentFilter.memberId = requestingUser._id

  const parent = await Booking.findOne(parentFilter).lean()
  if (!parent) throw new ApiError(404, 'Recurring booking not found')

  const today = nepalTodayStr()

  const playedSessions = await Booking.countDocuments({
    parentBookingId: parentId,
    date           : { $lt: today },
    status         : { $in: [BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.COMPLETED] },
  })

  const futureCount = await Booking.countDocuments({
    parentBookingId: parentId,
    date           : { $gte: today },
    status         : { $in: ACTIVE_BOOKING_STATUSES },
  })

  const advancePaid     = parent.advancePaid || 0
  const totalAmount     = parent.totalAmount || 0
  const cancellationFee = playedSessions > 0 ? Math.round(totalAmount * 0.10) : 0
  const refundAmount    = Math.max(0, advancePaid - cancellationFee)

  return {
    playedSessions,
    futureCount,
    advancePaid,
    cancellationFee,
    refundAmount,
    totalAmount,
    refundNote: playedSessions > 0
      ? `10% cancellation fee (Rs ${cancellationFee}) applies. Refund: Rs ${refundAmount}`
      : `Full refund of Rs ${advancePaid} — no sessions played yet`,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SWIMMING TICKET
// ─────────────────────────────────────────────────────────────────────────────

export const createSwimmingTicket = async (data, session) => {
  const {
    facilityId, centerId, memberId, date, paymentMethod,
    ticketCategory, studentIdNumber, numberOfPeople,
    groupLeaderName, groupLeaderPhone,
  } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found or inactive')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Invalid facility type for swimming booking')
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on this date')

  const startTime = operatingHours.open
  const endTime   = operatingHours.close

  const blockedByEvent = await checkEventBlock(facilityId, date, startTime)
  if (blockedByEvent) {
    throw new ApiError(409, `Pool is reserved for "${blockedByEvent.name}" on this date`)
  }

  const sessionCount = await Booking.countDocuments({
    facilityId, date,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })
  if (sessionCount >= facility.capacity) {
    throw new ApiError(409, 'This swimming session is fully booked')
  }

  const ticketTier = facility.ticketPricing?.find((t) => t.category === ticketCategory)
  if (!ticketTier) {
    throw new ApiError(400, `No pricing configured for category: ${ticketCategory}`)
  }

  const basePrice = ticketTier.price
  const people    = numberOfPeople || 1
  let groupBooking  = null
  let finalAmount   = basePrice * people

  if (people > 1) {
    const { discountPercent, discountAmount, finalAmount: discountedAmount } =
      calculateGroupDiscount(people, basePrice)

    groupBooking = {
      numberOfPeople  : people,
      basePrice,
      discountPercent,
      discountAmount,
      finalAmount     : discountedAmount,
      groupLeaderName : groupLeaderName || null,
      groupLeaderPhone: groupLeaderPhone || null,
    }
    finalAmount = discountedAmount
  }

  const holdHours      = calculateTentativeHoldHours(date, startTime, center)
  const tentativeUntil = holdHours > 0 ? new Date(Date.now() + holdHours * 60 * 60 * 1000) : null

  if (holdHours > 0) {
    const booking = await Booking.create([{
      centerId, facilityId, memberId,
      bookingType      : 'swimming_ticket',
      date, startTime, endTime,
      ticketCategory,
      studentIdNumber  : ticketCategory === 'student' ? studentIdNumber : null,
      studentIdVerified: false,
      groupBooking,
      status            : BOOKING_STATUS.TENTATIVE,
      paymentMethod,
      amountPaid        : 0,
      totalAmount       : finalAmount,
      remainingAmount   : finalAmount,
      tentativeExpiresAt: tentativeUntil,
    }], { session })

    return {
      booking: booking[0],
      amount : finalAmount,
      tentativeExpiresAt: tentativeUntil,
    }
  }

  const booking = await Booking.create([{
    centerId, facilityId, memberId,
    bookingType      : 'swimming_ticket',
    date, startTime, endTime,
    ticketCategory,
    studentIdNumber  : ticketCategory === 'student' ? studentIdNumber : null,
    studentIdVerified: false,
    groupBooking,
    status           : getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid       : 0,
    totalAmount      : finalAmount,
    remainingAmount  : finalAmount,
  }], { session })

  return { booking: booking[0], amount: finalAmount }
}

// ─────────────────────────────────────────────────────────────────────────────
// SWIMMING TRAINING
// ─────────────────────────────────────────────────────────────────────────────

export const createSwimmingTraining = async (data, session) => {
  const {
    facilityId, centerId, memberId,
    date, paymentMethod, sessionsPerWeek,
  } = data

  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')

  if (facility.type !== FACILITY_TYPES.SWIMMING) {
    throw new ApiError(400, 'Training packages only available for swimming')
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on this date')

  const startTime = operatingHours.open
  const endTime   = operatingHours.close

  const TRAINING_PRICE = 3500
  const DURATION_DAYS  = 30
  const expiryDate = new Date(
    new Date(date).getTime() + DURATION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString().split('T')[0]

  const booking = await Booking.create([{
    centerId, facilityId, memberId,
    bookingType: 'swimming_training',
    date, startTime, endTime,
    trainingPackage: {
      duration       : DURATION_DAYS,
      sessionsPerWeek: sessionsPerWeek || 3,
      expiryDate,
    },
    status         : getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid     : 0,
    totalAmount    : TRAINING_PRICE,
    remainingAmount: TRAINING_PRICE,
  }], { session })

  return { booking: booking[0], amount: TRAINING_PRICE }
}

// ─────────────────────────────────────────────────────────────────────────────
// MEMBERSHIP
// ─────────────────────────────────────────────────────────────────────────────

export const createMembership = async (data, session) => {
  const {
    centerId, memberId, facilityId,
    facilityTypes, duration, paymentMethod, bookingType,
  } = data

  const member = await User.findById(memberId)
  if (!member) throw new ApiError(404, 'Member not found')

  const center = await Center.findById(centerId)
  if (!center) throw new ApiError(404, 'Center not found')

  const PRICING = { gym: 2000, cardio: 1000, zumba: 1000 }

  const selectedTypes = Array.isArray(facilityTypes) ? facilityTypes : [facilityTypes]
  let baseAmount = 0
  for (const type of selectedTypes) {
    if (!PRICING[type]) throw new ApiError(400, `Invalid facility type: ${type}`)
    baseAmount += PRICING[type]
  }

  const days = duration || 30
  const months = days / 30
  let discount = 0
  if (days === 90) discount = 0.1
  if (days === 180) discount = 0.15
  if (days === 365) discount = 0.20

  const totalAmount = Math.round(baseAmount * months * (1 - discount))

  const startDate = nepalTodayStr()
  const expiryDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString().split('T')[0]

  const membershipStatus = 'pending'

  const membership = await Membership.create([{
    centerId, memberId,
    planId: new mongoose.Types.ObjectId(),
    planName: `${selectedTypes.map((t) => t.charAt(0).toUpperCase() + t.slice(1)).join(' + ')} Membership`,
    planType: days === 30 ? 'monthly' : days <= 90 ? 'quarterly' : 'yearly',
    facilityTypes: selectedTypes,
    startDate,
    expiryDate,
    status: membershipStatus,
    amountPaid: 0,
  }], { session })

  const booking = await Booking.create([{
    centerId, facilityId, memberId,
    bookingType,
    date: startDate,
    startTime: '00:00',
    endTime: '23:59',
    membershipId: membership[0]._id,
    membershipDuration: days,
    status: getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid: 0,
    totalAmount,
    remainingAmount: totalAmount,
  }], { session })

  return {
    booking: booking[0],
    membership: membership[0],
    amount: totalAmount,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DAY PASS
// ─────────────────────────────────────────────────────────────────────────────

export const createDayPass = async (data, session) => {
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

  const blockedByEvent = await checkEventBlock(facilityId, date)
  if (blockedByEvent) {
    throw new ApiError(409, `Facility is reserved for "${blockedByEvent.name}" on this date`)
  }

  const activeMembership = await getActiveMembership(memberId, centerId, facility.type)
  if (activeMembership) {
    throw new ApiError(400, 'You already have an active membership covering this facility')
  }

  const existingDayPass = await Booking.findOne({
    memberId, facilityId, date,
    bookingType: { $in: ['gym_daypass', 'cardio_daypass'] },
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })
  if (existingDayPass) {
    throw new ApiError(409, 'You already have a day pass for this facility on this date')
  }

  const center = await Center.findById(centerId).lean()
  const opHours = resolveOperatingHours(center, facility, date)
  if (!opHours) throw new ApiError(400, 'Center is closed on this date')

  const booking = await Booking.create([{
    centerId, facilityId, memberId, bookingType,
    date,
    startTime: opHours.open,
    endTime: opHours.close,
    status: getInitialStatus(paymentMethod),
    paymentMethod,
    amountPaid: 0,
    totalAmount: facility.dayPassPrice,
    remainingAmount: facility.dayPassPrice,
  }], { session })

  return { booking: booking[0], amount: facility.dayPassPrice }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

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
        throw new ApiError(400, 'Unsupported booking type: ' + bookingData.bookingType)
    }

    await mongoSession.commitTransaction()

    if (result.booking) {
  // Only notify on immediate CONFIRMED bookings (e.g., free games)
  // Tentative/pending: owner is notified when member confirms tentative,
  // OR when member uploads QR payment proof
  if (result.booking.status === BOOKING_STATUS.CONFIRMED) {
    notifyBookingConfirmed(result.booking._id).catch(() => {})
  }
}

    return result
  } catch (error) {
    await mongoSession.abortTransaction()

    if (error.code === 11000) {
      throw new ApiError(409, 'This slot was just booked by someone else. Please select another.')
    }
    throw error
  } finally {
    mongoSession.endSession()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CASH PAYMENT CONFIRMATION
// ─────────────────────────────────────────────────────────────────────────────
export const confirmPayment = async (bookingId, staffId) => {
  const booking = await Booking.findById(bookingId)
  if (!booking) throw new ApiError(404, 'Booking not found')

  const isPendingCash = booking.status === BOOKING_STATUS.PENDING_CASH
  const isConfirmedWithBalance =
    booking.status === BOOKING_STATUS.CONFIRMED &&
    (booking.remainingAmount ?? 0) > 0

  if (!isPendingCash && !isConfirmedWithBalance) {
    throw new ApiError(
      400,
      'Only pending cash bookings or confirmed bookings with remaining balance can be collected'
    )
  }

  const totalToCollect = booking.remainingAmount

  booking.status          = BOOKING_STATUS.CONFIRMED
  booking.amountPaid      = booking.totalAmount
  booking.remainingAmount = 0
  await booking.save()

  const payment = await Payment.create({
    centerId      : booking.centerId,
    memberId      : booking.memberId,
    referenceType : booking.membershipId ? 'membership' : 'booking',
    referenceId   : booking.membershipId || booking._id,
    method        : PAYMENT_METHODS.CASH,
    amount        : booking.totalAmount,
    amountReceived: totalToCollect + (booking.advancePaid || 0),
    status        : PAYMENT_STATUS.COMPLETED,
    confirmedBy   : staffId,
    confirmedAt   : new Date(),
  })

  booking.paymentId = payment._id
  await booking.save()

  if (booking.membershipId) {
    await Membership.findByIdAndUpdate(booking.membershipId, {
      status    : 'active',
      paymentId : payment._id,
      amountPaid: booking.totalAmount,
    })
  }

  if (
    isPendingCash &&
    booking.bookingType === 'futsal_slot' &&
    !booking.isRecurring
  ) {
    await trackFutsalGame(booking.centerId, booking.memberId, booking._id)
  }

  if (isPendingCash && booking.bookingType === 'futsal_recurring') {
    await generateRecurringSlots(booking._id)
  }

  // Generate QR if not already (for direct Collect Cash without prior confirm)
  try {
    const { generateTicketQr } = await import('./ticketQr.service.js')
    await generateTicketQr(booking._id)
  } catch (err) {
    console.warn('[TicketQR] Generation failed:', err.message)
  }

  // Send Payment Received / Thank You email
  try {
    const populatedBooking = await Booking.findById(booking._id)
      .populate('facilityId', 'name type sport')
      .populate('memberId', 'name email phone')
      .lean()

    const tenant = await Center.findById(booking.centerId).lean().catch(() => null)

    const { sendPaymentReceivedEmail } = await import('../../shared/email/email.service.js')

    if (populatedBooking.memberId?.email) {
      sendPaymentReceivedEmail({
        to        : populatedBooking.memberId.email,
        memberName: populatedBooking.memberId.name,
        booking   : populatedBooking,
        payment,
        tenant,
      }).catch((err) => console.warn('[Email] Payment received failed:', err.message))
    }
  } catch (err) {
    console.warn('[Email] confirmPayment notification failed:', err.message)
  }

  return { booking, payment }
}
// ─────────────────────────────────────────────────────────────────────────────
// ONLINE PAYMENT SUCCESS
// ─────────────────────────────────────────────────────────────────────────────

export const handleOnlinePaymentSuccess = async (bookingId, paymentId) => {
  const booking = await Booking.findById(bookingId)
  if (!booking) return

  booking.status = BOOKING_STATUS.CONFIRMED
  booking.amountPaid = booking.totalAmount
  booking.remainingAmount = 0
  booking.paymentId = paymentId
  await booking.save()

  try {
  const { generateTicketQr } = await import('./ticketQr.service.js')
  await generateTicketQr(booking._id)
} catch (err) {
  console.warn('[TicketQR] Generation failed:', err.message)
}

  if (booking.membershipId) {
    await Membership.findByIdAndUpdate(booking.membershipId, {
      status: 'active',
      paymentId,
      amountPaid: booking.totalAmount,
    })
  }

  if (booking.bookingType === 'futsal_slot' && !booking.isRecurring) {
    await trackFutsalGame(booking.centerId, booking.memberId, booking._id)
  }

  if (booking.bookingType === 'futsal_recurring') {
    await generateRecurringSlots(booking._id)
  }

  if (booking.bookingType === 'futsal_recurring') {
    try {
      const parentBooking = await Booking.findById(booking._id)
        .populate('facilityId', 'name type sport')
        .populate('memberId', 'name email')
        .lean()
      const sessions = await Booking.find({ parentBookingId: booking._id })
        .sort({ date: 1 })
        .lean()
      const tenant = await Center.findById(booking.centerId).lean().catch(() => null)

      const { sendRecurringBookingConfirmedEmail } = await import('../../shared/email/email.service.js')

      if (parentBooking.memberId?.email) {
        sendRecurringBookingConfirmedEmail({
          to           : parentBooking.memberId.email,
          memberName   : parentBooking.memberId.name,
          parentBooking,
          sessions,
          tenant,
        }).catch((err) => console.warn('[Email] Recurring confirmation failed:', err.message))
      }
    } catch (err) {
      console.warn('[Email] Recurring email prep failed:', err.message)
    }
  } else {
    notifyBookingConfirmed(booking._id).catch(() => {})
  }

  return booking
}

// ─────────────────────────────────────────────────────────────────────────────
// QUERIES
// ─────────────────────────────────────────────────────────────────────────────

export const getBookings = async (requestingUser, centerId, query) => {
  const filter = { centerId }

  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  if (query.status) filter.status = query.status
  if (query.bookingType) filter.bookingType = query.bookingType
  if (query.facilityId) filter.facilityId = query.facilityId
  if (query.date) filter.date = query.date

  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to) filter.date.$lte = query.to
  }

  if (!query.includeRecurring) {
    filter.parentBookingId = null
  }

  if (query.hasRemainingBalance === 'true') {
    filter.status = 'confirmed'
    filter.remainingAmount = { $gt: 0 }
  }

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type sport')
    .populate('memberId', 'name email phone')
    .populate('paymentId', 'method status amount')
    .skip(skip)
    .limit(limit)
    .sort({ date: -1, startTime: -1 })
    .lean()

  let walkInsAsBookings = []

  if (requestingUser.role !== 'member' && query.hasRemainingBalance !== 'true') {
    try {
      const { default: WalkIn } = await import('../walkin/walkin.model.js')
      const walkInFilter = { centerId }
      if (query.facilityId) walkInFilter.facilityId = query.facilityId
      if (query.date) walkInFilter.date = query.date
      if (query.from || query.to) {
        walkInFilter.date = {}
        if (query.from) walkInFilter.date.$gte = query.from
        if (query.to) walkInFilter.date.$lte = query.to
      }

      const walkIns = await WalkIn.find(walkInFilter)
        .populate('facilityId', 'name type sport')
        .populate('createdBy', 'name')
        .sort({ date: -1, startTime: -1 })
        .lean()

      walkInsAsBookings = walkIns.map((w) => ({
        _id: w._id,
        centerId: w.centerId,
        facilityId: w.facilityId,
        memberId: {
          _id: null,
          name: w.name + ' (Walk-in)',
          phone: w.phone,
          email: null,
        },
        bookingType: 'walkin',
        date: w.date,
        startTime: w.startTime,
        endTime: w.endTime,
        status: 'confirmed',
        paymentMethod: w.paymentMethod,
        amountPaid: w.amountPaid,
        totalAmount: w.amountPaid,
        remainingAmount: 0,
        isWalkIn: true,
        createdAt: w.createdAt,
        updatedAt: w.updatedAt,
      }))
    } catch (err) {
      console.warn('Walk-in merge skipped:', err.message)
    }
  }

  const combined = [...bookings, ...walkInsAsBookings].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1
    return a.startTime < b.startTime ? 1 : -1
  })

  return {
    bookings: combined,
    meta: {
      ...meta,
      total: meta.total + walkInsAsBookings.length,
    },
  }
}

export const getBookingById = async (bookingId, centerId, requestingUser) => {
  const filter = { _id: bookingId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const booking = await Booking.findOne(filter)
    .populate('facilityId', 'name type sport slotDurationMinutes cancellationHours timeTiers sides')
    .populate('memberId', 'name email phone qrCodeUrl dateOfBirth')
    .populate('paymentId', 'method status amount gatewayRef')
    .lean()

  if (!booking) throw new ApiError(404, 'Booking not found')
  return booking
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCELLATION
// ─────────────────────────────────────────────────────────────────────────────

export const cancelBooking = async (bookingId, centerId, requestingUser, reason, options = {}) => {
  const filter = { _id: bookingId, centerId }
  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  const booking = await Booking.findOne(filter)
  if (!booking) throw new ApiError(404, 'Booking not found')

  const cancellableStatuses = [
    BOOKING_STATUS.TENTATIVE,
    BOOKING_STATUS.CONFIRMED,
    BOOKING_STATUS.PENDING,
    BOOKING_STATUS.PENDING_CASH,
    BOOKING_STATUS.PENDING_BANK_VERIFICATION,
  ]

  if (!cancellableStatuses.includes(booking.status)) {
    throw new ApiError(400, `Cannot cancel a booking with status: ${booking.status}`)
  }

  const slotBased = ['futsal_slot','cardio_slot','swimming_ticket','swimming_training','gym_daypass','cardio_daypass']
  const isMemberCancel = requestingUser.role === 'member'
  const wasTentative   = booking.status === BOOKING_STATUS.TENTATIVE

  if (isMemberCancel && slotBased.includes(booking.bookingType)) {
    const center = await Center.findById(centerId).lean()
    const withinCutoff = isWithinCancellationCutoff(booking, center)

    if (withinCutoff && !options.isEmergency) {
      throw new ApiError(400, JSON.stringify({
        code              : 'WITHIN_CUTOFF',
        cutoffMinutes     : getCancellationCutoffMinutes(center),
        centerPhone       : center?.bookingPolicy?.contactForCancellation?.phone ?? center?.phone,
        centerWhatsApp    : center?.bookingPolicy?.contactForCancellation?.whatsapp,
      }))
    }
  }

  booking.status             = BOOKING_STATUS.CANCELLED
  booking.cancelledAt        = new Date()
  booking.cancelledBy        = requestingUser._id
  booking.cancellationReason = reason ?? 'Cancelled by user'

  if (options.isEmergency) {
    booking.emergencyCancel = {
      isEmergency: true,
      reason     : options.emergencyReason ?? reason ?? 'Emergency cancellation',
    }
  }

  await booking.save()

  try {
  const { invalidateTicketQr } = await import('./ticketQr.service.js')
  await invalidateTicketQr(booking._id)
} catch { /* ok */ }

  if (booking.membershipId) {
    await Membership.findByIdAndUpdate(booking.membershipId, { status: 'cancelled' })
  }

  if (booking.bookingType === 'futsal_recurring') {
    const today = nepalTodayStr()
    await Booking.updateMany(
      {
        parentBookingId: booking._id,
        date: { $gte: today },
        status: { $in: ACTIVE_BOOKING_STATUSES },
      },
      {
        status            : BOOKING_STATUS.CANCELLED,
        cancelledAt       : new Date(),
        cancelledBy       : requestingUser._id,
        cancellationReason: 'Parent recurring booking cancelled',
      }
    )
  }

  if (isMemberCancel && slotBased.includes(booking.bookingType) && !wasTentative) {
    const scoreEvent = options.isEmergency
      ? 'CANCELLED_EMERGENCY'
      : classifyCancellationTiming(booking)
    adjustScore(booking.memberId, scoreEvent).catch(() => {})
  }

  const waitlistTypes = ['futsal_slot', 'cardio_slot']
  if (waitlistTypes.includes(booking.bookingType)) {
    const { handleSlotFreed } = await import('../waitlist/waitlist.service.js')
    handleSlotFreed({
      centerId  : booking.centerId,
      facilityId: booking.facilityId,
      date      : booking.date,
      startTime : booking.startTime,
      endTime   : booking.endTime,
    }).catch((err) => console.warn('[Waitlist trigger] Failed:', err.message))
  }

  notifyBookingCancelled(booking).catch(() => {})

  return booking
}

// ─────────────────────────────────────────────────────────────────────────────
// RESCHEDULE
// ─────────────────────────────────────────────────────────────────────────────

export const rescheduleBooking = async (bookingId, centerId, requestingUser, { newDate, newStartTime }) => {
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
      throw new ApiError(400, 'Rescheduling not allowed this close to the slot')
    }
  }

  const center = await Center.findById(centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, newDate)
  if (!operatingHours) throw new ApiError(400, 'Center is closed on the new date')

  const newEndTime = calculateEndTime(newStartTime, facility.slotDurationMinutes)
  assertSlotWithinOperatingHours(newStartTime, newEndTime, operatingHours)

  const blockedByEvent = await checkEventBlock(booking.facilityId, newDate, newStartTime)
  if (blockedByEvent) {
    throw new ApiError(409, `Facility reserved for "${blockedByEvent.name}" on the new date`)
  }

  const slotConflict = await Booking.findOne({
    facilityId: booking.facilityId,
    date: newDate,
    startTime: newStartTime,
    status: { $in: ACTIVE_BOOKING_STATUSES },
    _id: { $ne: bookingId },
  })
  if (slotConflict) throw new ApiError(409, 'The new slot is already booked')

  const oldDate      = booking.date
  const oldStartTime = booking.startTime
  const oldEndTime   = booking.endTime

  booking.rescheduledFrom.push({
    fromDate: oldDate,
    fromStartTime: oldStartTime,
    fromEndTime: oldEndTime,
    rescheduledBy: requestingUser._id,
  })

  booking.date = newDate
  booking.startTime = newStartTime
  booking.endTime = newEndTime
  booking.rescheduleCount += 1
  await booking.save()

  const waitlistTypes = ['futsal_slot', 'cardio_slot']
  if (waitlistTypes.includes(booking.bookingType)) {
    const { handleSlotFreed } = await import('../waitlist/waitlist.service.js')
    handleSlotFreed({
      centerId  : booking.centerId,
      facilityId: booking.facilityId,
      date      : oldDate,
      startTime : oldStartTime,
      endTime   : oldEndTime,
    }).catch((err) => console.warn('[Waitlist trigger] Failed:', err.message))
  }

  return booking
}

// ─────────────────────────────────────────────────────────────────────────────
// BLOCK SLOT
// ─────────────────────────────────────────────────────────────────────────────

export const blockSlot = async ({ facilityId, centerId, date, startTime, endTime, notes }, staffId) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId })
  if (!facility) throw new ApiError(404, 'Facility not found')

  const existingBlock = await Booking.findOne({
    facilityId, date, startTime,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  })

  if (existingBlock) {
    throw new ApiError(409, 'Slot is already occupied or blocked')
  }

  const booking = await Booking.create({
    centerId, facilityId,
    memberId: staffId,
    bookingType: 'blocked',
    date, startTime, endTime,
    status: BOOKING_STATUS.CONFIRMED,
    notes: notes ?? 'Maintenance block',
    amountPaid: 0,
    totalAmount: 0,
  })

  return booking
}

// ─────────────────────────────────────────────────────────────────────────────
// PENDING CASH
// ─────────────────────────────────────────────────────────────────────────────

export const getPendingCashBookings = async (centerId, query) => {
  const filter = {
    centerId,
    paymentMethod: PAYMENT_METHODS.CASH,
    $or: [
      { status: BOOKING_STATUS.PENDING_CASH },
      {
        parentBookingId: { $ne: null },
        status         : BOOKING_STATUS.CONFIRMED,
        remainingAmount: { $gt: 0 },
      },
    ],
  }

  const totalCount = await Booking.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const bookings = await Booking.find(filter)
    .populate('facilityId', 'name type sport')
    .populate('memberId', 'name email phone')
    .populate({
      path  : 'parentBookingId',
      select: 'recurringConfig totalAmount startTime endTime',
    })
    .skip(skip)
    .limit(limit)
    .sort({ date: 1, startTime: 1 })
    .lean()

  return { bookings, meta }
}

// ─────────────────────────────────────────────────────────────────────────────
// AVAILABLE SLOTS
// ─────────────────────────────────────────────────────────────────────────────

export const getAvailableSlots = async (facilityId, date) => {
  const facility = await Facility.findById(facilityId).lean()
  if (!facility) throw new ApiError(404, 'Facility not found')

  const center = await Center.findById(facility.centerId).lean()
  const operatingHours = resolveOperatingHours(center, facility, date)

  if (!operatingHours) {
    return {
      slots: [],
      facility: { name: facility.name, type: facility.type },
      blockedByEvent: null,
      closedReason: 'Center is closed on this date',
    }
  }

  let fullDayEvent = null
  const timeRangeEvents = []

  try {
    const { default: Event } = await import('../event/event.model.js')
    if (Event) {
      const events = await Event.find({
        facilityId,
        status: { $in: ['scheduled', 'ongoing'] },
        startDate: { $lte: date },
        endDate: { $gte: date },
      }).lean()

      for (const ev of events) {
        if (ev.blockType === 'full_day') {
          fullDayEvent = ev
          break
        }
        if (ev.blockType === 'time_range') {
          timeRangeEvents.push(ev)
        }
      }
    }
  } catch (err) {
    console.warn('[getAvailableSlots] Event check skipped:', err.message)
  }

  if (fullDayEvent) {
    return {
      slots: [],
      facility: { name: facility.name, type: facility.type },
      blockedByEvent: {
        name: fullDayEvent.name,
        description: fullDayEvent.description,
        blockType: 'full_day',
        startDate: fullDayEvent.startDate,
        endDate: fullDayEvent.endDate,
        organizer: fullDayEvent.organizer,
        contactPhone: fullDayEvent.contactPhone,
        registrationFee: fullDayEvent.registrationFee,
        registrationLink: fullDayEvent.registrationLink,
        posterImage: fullDayEvent.posterImage,
      },
    }
  }

  const [allBookings, allWalkIns] = await Promise.all([
    Booking.find({
  facilityId,
  date,
  status: { $in: ACTIVE_BOOKING_STATUSES },
}).select('startTime status').lean(),

    (async () => {
      try {
        const { default: WalkIn } = await import('../walkin/walkin.model.js')
        return WalkIn.find({ facilityId, date }).select('startTime').lean()
      } catch {
        return []
      }
    })(),
  ])

  const tentativeTimes = new Set(
  allBookings
    .filter((b) => b.status === BOOKING_STATUS.TENTATIVE)
    .map((b) => b.startTime)
)

const heldTimes = new Set(
  allBookings
    .filter((b) => [
      BOOKING_STATUS.PENDING_CASH,
      BOOKING_STATUS.PENDING,
      BOOKING_STATUS.PENDING_BANK_VERIFICATION,
    ].includes(b.status))
    .map((b) => b.startTime)
)

const confirmedTimes = new Set([
  ...allBookings
    .filter((b) => b.status === BOOKING_STATUS.CONFIRMED)
    .map((b) => b.startTime),
  ...allWalkIns.map((w) => w.startTime),
])

  const todayStr           = nepalTodayStr()
  const isToday            = date === todayStr
  const currentMinutesNow  = nepalCurrentMinutes()

  const slots = []
  let currentTime = timeToMinutes(operatingHours.open)
  const closeTime = timeToMinutes(operatingHours.close)

  while (currentTime + facility.slotDurationMinutes <= closeTime) {
    const startTime = minutesToTime(currentTime)
    const endTime = minutesToTime(currentTime + facility.slotDurationMinutes)

    let available = true
    let reason = null

    if (isToday && currentTime <= currentMinutesNow) {
      available = false
      reason = 'past'
    }

    if (available) {
  if (confirmedTimes.has(startTime)) {
    available = false
    reason = 'booked'
  } else if (heldTimes.has(startTime)) {
    available = false
    reason = 'held'
  } else if (tentativeTimes.has(startTime)) {
    available = false
    reason = 'tentative'
  }
}

    if (available && timeRangeEvents.length > 0) {
      for (const ev of timeRangeEvents) {
        const eventStart = timeToMinutes(ev.startTime)
        const eventEnd = timeToMinutes(ev.endTime)
        if (currentTime >= eventStart && currentTime < eventEnd) {
          available = false
          reason = 'event'
          break
        }
      }
    }

    const price = resolveSlotPrice(startTime, facility.pricingTiers)

    slots.push({ startTime, endTime, available, reason, price })
    currentTime += facility.slotDurationMinutes
  }

  const blockedByEvent = timeRangeEvents.length > 0
    ? {
        name: timeRangeEvents[0].name,
        description: timeRangeEvents[0].description,
        blockType: 'time_range',
        startTime: timeRangeEvents[0].startTime,
        endTime: timeRangeEvents[0].endTime,
        organizer: timeRangeEvents[0].organizer,
        contactPhone: timeRangeEvents[0].contactPhone,
        registrationFee: timeRangeEvents[0].registrationFee,
        registrationLink: timeRangeEvents[0].registrationLink,
        posterImage: timeRangeEvents[0].posterImage,
      }
    : null

  return {
    slots,
    facility: { name: facility.name, type: facility.type },
    blockedByEvent,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRM BOOKING ONLY
// ─────────────────────────────────────────────────────────────────────────────

export const confirmBookingOnly = async (bookingId, staffId) => {
  const booking = await Booking.findById(bookingId)
    .populate('facilityId', 'name')
    .populate('memberId',   'name email phone')

  if (!booking) throw new ApiError(404, 'Booking not found')

  if (booking.status !== BOOKING_STATUS.PENDING_CASH) {
    throw new ApiError(
      400,
      `Cannot confirm a booking with status: ${booking.status}`
    )
  }

  booking.status          = BOOKING_STATUS.CONFIRMED
  booking.amountPaid      = booking.advancePaid || 0
  booking.remainingAmount = booking.totalAmount - (booking.advancePaid || 0)
  await booking.save()

  if (booking.membershipId) {
    await Membership.findByIdAndUpdate(booking.membershipId, {
      status: 'active',
    })
  }

  if (booking.bookingType === 'futsal_recurring') {
    await generateRecurringSlots(booking._id)
  }

  // Generate QR immediately — pay-after-play culture (Nepal)
  try {
    const { generateTicketQr } = await import('./ticketQr.service.js')
    await generateTicketQr(booking._id)
  } catch (err) {
    console.warn('[TicketQR] Generation failed:', err.message)
  }

  const tenant = await Center.findById(booking.centerId).lean().catch(() => null)

  // Send confirmation email WITH QR (member can enter and pay at counter)
  if (booking.bookingType === 'futsal_recurring') {
    try {
      const parentBooking = await Booking.findById(booking._id)
        .populate('facilityId', 'name type sport')
        .populate('memberId', 'name email')
        .lean()
      const sessions = await Booking.find({ parentBookingId: booking._id })
        .sort({ date: 1 })
        .lean()

      const { sendRecurringBookingConfirmedEmail } = await import('../../shared/email/email.service.js')

      if (parentBooking.memberId?.email) {
        sendRecurringBookingConfirmedEmail({
          to           : parentBooking.memberId.email,
          memberName   : parentBooking.memberId.name,
          parentBooking,
          sessions,
          tenant,
        }).catch((err) => console.warn('[Email] Recurring confirmation failed:', err.message))
      }
    } catch (err) {
      console.warn('[Email] Recurring email prep failed:', err.message)
    }
  } else {
    try {
      const populatedBooking = await Booking.findById(booking._id)
        .populate('facilityId', 'name type sport')
        .populate('memberId', 'name email phone')
        .lean()

      const { sendBookingConfirmationEmail } = await import('../../shared/email/email.service.js')

      if (populatedBooking.memberId?.email) {
        sendBookingConfirmationEmail({
          to        : populatedBooking.memberId.email,
          memberName: populatedBooking.memberId.name,
          booking   : populatedBooking,
          tenant,
        }).catch((err) => console.warn('[Email] Confirmation email failed:', err.message))
      }
    } catch (err) {
      console.warn('[Email] confirmBookingOnly notification failed:', err.message)
    }
  }

  return { booking }
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRM TENTATIVE
// ─────────────────────────────────────────────────────────────────────────────

export const confirmTentativeBooking = async (bookingId, memberId) => {
  const booking = await Booking.findOne({ _id: bookingId, memberId })
  if (!booking) throw new ApiError(404, 'Booking not found')

  if (booking.status !== BOOKING_STATUS.TENTATIVE) {
    throw new ApiError(400, `Cannot confirm a booking with status: ${booking.status}`)
  }

  if (booking.tentativeExpiresAt && booking.tentativeExpiresAt < new Date()) {
    throw new ApiError(410, 'This tentative booking has expired')
  }

  booking.tentativeExpiresAt = null
  booking.confirmedAt        = new Date()

  if (booking.paymentMethod === PAYMENT_METHODS.CASH) {
    booking.status = BOOKING_STATUS.PENDING_CASH
    await booking.save()
    notifyOwnerOfNewBooking(booking._id).catch(() => {})
    return { booking, requiresPayment: false }
  }

  booking.status = getInitialStatus(booking.paymentMethod)
  await booking.save()

  return {
    booking,
    requiresPayment: true,
    paymentMethod  : booking.paymentMethod,
    amount         : booking.totalAmount,
  }
}