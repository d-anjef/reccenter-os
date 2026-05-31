import axiosInstance from '../../../services/axiosInstance'

export const getFacilitiesApi = (params) =>
  axiosInstance.get('/facilities', { params })

export const getFacilityApi = (id) =>
  axiosInstance.get('/facilities/' + id)

export const createFacilityApi = (data) =>
  axiosInstance.post('/facilities', data)

export const updateFacilityApi = (id, data) =>
  axiosInstance.patch('/facilities/' + id, data)

export const toggleFacilityApi = (id) =>
  axiosInstance.patch('/facilities/' + id + '/toggle')

export const deleteFacilityApi = (id) =>
  axiosInstance.delete('/facilities/' + id)

export const getFacilitySlotsApi = (id, date) =>
  axiosInstance.get('/facilities/' + id + '/slots', { params: { date } })

export const uploadFacilityImagesApi = (id, formData) =>
  axiosInstance.post('/facilities/' + id + '/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })