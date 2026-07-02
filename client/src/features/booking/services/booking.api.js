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

  export const joinWaitlistApi = (payload) =>
  axiosInstance.post('/waitlist', payload)

export const leaveWaitlistApi = (id) =>
  axiosInstance.delete(`/waitlist/${id}`)

export const getMyWaitlistApi = () =>
  axiosInstance.get('/waitlist/my')

export const confirmWaitlistOfferApi = (id, paymentMethod = 'cash') =>
  axiosInstance.post(`/waitlist/${id}/confirm`, { paymentMethod })

export const declineWaitlistOfferApi = (id) =>
  axiosInstance.post(`/waitlist/${id}/decline`)

export const createTeamConfirmationApi = (bookingId, targetCount) =>
  axiosInstance.post(`/team-confirmation/booking/${bookingId}`, { targetCount })

export const getTeamConfirmationApi = (bookingId) =>
  axiosInstance.get(`/team-confirmation/booking/${bookingId}`)

export const removeTeamResponseApi = (confirmationId, responseId) =>
  axiosInstance.delete(`/team-confirmation/${confirmationId}/responses/${responseId}`)

export const deactivateTeamConfirmationApi = (confirmationId) =>
  axiosInstance.delete(`/team-confirmation/${confirmationId}`)


export const previewRecurringApi = (payload) =>
  axiosInstance.post('/bookings/recurring/preview', payload)

export const getRecurringSessionsApi = (parentId) =>
  axiosInstance.get(`/bookings/recurring/${parentId}/sessions`)

export const cancelRecurringSessionApi = (parentId, sessionId) =>
  axiosInstance.patch(`/bookings/recurring/${parentId}/sessions/${sessionId}/cancel`)

export const getRecurringCancelPreviewApi = (parentId) =>
  axiosInstance.get(`/bookings/recurring/${parentId}/cancel-preview`)

export const cancelRecurringSeriesApi = (parentId, reason) =>
  axiosInstance.patch(`/bookings/recurring/${parentId}/cancel-series`, { reason })

export const getWaitlistPositionApi = (id) =>
  axiosInstance.get(`/waitlist/${id}/position`)

export const getWaitlistCountApi = (facilityId, date, startTime) =>
  axiosInstance.get('/waitlist/slot/count', { params: { facilityId, date, startTime } })

export const getBookingTicketQrApi = (id) =>
  axiosInstance.get(`/bookings/${id}/ticket-qr`)