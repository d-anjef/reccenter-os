// client/src/features/superadmin/services/upgradeRequest.api.js

import axiosInstance from '../../../services/axiosInstance'

export const adminUpgradeApi = {
  getAll: async (params) => {
    const { data } = await axiosInstance.get('/upgrade-requests', { params })
    return data.data
  },

  getById: async (id) => {
    const { data } = await axiosInstance.get(`/upgrade-requests/${id}`)
    return data.data
  },

  approve: async (id) => {
    const { data } = await axiosInstance.patch(`/upgrade-requests/${id}/approve`)
    return data.data
  },

  reject: async (id, rejectionReason) => {
    const { data } = await axiosInstance.patch(`/upgrade-requests/${id}/reject`, {
      rejectionReason,
    })
    return data.data
  },
}