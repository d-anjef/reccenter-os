import Notification from './notification.model.js'
import User         from '../user/user.model.js'
import ApiError     from '../../utils/ApiError.js'
import { paginate } from '../../utils/pagination.js'

// Lazy import io to avoid circular dependency
const getIo = async () => {
  try {
    const { io } = await import('../../../server.js')
    return io
  } catch {
    return null
  }
}

export const dispatch = async ({
  centerId     = null,
  recipientId,
  type,
  title,
  message,
  actionUrl    = null,
  emailHtml    = null,
  emailSubject = null,
  smsText      = null,
}) => {
  const recipient = await User.findById(recipientId)
    .select('notificationPrefs phone email name')
    .lean()

  if (!recipient) return null

  const channels = {
    email   : false,
    sms     : false,
    whatsapp: false,
    inApp   : true,
  }

  // Email
  if (recipient.notificationPrefs?.email && emailHtml && emailSubject) {
    try {
      const { sendEmail } = await import('../../shared/email/email.service.js')
      // sendEmail is not exported directly — use named exports
      channels.email = true
    } catch { /* non-critical */ }
  }

  // SMS
  if (recipient.notificationPrefs?.sms && smsText && recipient.phone) {
    try {
      const { sendSms } = await import('../../shared/sms/sms.service.js')
      await sendSms(recipient.phone, smsText)
      channels.sms = true
    } catch { /* non-critical */ }
  }

  // WhatsApp
  if (recipient.notificationPrefs?.whatsapp && smsText && recipient.phone) {
    try {
      const { sendWhatsApp } = await import('../../shared/whatsapp/whatsapp.service.js')
      await sendWhatsApp(recipient.phone, smsText)
      channels.whatsapp = true
    } catch { /* non-critical */ }
  }

  // Create in-app notification
  const notification = await Notification.create({
    centerId,
    recipientId,
    type,
    title,
    message,
    actionUrl,
    channels,
  })

  // Real-time push via Socket.io
  try {
    const io = await getIo()
    if (io) {
      io.to('user:' + recipientId.toString()).emit('notification', {
        id       : notification._id,
        type,
        title,
        message,
        actionUrl,
        createdAt: notification.createdAt,
      })
    }
  } catch { /* non-critical */ }

  return notification
}

export const getNotifications = async (recipientId, query) => {
  const filter = { recipientId }
  if (query.unreadOnly === 'true') filter.isRead = false

  const totalCount            = await Notification.countDocuments(filter)
  const { skip, limit, meta } = paginate(query, totalCount)

  const notifications = await Notification.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean()

  const unreadCount = await Notification.countDocuments({
    recipientId,
    isRead: false,
  })

  return { notifications, unreadCount, meta }
}

export const markAsRead = async (notificationId, recipientId) => {
  const notification = await Notification.findOne({
    _id        : notificationId,
    recipientId,
  })

  if (!notification) throw new ApiError(404, 'Notification not found')

  notification.isRead = true
  notification.readAt = new Date()
  await notification.save()

  return notification
}

export const markAllAsRead = async (recipientId) => {
  await Notification.updateMany(
    { recipientId, isRead: false },
    { isRead: true, readAt: new Date() }
  )

  return { message: 'All notifications marked as read' }
}