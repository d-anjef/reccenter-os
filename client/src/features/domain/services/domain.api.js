// client/src/features/domain/services/domain.api.js
import axiosInstance from '../../../services/axiosInstance'

export const domainApi = {
  getStatus: async () => {
    const { data } = await axiosInstance.get('/domain')
    return data.data
  },
  initiate: async (domain) => {
    const { data } = await axiosInstance.post('/domain/initiate', { domain })
    return data.data
  },
  verify: async () => {
    const { data } = await axiosInstance.post('/domain/verify')
    return data
  },
  remove: async () => {
    const { data } = await axiosInstance.delete('/domain')
    return data
  },
}