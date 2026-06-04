import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse from '../../utils/ApiResponse.js'
import ApiError from '../../utils/ApiError.js'
import * as eventService from './event.service.js'
import { uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'

const resolveCenterId = (req) => req.tenant?._id ?? req.user?.centerId

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(
    { ...req.body, centerId: resolveCenterId(req) },
    req.user._id
  )
  res.status(201).json(new ApiResponse(201, 'Event created', event))
})

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(
    req.params.id,
    resolveCenterId(req),
    req.body
  )
  res.status(200).json(new ApiResponse(200, 'Event updated', event))
})

export const cancelEvent = asyncHandler(async (req, res) => {
  const event = await eventService.cancelEvent(
    req.params.id,
    resolveCenterId(req),
    req.body.reason
  )
  res.status(200).json(new ApiResponse(200, 'Event cancelled', event))
})

export const getEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getEvents(resolveCenterId(req), req.query)
  res.status(200).json(new ApiResponse(200, 'Events retrieved', result))
})

export const getEvent = asyncHandler(async (req, res) => {
  const event = await eventService.getEventById(req.params.id, resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, 'Event retrieved', event))
})

export const getPublicEvents = asyncHandler(async (req, res) => {
  const events = await eventService.getPublicUpcomingEvents(resolveCenterId(req))
  res.status(200).json(new ApiResponse(200, 'Upcoming events', events))
})

export const uploadEventPoster = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Poster image is required')

  const result = await uploadBufferToCloudinary(req.file.buffer, 'event-posters', {
    public_id: 'event_' + Date.now(),
    overwrite: true,
  })

  res.status(200).json(new ApiResponse(200, 'Poster uploaded', { url: result.secure_url }))
})