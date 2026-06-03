import axiosInstance from '../../../services/axiosInstance'

// ─── Bookings ────────────────────────────────────────────────
export const getTodayBookingsApi = (date) =>
  axiosInstance.get('/bookings', { params: { date, limit: 100 } })

export const getPendingCashApi = (params) =>
  axiosInstance.get('/bookings/pending-cash', { params })

export const confirmCashPaymentApi = (bookingId) =>
  axiosInstance.post(`/bookings/${bookingId}/confirm-payment`)

// ─── Members ─────────────────────────────────────────────────
export const getMembersApi = (params) =>
  axiosInstance.get('/users', { params })

export const getMemberByIdApi = (id) =>
  axiosInstance.get(`/users/lookup/${id}`)

export const getPendingApprovalsApi = (params) =>
  axiosInstance.get('/users/pending-approvals', { params })

export const approveMemberApi = (memberId) =>
  axiosInstance.patch(`/auth/members/${memberId}/approve`)

export const rejectMemberApi = (memberId, reason) =>
  axiosInstance.patch(`/auth/members/${memberId}/reject`, { reason })

// ─── Attendance ──────────────────────────────────────────────
export const checkInMemberApi = (memberId, bookingId = null) =>
  axiosInstance.post('/attendance/check-in', { memberId, bookingId })

export const checkOutMemberApi = (attendanceId) =>
  axiosInstance.post(`/attendance/${attendanceId}/check-out`)

export const getTodayAttendanceApi = () =>
  axiosInstance.get('/attendance/today')