import axiosInstance from '../../../services/axiosInstance'

export const previewBroadcastApi = (params) =>
  axiosInstance.get('/broadcasts/preview', { params })

export const sendBroadcastApi = (data) =>
  axiosInstance.post('/broadcasts', data)

export const getBroadcastHistoryApi = (params) =>
  axiosInstance.get('/broadcasts', { params })

export const getBroadcastByIdApi = (id) =>
  axiosInstance.get(`/broadcasts/${id}`)