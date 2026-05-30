import Attendance   from './attendance.model.js'
import Booking      from '../booking/booking.model.js'
import Membership   from '../membership/membership.model.js'
import Facility     from '../facility/facility.model.js'
import User         from '../user/user.model.js'
import ApiError     from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { BOOKING_STATUS }  from '../../constants/paymentStatus.js'
import { FACILITY_TYPES }  from '../../constants/facilityTypes.js'

const getCurrentOccupancy = async (facilityId) =>
  Attendance.countDocuments({ facilityId, isCheckedOut: false })

const resolveAccessType = async (memberId, centerId, facilityId, facility) => {
  const today   = new Date().toISOString().split('T')[0]
  const now     = new Date()
  const timeNow = now.getHours().toString().padStart(2, '0') +
    ':' + now.getMinutes().toString().padStart(2, '0')

  // Active membership
  const membership = await Membership.findOne({
    memberId,
    centerId,
    facilityTypes: facility.type,
    status       : 'active',
    startDate    : { $lte: today },
    expiryDate   : { $gte: today },
  }).lean()

  if (membership) return { type: 'membership', ref: membership }

  // Active time-slot booking
  const booking = await Booking.findOne({
    memberId,
    facilityId,
    date     : today,
    status   : BOOKING_STATUS.CONFIRMED,
    startTime: { $lte: timeNow },
    endTime  : { $gte: timeNow },
  }).lean()

  if (booking) return { type: 'booking', ref: booking }

  // Day pass
  const dayPass = await Booking.findOne({
    memberId,
    facilityId,
    date       : today,
    bookingType: { $in: ['gym_daypass', 'cardio_daypass'] },
    status     : BOOKING_STATUS.CONFIRMED,
  }).lean()

  if (dayPass) return { type: 'daypass', ref: dayPass }

  return null
}

export const qrCheckIn = async ({ qrPayload, centerId, staffId }) => {
  let parsed
  try {
    parsed = JSON.parse(qrPayload)
  } catch {
    throw new ApiError(400, 'Invalid QR code format')
  }

  const { userId, centerId: qrCenterId, type } = parsed

  if (type !== 'member_checkin') {
    throw new ApiError(400, 'Invalid QR code type')
  }

  if (qrCenterId !== centerId.toString()) {
    throw new ApiError(403, 'QR code is not valid for this center')
  }

  const member = await User.findOne({
    _id     : userId,
    centerId,
    isActive: true,
  }).lean()

  if (!member) throw new ApiError(404, 'Member not found or inactive')

  return { member }
}

export const processCheckIn = async ({
  memberId, centerId, facilityId, staffId, method, bookingId,
}) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId, isActive: true })
  if (!facility) throw new ApiError(404, 'Facility not found')

  const today     = new Date().toISOString().split('T')[0]

  // For slot-based facilities: verify booking exists
  const slotBasedTypes = [FACILITY_TYPES.FUTSAL, FACILITY_TYPES.CARDIO]

  if (slotBasedTypes.includes(facility.type) && bookingId) {
    const booking = await Booking.findOne({
      _id      : bookingId,
      memberId,
      facilityId,
      status   : BOOKING_STATUS.CONFIRMED,
    })
    if (!booking) throw new ApiError(404, 'No active booking found for check-in')
  }

  // Capacity enforcement for Gym, Cardio, Swimming
  const capacityTypes = [FACILITY_TYPES.GYM, FACILITY_TYPES.CARDIO, FACILITY_TYPES.SWIMMING]

  if (capacityTypes.includes(facility.type)) {
    const currentOccupancy = await getCurrentOccupancy(facilityId)
    if (currentOccupancy >= facility.capacity) {
      throw new ApiError(
        409,
        facility.name + ' is currently at full capacity (' +
        facility.capacity + '). Please wait.'
      )
    }

    const access = await resolveAccessType(memberId, centerId, facilityId, facility)
    if (!access) {
      throw new ApiError(
        403,
        'No valid membership, booking, or day pass found. Please purchase access first.'
      )
    }
  }

  // Swimming: verify ticket + mark as used
  if (facility.type === FACILITY_TYPES.SWIMMING) {
    const ticket = await Booking.findOne({
      memberId,
      facilityId,
      date       : today,
      bookingType: 'swimming_ticket',
      status     : BOOKING_STATUS.CONFIRMED,
    })

    if (!ticket) throw new ApiError(403, 'No valid swimming ticket found for today')
    await Booking.findByIdAndUpdate(ticket._id, { status: BOOKING_STATUS.COMPLETED })
  }

  // Prevent duplicate check-in for capacity facilities
  if (capacityTypes.includes(facility.type)) {
    const startOfDay = new Date()
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay   = new Date()
    endOfDay.setHours(23, 59, 59, 999)

    const alreadyCheckedIn = await Attendance.findOne({
      memberId,
      facilityId,
      isCheckedOut: false,
      checkInTime : { $gte: startOfDay, $lte: endOfDay },
    })

    if (alreadyCheckedIn) {
      throw new ApiError(409, 'Member is already checked in to this facility')
    }
  }

  const attendance = await Attendance.create({
    centerId,
    memberId,
    facilityId,
    bookingId : bookingId ?? null,
    method,
    markedBy  : staffId,
    checkInTime: new Date(),
  })

  return Attendance.findById(attendance._id)
    .populate('memberId',   'name email phone qrCodeUrl')
    .populate('facilityId', 'name type')
    .lean()
}

export const manualCheckIn = async ({
  searchQuery, centerId, facilityId, staffId,
}) => {
  const member = await User.findOne({
    centerId,
    isActive: true,
    $or     : [
      { name : { $regex: searchQuery, $options: 'i' } },
      { phone: searchQuery },
      { email: searchQuery },
    ],
  }).lean()

  if (!member) throw new ApiError(404, 'Member not found')

  return processCheckIn({
    memberId  : member._id,
    centerId,
    facilityId,
    staffId,
    method    : 'manual',
  })
}

export const checkOut = async ({ attendanceId, centerId, staffId }) => {
  const attendance = await Attendance.findOne({ _id: attendanceId, centerId })
  if (!attendance) throw new ApiError(404, 'Attendance record not found')

  if (attendance.isCheckedOut) {
    throw new ApiError(400, 'Member has already checked out')
  }

  attendance.isCheckedOut  = true
  attendance.checkOutTime  = new Date()
  await attendance.save()

  return attendance
}

export const verifyStudentId = async ({ bookingId, centerId, staffId }) => {
  const booking = await Booking.findOne({
    _id           : bookingId,
    centerId,
    bookingType   : 'swimming_ticket',
    ticketCategory: 'student',
  })

  if (!booking) throw new ApiError(404, 'Student swimming booking not found')

  booking.studentIdVerified = true
  await booking.save()

  return { message: 'Student ID verified successfully' }
}

export const getAttendance = async (requestingUser, centerId, query) => {
  const filter = { centerId }

  if (requestingUser.role === 'member') filter.memberId = requestingUser._id

  if (query.facilityId) filter.facilityId = query.facilityId
  if (query.memberId)   filter.memberId   = query.memberId

  if (query.date) {
    const startOfDay = new Date(query.date + 'T00:00:00.000Z')
    const endOfDay   = new Date(query.date + 'T23:59:59.999Z')
    filter.checkInTime = { $gte: startOfDay, $lte: endOfDay }
  }

  const totalCount            = await Attendance.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const attendance = await Attendance.find(filter)
    .populate('memberId',   'name email phone')
    .populate('facilityId', 'name type')
    .populate('markedBy',   'name')
    .skip(skip)
    .limit(limit)
    .sort({ checkInTime: -1 })
    .lean()

  return { attendance, meta }
}

export const getFacilityOccupancy = async (facilityId, centerId) => {
  const facility = await Facility.findOne({ _id: facilityId, centerId }).lean()
  if (!facility) throw new ApiError(404, 'Facility not found')

  const currentCount = await getCurrentOccupancy(facilityId)

  return {
    facilityId,
    facilityName    : facility.name,
    currentOccupancy: currentCount,
    capacity        : facility.capacity,
    availableSpots  : Math.max(0, facility.capacity - currentCount),
    isFull          : currentCount >= facility.capacity,
  }
}