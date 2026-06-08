// client/src/features/billing/services/subscription.api.js
import axiosInstance from '../../../services/axiosInstance'

export const subscriptionApi = {
  getMine: async () => {
    const { data } = await axiosInstance.get('/subscriptions/me')
    return data.data
  },
}