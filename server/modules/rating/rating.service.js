import Rating   from './rating.model.js'
import Booking  from '../booking/booking.model.js'
import ApiError from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'
import { BOOKING_STATUS } from '../../constants/paymentStatus.js'

export const submitRating = async ({
  centerId, memberId, bookingId, rating, comment,
}) => {
  // Verify booking belongs to member and is completed
  const booking = await Booking.findOne({
    _id     : bookingId,
    memberId,
    centerId,
    status  : BOOKING_STATUS.COMPLETED,
  }).lean()

  if (!booking) {
    throw new ApiError(
      404,
      'Completed booking not found. You can only rate completed sessions.'
    )
  }

  const existing = await Rating.findOne({ bookingId })
  if (existing) {
    throw new ApiError(409, 'You have already submitted a rating for this booking')
  }

  const newRating = await Rating.create({
    centerId,
    facilityId: booking.facilityId,
    memberId,
    bookingId,
    rating,
    comment   : comment ?? '',
    isPublic  : true,
  })

  return newRating
}

export const getRatings = async (centerId, query) => {
  const filter = { centerId }
  if (query.facilityId)         filter.facilityId = query.facilityId
  if (query.publicOnly === 'true') filter.isPublic = true

  const totalCount            = await Rating.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const ratings = await Rating.find(filter)
    .populate('memberId',   'name profilePhoto')
    .populate('facilityId', 'name type')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  const avgResult = await Rating.aggregate([
    { $match: filter },
    { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } },
  ])

  const averageRating = avgResult[0]?.avg?.toFixed(1) ?? null
  const totalRatings  = avgResult[0]?.total ?? 0

  // Distribution breakdown
  const distribution = await Rating.aggregate([
    { $match: filter },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ])

  return { ratings, meta, averageRating, totalRatings, distribution }
}

export const respondToRating = async (ratingId, centerId, response) => {
  const rating = await Rating.findOne({ _id: ratingId, centerId })
  if (!rating) throw new ApiError(404, 'Rating not found')

  if (rating.ownerResponse) {
    throw new ApiError(400, 'You have already responded to this rating')
  }

  rating.ownerResponse    = response
  rating.ownerRespondedAt = new Date()
  await rating.save()

  return rating
}

export const getPublicRatings = async (centerId) => {
  const ratings = await Rating.find({ centerId, isPublic: true })
    .populate('memberId',   'name profilePhoto')
    .populate('facilityId', 'name type')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean()

  const avgResult = await Rating.aggregate([
    { $match: { centerId, isPublic: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } },
  ])

  return {
    ratings,
    averageRating: avgResult[0]?.avg?.toFixed(1) ?? null,
    totalRatings : avgResult[0]?.total ?? 0,
  }
}