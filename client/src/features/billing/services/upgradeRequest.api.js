// client/src/features/billing/services/upgradeRequest.api.js

import axiosInstance from '../../../services/axiosInstance'

export const upgradeRequestApi = {

  /**
   * Owner submits upgrade request with payment proof image.
   * @param {FormData} formData
   */
  submit: async (formData) => {
    const res = await axiosInstance.post('/upgrade-requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? null
  },

  /**
   * Owner fetches their own upgrade requests.
   * Returns array — never null.
   */
  getMine: async () => {
    const res = await axiosInstance.get('/upgrade-requests/my')
    // data is an array of requests
    const data = res.data?.data
    return Array.isArray(data) ? data : []
  },

  /**
   * Owner cancels a pending request.
   */
  cancelMine: async (id) => {
    const res = await axiosInstance.delete(`/upgrade-requests/my/${id}`)
    return res.data?.data ?? null
  },

  // ── SuperAdmin ──────────────────────────────────────────────

  getAll: async ({ status, page = 1, limit = 20 } = {}) => {
    const params = { page, limit }
    if (status) params.status = status
    const res = await axiosInstance.get('/upgrade-requests', { params })
    return res.data?.data ?? { requests: [], total: 0, pendingCount: 0 }
  },

  getById: async (id) => {
    const res = await axiosInstance.get(`/upgrade-requests/${id}`)
    return res.data?.data ?? null
  },

  approve: async (id) => {
    const res = await axiosInstance.patch(`/upgrade-requests/${id}/approve`)
    return res.data?.data ?? null
  },

  reject: async (id, rejectionReason) => {
    const res = await axiosInstance.patch(`/upgrade-requests/${id}/reject`, {
      rejectionReason,
    })
    return res.data?.data ?? null
  },
}