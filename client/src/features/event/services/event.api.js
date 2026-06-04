import axiosInstance from '../../../services/axiosInstance'

export const getEventsApi = (params) =>
  axiosInstance.get('/events', { params })

export const getEventApi = (id) =>
  axiosInstance.get(`/events/${id}`)

export const getPublicEventsApi = () =>
  axiosInstance.get('/events/public')

export const createEventApi = (data) =>
  axiosInstance.post('/events', data)

export const updateEventApi = (id, data) =>
  axiosInstance.patch(`/events/${id}`, data)

export const cancelEventApi = (id, reason) =>
  axiosInstance.patch(`/events/${id}/cancel`, { reason })

export const uploadEventPosterApi = (formData) =>
  axiosInstance.post('/events/upload-poster', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })