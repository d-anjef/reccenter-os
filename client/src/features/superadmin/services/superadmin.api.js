// client/src/features/superadmin/services/superadmin.api.js

import axiosInstance from '../../../services/axiosInstance'

export const superadminApi = {
  // ─── Overview ───────────────────────────────────────
  getOverview: async () => {
    const { data } = await axiosInstance.get('/superadmin/overview')
    return data.data
  },

  // ─── Centers ────────────────────────────────────────
  getCenters: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/centers', { params })
    return data
  },

  getCenterDetail: async (centerId) => {
    const { data } = await axiosInstance.get(`/superadmin/centers/${centerId}`)
    return data.data
  },

  suspendCenter: async (centerId) => {
    const { data } = await axiosInstance.patch(`/superadmin/centers/${centerId}/suspend`)
    return data
  },

  reactivateCenter: async (centerId) => {
    const { data } = await axiosInstance.patch(`/superadmin/centers/${centerId}/reactivate`)
    return data
  },

  changePlan: async (centerId, plan) => {
    const { data } = await axiosInstance.patch(`/superadmin/centers/${centerId}/plan`, { plan })
    return data
  },

  deleteCenter: async (centerId) => {
    const { data } = await axiosInstance.delete(`/superadmin/centers/${centerId}`)
    return data
  },

  impersonateOwner: async (centerId) => {
    const { data } = await axiosInstance.post(`/superadmin/centers/${centerId}/impersonate`)
    return data.data
  },

  exportCenters: async () => {
    const response = await axiosInstance.get('/superadmin/centers/export', {
      responseType: 'blob',
    })
    return response.data
  },

  // ─── Users ──────────────────────────────────────────
  getUsers: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/users', { params })
    return data
  },

  getUserDetail: async (userId) => {
    const { data } = await axiosInstance.get(`/superadmin/users/${userId}`)
    return data.data
  },

  suspendUser: async (userId, reason) => {
    const { data } = await axiosInstance.patch(`/superadmin/users/${userId}/suspend`, { reason })
    return data
  },

  activateUser: async (userId) => {
    const { data } = await axiosInstance.patch(`/superadmin/users/${userId}/activate`)
    return data
  },

  deleteUser: async (userId) => {
    const { data } = await axiosInstance.delete(`/superadmin/users/${userId}`)
    return data
  },

  exportUsers: async (role) => {
    const response = await axiosInstance.get('/superadmin/users/export', {
      params: role ? { role } : {},
      responseType: 'blob',
    })
    return response.data
  },

  // ─── Owners ─────────────────────────────────────────
  getOwners: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/owners', { params })
    return data
  },

  // ─── Analytics ──────────────────────────────────────
  getRevenueAnalytics: async (period = '30d') => {
    const { data } = await axiosInstance.get('/superadmin/analytics/revenue', {
      params: { period },
    })
    return data.data
  },

  getSubscriptionAnalytics: async () => {
    const { data } = await axiosInstance.get('/superadmin/analytics/subscriptions')
    return data.data
  },

  // ─── Broadcast ──────────────────────────────────────
  sendBroadcast: async (payload) => {
    const { data } = await axiosInstance.post('/superadmin/broadcast', payload)
    return data.data
  },

  // ─── Audit ──────────────────────────────────────────
  getAuditLogs: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/audit-logs', { params })
    return data
  },
}

// Helper to trigger CSV download
export const downloadCsv = (blob, filename) => {
  const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv' }))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}