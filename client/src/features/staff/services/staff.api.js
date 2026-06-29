import axiosInstance from '../../../services/axiosInstance'

// ─── Bookings ────────────────────────────────────────────────
export const getTodayBookingsApi = (dateOrParams) => {
  const params = (dateOrParams && typeof dateOrParams === 'object')
    ? { ...dateOrParams, limit: 100 }
    : { date: dateOrParams, limit: 100 }

  return axiosInstance.get('/bookings', { params })
}

export const getPendingCashApi = (params) =>
  axiosInstance.get('/bookings/pending-cash', { params })

export const confirmCashPaymentApi = (bookingId) =>
   axiosInstance.post(`/bookings/${bookingId}/confirm-payment`)

export const confirmBookingOnlyApi = (bookingId) =>
  axiosInstance.post(`/bookings/${bookingId}/confirm-booking`)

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

// ─── Facilities (for check-in facility picker) ───────────────
export const getFacilitiesApi = () =>
  axiosInstance.get('/facilities')

// ─── Attendance ──────────────────────────────────────────────
export const qrCheckInApi = (qrPayload, facilityId, bookingId = null) =>
  axiosInstance.post('/attendance/qr-checkin', {
    qrPayload,
    facilityId,
    bookingId,
  })

export const manualCheckInApi = (searchQuery, facilityId) =>
  axiosInstance.post('/attendance/manual-checkin', {
    searchQuery,
    facilityId,
  })

export const checkOutApi = (attendanceId) =>
  axiosInstance.patch(`/attendance/${attendanceId}/checkout`)

export const getAttendanceApi = (params) =>
  axiosInstance.get('/attendance', { params })

export const getFacilityOccupancyApi = (facilityId) =>
  axiosInstance.get(`/attendance/occupancy/${facilityId}`)

export const getPaymentDueApi = (params = {}) =>
  axiosInstance.get('/bookings', {
    params: { hasRemainingBalance: 'true', ...params },
  })

  export const setMemberReliabilityTierApi = (memberId, tier) =>
  axiosInstance.patch(`/users/${memberId}/reliability-tier`, { tier })