// client/src/features/billing/services/upgradeRequest.api.js

import axiosInstance from '../../../services/axiosInstance'

export const upgradeRequestApi = {
  // ─── Owner ────────────────────────────────
  submit: async (formData) => {
    const { data } = await axiosInstance.post('/upgrade-requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  getMine: async () => {
    const { data } = await axiosInstance.get('/upgrade-requests/my')
    return data.data
  },

  cancelMine: async (id) => {
    const { data } = await axiosInstance.delete(`/upgrade-requests/my/${id}`)
    return data
  },

  // ─── SuperAdmin ───────────────────────────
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