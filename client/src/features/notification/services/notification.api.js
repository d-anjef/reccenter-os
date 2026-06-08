// client/src/features/notification/services/notification.api.js
import axiosInstance from '../../../services/axiosInstance'

export const notificationApi = {
  getAll: async (params) => {
    const { data } = await axiosInstance.get('/notifications', { params })
    return data
  },
  getUnreadCount: async () => {
    const { data } = await axiosInstance.get('/notifications/unread-count')
    return data.count
  },
  markAsRead: async (id) => {
    const { data } = await axiosInstance.patch(`/notifications/${id}/read`)
    return data
  },
  markAllAsRead: async () => {
    const { data } = await axiosInstance.patch('/notifications/read-all')
    return data
  },
}