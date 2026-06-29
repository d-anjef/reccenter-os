import crypto   from 'crypto'
import TeamConfirmation from './teamConfirmation.model.js'
import Booking          from '../booking/booking.model.js'
import ApiError         from '../../utils/ApiError.js'

const hashIp = (ip) => {
  if (!ip) return null
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16)
}

const RESPONSE_WINDOW_HOURS = 12

export const createOrGetConfirmation = async ({ bookingId, captainId, centerId, targetCount }) => {
  const booking = await Booking.findOne({ _id: bookingId, memberId: captainId, centerId })
  if (!booking) throw new ApiError(404, 'Booking not found')

  if (!['futsal_slot'].includes(booking.bookingType)) {
    throw new ApiError(400, 'Team confirmation only available for futsal bookings')
  }

  const slotMoment = new Date(`${booking.date}T${booking.startTime}:00`)
  if (slotMoment < new Date()) {
    throw new ApiError(400, 'Cannot create confirmation for past slots')
  }

  const existing = await TeamConfirmation.findOne({ bookingId })
  if (existing) {
    return existing
  }

  const expiresAt = new Date(Math.min(
    slotMoment.getTime(),
    Date.now() + RESPONSE_WINDOW_HOURS * 60 * 60 * 1000,
  ))

  const created = await TeamConfirmation.create({
    bookingId,
    centerId,
    captainId,
    targetCount: targetCount ?? 10,
    expiresAt,
  })

  return created
}

export const getPublicConfirmation = async (shareToken) => {
  const confirmation = await TeamConfirmation.findOne({ shareToken, isActive: true })
    .populate({
      path  : 'bookingId',
      select: 'date startTime endTime facilityId status',
      populate: { path: 'facilityId', select: 'name type' },
    })
    .populate('captainId', 'name')
    .lean()

  if (!confirmation) throw new ApiError(404, 'Confirmation link not found')

  if (confirmation.expiresAt && confirmation.expiresAt < new Date()) {
    throw new ApiError(410, 'This confirmation link has expired')
  }

  return {
    shareToken : confirmation.shareToken,
    booking    : confirmation.bookingId,
    captain    : { name: confirmation.captainId?.name ?? 'Captain' },
    targetCount: confirmation.targetCount,
    responses  : confirmation.responses.map((r) => ({
      name      : r.name,
      status    : r.status,
      respondedAt: r.respondedAt,
    })),
    expiresAt  : confirmation.expiresAt,
    counts: {
      yes  : confirmation.responses.filter((r) => r.status === 'yes').length,
      no   : confirmation.responses.filter((r) => r.status === 'no').length,
      maybe: confirmation.responses.filter((r) => r.status === 'maybe').length,
    },
  }
}

export const submitPublicResponse = async ({ shareToken, name, phone, status, ip }) => {
  const confirmation = await TeamConfirmation.findOne({ shareToken, isActive: true })
  if (!confirmation) throw new ApiError(404, 'Confirmation link not found')

  if (confirmation.expiresAt && confirmation.expiresAt < new Date()) {
    throw new ApiError(410, 'This confirmation link has expired')
  }

  if (!name || name.trim().length < 2) {
    throw new ApiError(400, 'Name is required')
  }
  if (!['yes', 'no', 'maybe'].includes(status)) {
    throw new ApiError(400, 'Invalid response')
  }

  const cleanName = name.trim().slice(0, 60)
  const ipHash    = hashIp(ip)

  const existingByName = confirmation.responses.find(
    (r) => r.name.toLowerCase() === cleanName.toLowerCase()
  )

  if (existingByName) {
    existingByName.status      = status
    existingByName.respondedAt = new Date()
    if (phone) existingByName.phone = phone.trim().slice(0, 20)
  } else {
    confirmation.responses.push({
      name      : cleanName,
      phone     : phone?.trim().slice(0, 20) ?? null,
      status,
      ipHash,
    })
  }

  await confirmation.save()

  return {
    counts: {
      yes  : confirmation.responses.filter((r) => r.status === 'yes').length,
      no   : confirmation.responses.filter((r) => r.status === 'no').length,
      maybe: confirmation.responses.filter((r) => r.status === 'maybe').length,
    },
    respondedAs: cleanName,
  }
}

export const getCaptainConfirmation = async ({ bookingId, captainId }) => {
  const confirmation = await TeamConfirmation.findOne({ bookingId, captainId })
    .populate({
      path  : 'bookingId',
      select: 'date startTime endTime facilityId status',
      populate: { path: 'facilityId', select: 'name type' },
    })
    .lean()

  if (!confirmation) return null

  return {
    _id        : confirmation._id,
    shareToken : confirmation.shareToken,
    booking    : confirmation.bookingId,
    targetCount: confirmation.targetCount,
    responses  : confirmation.responses,
    expiresAt  : confirmation.expiresAt,
    counts: {
      yes  : confirmation.responses.filter((r) => r.status === 'yes').length,
      no   : confirmation.responses.filter((r) => r.status === 'no').length,
      maybe: confirmation.responses.filter((r) => r.status === 'maybe').length,
    },
  }
}

export const removeResponse = async ({ confirmationId, captainId, responseId }) => {
  const confirmation = await TeamConfirmation.findOne({ _id: confirmationId, captainId })
  if (!confirmation) throw new ApiError(404, 'Confirmation not found')

  confirmation.responses = confirmation.responses.filter(
    (r) => String(r._id) !== String(responseId)
  )
  await confirmation.save()
  return confirmation
}

export const deactivateConfirmation = async ({ confirmationId, captainId }) => {
  const confirmation = await TeamConfirmation.findOne({ _id: confirmationId, captainId })
  if (!confirmation) throw new ApiError(404, 'Confirmation not found')

  confirmation.isActive = false
  await confirmation.save()
  return confirmation
}