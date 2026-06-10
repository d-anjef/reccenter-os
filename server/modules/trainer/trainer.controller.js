import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as trainerService from './trainer.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const getTrainers = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await trainerService.getTrainers(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Trainers retrieved', result))
})

export const getTrainerById = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const trainer = await trainerService.getTrainerById(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Trainer retrieved', trainer))
})

export const updateTrainer = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const trainer = await trainerService.updateTrainer(req.params.id, centerId, req.body)
  res.status(200).json(new ApiResponse(200, 'Trainer updated', trainer))
})

export const assignTrainerToFacility = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await trainerService.assignTrainerToFacility(
    req.params.id, centerId, req.body.facilityId
  )
  res.status(200).json(new ApiResponse(200, 'Trainer assigned', result))
})

export const deactivateTrainer = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await trainerService.deactivateTrainer(req.params.id, centerId)
  res.status(200).json(new ApiResponse(200, 'Trainer deactivated', result))
})

// ─── Aliases ──────────────────────────────────────────────────────────────────
export const getTrainer    = getTrainerById
export const assignTrainer = assignTrainerToFacility