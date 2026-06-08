// client/src/features/superadmin/services/superadmin.api.js
import axiosInstance from '../../../services/axiosInstance'

export const superadminApi = {
  getOverview: async () => {
    const { data } = await axiosInstance.get('/superadmin/overview')
    return data.data
  },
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
  impersonateOwner: async (centerId) => {
    const { data } = await axiosInstance.post(`/superadmin/centers/${centerId}/impersonate`)
    return data.data
  },
  getAuditLogs: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/audit-logs', { params })
    return data
  },
}