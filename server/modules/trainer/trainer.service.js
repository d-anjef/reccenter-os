import User      from '../user/user.model.js'
import Facility  from '../facility/facility.model.js'
import ApiError  from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { ROLES } from '../../constants/roles.js'

export const getTrainers = async (centerId, query) => {
  const filter = { centerId, role: ROLES.STAFF, isActive: true }

  if (query.facilityType) {
    filter.facilityScope = query.facilityType
  }

  if (query.search) {
    filter.$or = [
      { name : { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ]
  }

  const totalCount            = await User.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const trainers = await User.find(filter)
    .select('-password -refreshTokenHash -twoFactor')
    .skip(skip)
    .limit(limit)
    .sort({ name: 1 })
    .lean()

  return { trainers, meta }
}

export const getTrainerById = async (trainerId, centerId) => {
  const trainer = await User.findOne({
    _id     : trainerId,
    centerId,
    role    : ROLES.STAFF,
    isActive: true,
  })
    .select('-password -refreshTokenHash -twoFactor')
    .lean()

  if (!trainer) throw new ApiError(404, 'Trainer not found')
  return trainer
}

export const updateTrainer = async (trainerId, centerId, updates) => {
  const allowedUpdates = ['name', 'phone', 'profilePhoto', 'facilityScope', 'isActive']

  const filteredUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => allowedUpdates.includes(key))
  )

  const trainer = await User.findOneAndUpdate(
    { _id: trainerId, centerId, role: ROLES.STAFF },
    filteredUpdates,
    { new: true }
  ).select('-password -refreshTokenHash -twoFactor')

  if (!trainer) throw new ApiError(404, 'Trainer not found')
  return trainer
}

export const assignTrainerToFacility = async (trainerId, centerId, facilityId) => {
  const [trainer, facility] = await Promise.all([
    User.findOne({ _id: trainerId, centerId, role: ROLES.STAFF }),
    Facility.findOne({ _id: facilityId, centerId }),
  ])

  if (!trainer)  throw new ApiError(404, 'Trainer not found')
  if (!facility) throw new ApiError(404, 'Facility not found')

  // Add facility type to trainer's scope
  if (!trainer.facilityScope.includes(facility.type)) {
    trainer.facilityScope.push(facility.type)
    await trainer.save()
  }

  // Set as default instructor on facility
  await Facility.findByIdAndUpdate(facilityId, {
    defaultInstructorId: trainerId,
  })

  return { message: 'Trainer assigned to ' + facility.name + ' successfully' }
}

export const deactivateTrainer = async (trainerId, centerId) => {
  const trainer = await User.findOne({
    _id     : trainerId,
    centerId,
    role    : ROLES.STAFF,
  })

  if (!trainer) throw new ApiError(404, 'Trainer not found')

  trainer.isActive = false
  await trainer.save()

  return { message: 'Trainer deactivated successfully' }
}