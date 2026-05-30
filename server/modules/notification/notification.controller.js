import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import * as notificationService from './notification.service.js'

export const getNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.getNotifications(req.user._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Notifications retrieved', result))
})

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id)
  res.status(200).json(new ApiResponse(200, 'Marked as read', notification))
})

export const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id)
  res.status(200).json(new ApiResponse(200, result.message, null))
})