import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as ratingService from './rating.service.js'

export const submitRating = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body
  const result = await ratingService.submitRating({ centerId: req.tenant._id, memberId: req.user._id, bookingId, rating, comment })
  res.status(201).json(new ApiResponse(201, 'Rating submitted', result))
})

export const getRatings = asyncHandler(async (req, res) => {
  const result = await ratingService.getRatings(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Ratings retrieved', result))
})

export const respondToRating = asyncHandler(async (req, res) => {
  const result = await ratingService.respondToRating(req.params.id, req.tenant._id, req.body.response)
  res.status(200).json(new ApiResponse(200, 'Response added', result))
})