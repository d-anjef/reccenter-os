import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as trainerService from './trainer.service.js'

export const getTrainers = asyncHandler(async (req, res) => {
  const result = await trainerService.getTrainers(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Trainers retrieved', result))
})

export const getTrainer = asyncHandler(async (req, res) => {
  const trainer = await trainerService.getTrainerById(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, 'Trainer retrieved', trainer))
})

export const updateTrainer = asyncHandler(async (req, res) => {
  const trainer = await trainerService.updateTrainer(req.params.id, req.tenant._id, req.body)
  res.status(200).json(new ApiResponse(200, 'Trainer updated', trainer))
})

export const assignTrainer = asyncHandler(async (req, res) => {
  const result = await trainerService.assignTrainerToFacility(req.params.id, req.tenant._id, req.body.facilityId)
  res.status(200).json(new ApiResponse(200, result.message, null))
})

export const deactivateTrainer = asyncHandler(async (req, res) => {
  const result = await trainerService.deactivateTrainer(req.params.id, req.tenant._id)
  res.status(200).json(new ApiResponse(200, result.message, null))
})