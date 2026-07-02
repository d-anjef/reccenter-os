import crypto from 'crypto'
import QRCode from 'qrcode'
import Booking from './booking.model.js'
import ApiError from '../../utils/ApiError.js'
import { BOOKING_STATUS } from '../../constants/paymentStatus.js'

const QR_ELIGIBLE_TYPES = [
  'futsal_slot',
  'cardio_slot',
  'swimming_ticket',
  'gym_daypass',
  'cardio_daypass',
  'zumba_enrollment',
]

const NEPAL_OFFSET_MINUTES = 5 * 60 + 45
const nepalNow = () => new Date(new Date().getTime() + NEPAL_OFFSET_MINUTES * 60 * 1000)
const nepalTodayStr = () => nepalNow().toISOString().split('T')[0]

export const isQrEligible = (booking) => {
  if (!booking) return false
  if (!QR_ELIGIBLE_TYPES.includes(booking.bookingType)) return false
  return true
}

export const generateTicketQr = async (bookingId) => {
  const booking = await Booking.findById(bookingId)
  if (!booking) throw new ApiError(404, 'Booking not found')

  if (!isQrEligible(booking)) return null
  if (booking.status !== BOOKING_STATUS.CONFIRMED) return null
  if (booking.ticketQr?.uuid) return booking.ticketQr

  const uuid = crypto.randomBytes(16).toString('hex')

  booking.ticketQr = {
    uuid,
    generatedAt: new Date(),
    scannedAt  : null,
    scannedBy  : null,
  }
  await booking.save()

  return booking.ticketQr
}

export const generateQrImageDataUrl = async (uuid) => {
  if (!uuid) return null
  try {
    return await QRCode.toDataURL(uuid, {
      errorCorrectionLevel: 'H',
      margin              : 2,
      width               : 300,
      color               : {
        dark : '#0a0a0a',
        light: '#ffffff',
      },
    })
  } catch (err) {
    console.warn('[TicketQR] Image generation failed:', err.message)
    return null
  }
}

// Upload QR to Cloudinary (email-safe URL, not base64)
export const generateQrImageUrl = async (uuid, bookingId) => {
  if (!uuid) return null
  try {
    const buffer = await QRCode.toBuffer(uuid, {
      errorCorrectionLevel: 'H',
      margin              : 2,
      width               : 400,
      color               : {
        dark : '#0a0a0a',
        light: '#ffffff',
      },
    })

    const { uploadBufferToCloudinary } = await import('../../middleware/upload.middleware.js')
    const result = await uploadBufferToCloudinary(buffer, 'ticket-qr', {
      public_id: `ticket_${bookingId}_${uuid.slice(0, 8)}`,
      format   : 'png',
    })

    return result?.secure_url ?? null
  } catch (err) {
    console.warn('[TicketQR] Cloudinary upload failed:', err.message)
    return null
  }
}

export const invalidateTicketQr = async (bookingId) => {
  const booking = await Booking.findById(bookingId)
  if (!booking?.ticketQr?.uuid) return

  if (booking.ticketQr.scannedAt) return

  booking.ticketQr = {
    uuid       : null,
    generatedAt: null,
    scannedAt  : null,
    scannedBy  : null,
  }
  await booking.save()
}

export const scanTicketQr = async ({ uuid, staffId, centerId }) => {
  if (!uuid) throw new ApiError(400, 'QR code is empty')

  const booking = await Booking.findOne({ 'ticketQr.uuid': uuid, centerId })
    .populate('memberId', 'name email phone profilePhoto')
    .populate('facilityId', 'name type sport')

  if (!booking) {
    throw new ApiError(404, 'Invalid ticket — QR not recognized')
  }

  if (booking.status !== BOOKING_STATUS.CONFIRMED) {
    throw new ApiError(400, `Ticket status is ${booking.status} — cannot check in`)
  }

  if (booking.ticketQr.scannedAt) {
    const usedAt   = new Date(booking.ticketQr.scannedAt).toLocaleString('en-GB')
    const scannedBy = booking.ticketQr.scannedBy
    throw new ApiError(409, JSON.stringify({
      code       : 'ALREADY_USED',
      message    : 'Ticket already used',
      scannedAt  : booking.ticketQr.scannedAt,
      usedAtLabel: usedAt,
      memberName : booking.memberId?.name,
      scannedBy,
    }))
  }

  const today = nepalTodayStr()
  if (booking.date < today) {
    throw new ApiError(410, 'This ticket has expired (booking date is in the past)')
  }
  if (booking.date > today) {
    throw new ApiError(400, `This ticket is for ${booking.date}. Come back on that day.`)
  }

  booking.ticketQr.scannedAt = new Date()
  booking.ticketQr.scannedBy = staffId
  await booking.save()

  try {
    const { default: Attendance } = await import('../attendance/attendance.model.js')
    await Attendance.create({
      bookingId : booking._id,
      memberId  : booking.memberId._id,
      facilityId: booking.facilityId._id,
      centerId  : booking.centerId,
      checkedInBy: staffId,
      checkedInAt: new Date(),
      method    : 'qr_ticket',
    })
  } catch (err) {
    console.warn('[TicketQR] Attendance record failed:', err.message)
  }

  return {
    booking,
    member  : booking.memberId,
    facility: booking.facilityId,
    checkedInAt: booking.ticketQr.scannedAt,
  }
}