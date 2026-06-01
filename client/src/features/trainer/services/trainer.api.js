import axiosInstance from '../../../services/axiosInstance'

export const getTrainersApi = (params) =>
  axiosInstance.get('/trainers', { params })

export const getTrainerApi = (id) =>
  axiosInstance.get('/trainers/' + id)

export const updateTrainerApi = (id, data) =>
  axiosInstance.patch('/trainers/' + id, data)

export const assignTrainerApi = (id, facilityId) =>
  axiosInstance.post('/trainers/' + id + '/assign', { facilityId })

export const deactivateTrainerApi = (id) =>
  axiosInstance.patch('/trainers/' + id + '/deactivate')

// We use facility API to list facilities for assignment
export const getFacilitiesForAssignmentApi = () =>
  axiosInstance.get('/facilities', { params: { limit: 100 } })