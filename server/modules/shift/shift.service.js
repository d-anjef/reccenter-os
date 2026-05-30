import Shift    from './shift.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'

export const createShift = async (centerId, {
  staffId, date, startTime, endTime, facilityScope,
}) => {
  // Check for overlapping shift
  const overlapping = await Shift.findOne({
    staffId,
    date,
    status   : { $in: ['scheduled', 'active'] },
    startTime: { $lt: endTime },
    endTime  : { $gt: startTime },
  })

  if (overlapping) {
    throw new ApiError(
      409,
      'Staff already has a shift overlapping this time on ' + date
    )
  }

  const shift = await Shift.create({
    centerId,
    staffId,
    date,
    startTime,
    endTime,
    facilityScope: facilityScope ?? [],
  })

  return shift
}

export const getShifts = async (centerId, query) => {
  const filter = { centerId }
  if (query.date)    filter.date    = query.date
  if (query.staffId) filter.staffId = query.staffId
  if (query.status)  filter.status  = query.status

  if (query.from || query.to) {
    filter.date = {}
    if (query.from) filter.date.$gte = query.from
    if (query.to)   filter.date.$lte = query.to
  }

  const totalCount            = await Shift.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const shifts = await Shift.find(filter)
    .populate('staffId', 'name email facilityScope')
    .skip(skip)
    .limit(limit)
    .sort({ date: -1, startTime: 1 })
    .lean()

  return { shifts, meta }
}

export const clockIn = async (shiftId, staffId, centerId) => {
  const shift = await Shift.findOne({
    _id    : shiftId,
    staffId,
    centerId,
    status : 'scheduled',
  })

  if (!shift) throw new ApiError(404, 'Scheduled shift not found')

  // Verify we are within shift time window (±30 min)
  const now        = new Date()
  const today      = now.toISOString().split('T')[0]
  const shiftStart = new Date(shift.date + 'T' + shift.startTime + ':00')
  const minutesDiff = (now - shiftStart) / (1000 * 60)

  if (shift.date !== today) {
    throw new ApiError(400, 'Can only clock in on the shift date')
  }

  if (minutesDiff < -30) {
    throw new ApiError(400, 'Too early to clock in. Shift starts at ' + shift.startTime)
  }

  if (minutesDiff > 60) {
    throw new ApiError(400, 'Shift start window has passed')
  }

  shift.status      = 'active'
  shift.clockedInAt = new Date()
  await shift.save()

  return shift
}

export const clockOut = async (shiftId, staffId, centerId) => {
  const shift = await Shift.findOne({
    _id    : shiftId,
    staffId,
    centerId,
    status : 'active',
  })

  if (!shift) throw new ApiError(404, 'Active shift not found')

  shift.status       = 'completed'
  shift.clockedOutAt = new Date()
  await shift.save()

  return shift
}

export const isStaffOnDuty = async (staffId, centerId) => {
  const now     = new Date()
  const today   = now.toISOString().split('T')[0]
  const timeNow = now.getHours().toString().padStart(2, '0') +
    ':' + now.getMinutes().toString().padStart(2, '0')

  const shift = await Shift.findOne({
    staffId,
    centerId,
    date     : today,
    startTime: { $lte: timeNow },
    endTime  : { $gte: timeNow },
    status   : 'active',
  }).lean()

  return !!shift
}