import axiosInstance from '../../../services/axiosInstance'

export const createBookingApi = (data) =>
  axiosInstance.post('/bookings', data)

export const getBookingsApi = (params) =>
  axiosInstance.get('/bookings', { params })

export const getBookingApi = (id) =>
  axiosInstance.get('/bookings/' + id)


export const cancelBookingApi = (id, payload = {}) =>
  axiosInstance.patch('/bookings/' + id + '/cancel', payload)

export const rescheduleBookingApi = (id, data) =>
  axiosInstance.patch('/bookings/' + id + '/reschedule', data)

export const getPendingCashApi = (params) =>
  axiosInstance.get('/bookings/pending-cash', { params })

export const getAvailableSlotsApi = (facilityId, date) =>
  axiosInstance.get('/bookings/available-slots', { params: { facilityId, date } })

export const getLoyaltyStatusApi = () =>
  axiosInstance.get('/bookings/loyalty')

export const confirmCashPaymentApi = (bookingId) =>
  axiosInstance.post(`/bookings/${bookingId}/confirm-payment`)

export const confirmTentativeBookingApi = (bookingId) =>
  axiosInstance.post(`/bookings/${bookingId}/confirm-tentative`)


export const emergencyCancelBookingApi = (bookingId, emergencyReason) =>
  axiosInstance.patch(`/bookings/${bookingId}/cancel`, {
    isEmergency: true,
    emergencyReason,
    reason: 'Emergency cancellation',
  })