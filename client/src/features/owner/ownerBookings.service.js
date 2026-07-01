import axiosInstance from '../../services/axiosInstance'

export const ownerBookingsService = {
  // Dashboard summary
  getSummary: () =>
    axiosInstance.get('/bookings/owner/summary'),

  // All bookings with filters
  getAll: (params = {}) =>
    axiosInstance.get('/bookings/owner/all', { params }),

  // Calendar view
  getCalendar: (params = {}) =>
    axiosInstance.get('/bookings/owner/calendar', { params }),

  // Cancellation audit
  getCancellations: (params = {}) =>
    axiosInstance.get('/bookings/owner/cancellations', { params }),

  // Per-member history
  getMemberHistory: (memberId, params = {}) =>
    axiosInstance.get(`/bookings/owner/member/${memberId}`, { params }),
}