import axiosInstance from '../../../services/axiosInstance'

export const getFacilitiesApi = (params) =>
  axiosInstance.get('/facilities', { params })

export const getFacilityApi = (id) =>
  axiosInstance.get('/facilities/' + id)

export const getSlotsApi = (id, date) =>
  axiosInstance.get('/facilities/' + id + '/slots', { params: { date } })

export const getSwimmingSessionsApi = (id, date) =>
  axiosInstance.get('/facilities/' + id + '/swimming-sessions', { params: { date } })

export const createFacilityApi = (data) =>
  axiosInstance.post('/facilities', data)

export const updateFacilityApi = (id, data) =>
  axiosInstance.patch('/facilities/' + id, data)

export const toggleFacilityApi = (id) =>
  axiosInstance.patch('/facilities/' + id + '/toggle')

export const deleteFacilityApi = (id) =>
  axiosInstance.delete('/facilities/' + id)