// server/modules/notification/notification.controller.js
// Problem: route uses getNotifications but controller exports getMyNotifications
// Fix: add getNotifications as alias + fix req.user._id vs req.user.userId

import * as notifService from './notification.service.js'

// Used by notification.routes.js
export async function getNotifications(req, res, next) {
  try {
    const { page, limit } = req.query
    const userId = req.user._id || req.user.userId
    const data = await notifService.getMyNotifications(userId, {
      page:  parseInt(page)  || 1,
      limit: parseInt(limit) || 20,
    })
    // NotificationContext expects: data.notifications + data.unreadCount
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

// Alias for any direct calls
export const getMyNotifications = getNotifications

export async function getUnreadCount(req, res, next) {
  try {
    const userId = req.user._id || req.user.userId
    const count  = await notifService.getUnreadCount(userId)
    res.json({ success: true, count })
  } catch (err) {
    next(err)
  }
}

export async function markAsRead(req, res, next) {
  try {
    const userId = req.user._id || req.user.userId
    const notif  = await notifService.markAsRead(userId, req.params.id)
    res.json({ success: true, data: notif })
  } catch (err) {
    next(err)
  }
}

export async function markAllAsRead(req, res, next) {
  try {
    const userId = req.user._id || req.user.userId
    await notifService.markAllAsRead(userId)
    res.json({ success: true, message: 'All notifications marked as read.' })
  } catch (err) {
    next(err)
  }
}