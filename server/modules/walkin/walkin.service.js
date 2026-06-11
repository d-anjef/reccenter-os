import WalkIn    from './walkin.model.js'
import Booking   from '../booking/booking.model.js'
import Facility  from '../facility/facility.model.js'
import Attendance from '../attendance/attendance.model.js'
import ApiError  from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { generateAndUploadQR } from '../../shared/qr/qr.service.js'
import { ACTIVE_BOOKING_STATUSES } from '../../constants/paymentStatus.js'

export const createWalkIn = async ({
  centerId, facilityId, staffId,
  name, phone, date, startTime, endTime,
  paymentMethod, amountPaid,
}) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')

  // ⭐ Prevent walk-in clashing with existing futsal booking on same slot
  if (facility.type === 'futsal') {
    const conflict = await Booking.findOne({
      facilityId,
      date,
      startTime,
      status: { $in: ACTIVE_BOOKING_STATUSES },
    })
    if (conflict) {
      throw new ApiError(409, 'This slot is already booked')
    }

    // Also check existing walk-in on same slot
    const walkInConflict = await WalkIn.findOne({
      facilityId, date, startTime,
    })
    if (walkInConflict) {
      throw new ApiError(409, 'A walk-in already exists for this slot')
    }
  }

  const walkin = await WalkIn.create({
    centerId,
    facilityId,
    createdBy: staffId,
    name,
    phone,
    date,
    startTime,
    endTime,
    paymentMethod,
    amountPaid,
  })

  // Generate session QR (non-critical)
  try {
    const qrPayload = JSON.stringify({
      walkinId : walkin._id,
      centerId,
      type     : 'walkin_session',
      expiresAt: date + 'T' + endTime + ':00',
    })

    const qrUrl = await generateAndUploadQR(
      qrPayload,
      'walkin-qr/' + centerId + '/' + walkin._id
    )
    walkin.sessionQrUrl = qrUrl
    await walkin.save()
  } catch { /* non-critical */ }

  // Auto-mark attendance (non-critical)
  try {
    await Attendance.create({
      centerId,
      memberId   : staffId,
      facilityId,
      method     : 'walkin',
      markedBy   : staffId,
      checkInTime: new Date(),
    })
  } catch { /* non-critical */ }

  return walkin
}

export const getWalkIns = async (centerId, query) => {
  const filter = { centerId }
  if (query.date) filter.date = query.date

  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to)   filter.date.$lte = query.to
  }

  const totalCount            = await WalkIn.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const walkIns = await WalkIn.find(filter)
    .populate('facilityId', 'name type')
    .populate('createdBy',  'name')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  return { walkIns, meta }
}

export const getWalkInRevenue = async (centerId, { from, to }) => {
  const filter = { centerId }

  if (from || to) {
    filter.date = {}
    if (from) filter.date.$gte = from
    if (to)   filter.date.$lte = to
  }

  const walkIns = await WalkIn.find(filter).lean()

  const totalRevenue = walkIns.reduce((sum, w) => sum + (w.amountPaid ?? 0), 0)
  const totalCount   = walkIns.length

  const revenueByMethod = walkIns.reduce((acc, w) => {
    acc[w.paymentMethod] = (acc[w.paymentMethod] ?? 0) + (w.amountPaid ?? 0)
    return acc
  }, {})

  return { totalRevenue, totalCount, revenueByMethod }
}