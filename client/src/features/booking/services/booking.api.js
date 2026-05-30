import axiosInstance from '../../../services/axiosInstance'

export const createBookingApi = (data) =>
  axiosInstance.post('/bookings', data)

export const getBookingsApi = (params) =>
  axiosInstance.get('/bookings', { params })

export const getBookingApi = (id) =>
  axiosInstance.get('/bookings/' + id)

export const cancelBookingApi = (id, reason) =>
  axiosInstance.patch('/bookings/' + id + '/cancel', { reason })

export const rescheduleBookingApi = (id, data) =>
  axiosInstance.patch('/bookings/' + id + '/reschedule', data)

export const getPendingCashApi = (params) =>
  axiosInstance.get('/bookings/pending-cash', { params })