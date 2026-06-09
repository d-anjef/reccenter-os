// client/src/features/billing/services/subscription.api.js

import axiosInstance from '../../../services/axiosInstance'

export const subscriptionApi = {

  /**
   * Get current center's subscription
   * Returns the subscription object directly (unwrapped from ApiResponse)
   */
  getMine: async () => {
    const res = await axiosInstance.get('/subscriptions/me')
    // ApiResponse shape: { success, message, data: <subscription> }
    return res.data?.data ?? null
  },

  /**
   * Get subscription for a specific center (superadmin use)
   */
  getForCenter: async (centerId) => {
    const res = await axiosInstance.get(`/subscriptions/${centerId}`)
    return res.data?.data ?? null
  },

  /**
   * Direct plan upgrade (superadmin or internal use)
   */
  upgradePlan: async (plan) => {
    const res = await axiosInstance.patch('/subscriptions/upgrade', { plan })
    return res.data?.data ?? null
  },
}