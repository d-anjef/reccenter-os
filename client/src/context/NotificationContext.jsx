import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { io }        from 'socket.io-client'
import { useAuth }   from './AuthContext'
import axiosInstance from '../services/axiosInstance'

const NotificationContext = createContext(null)

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:5000'

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated }         = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount]     = useState(0)

  // ── Fetch initial notifications ─────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return

    const fetchNotifications = async () => {
      try {
        const response = await axiosInstance.get('/notifications?limit=20')
        setNotifications(response.data.data.notifications ?? [])
        setUnreadCount(response.data.data.unreadCount    ?? 0)
      } catch {
        // Non-critical
      }
    }

    fetchNotifications()
  }, [isAuthenticated])

  // ── Socket.io real-time ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated || !user?._id) return

    const socket = io(SOCKET_URL, {
      query          : { userId: user._id },
      withCredentials: true,
    })

    socket.on('notification', (newNotification) => {
      setNotifications((prev) => [newNotification, ...prev])
      setUnreadCount((prev) => prev + 1)
    })

    return () => socket.disconnect()
  }, [isAuthenticated, user?._id])

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await axiosInstance.patch('/notifications/' + notificationId + '/read')
      setNotifications((prev) =>
        prev.map((n) => n._id === notificationId ? { ...n, isRead: true } : n)
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
      // Non-critical
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      await axiosInstance.patch('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch {
      // Non-critical
    }
  }, [])

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAsRead, markAllAsRead }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used inside NotificationProvider')
  return context
}