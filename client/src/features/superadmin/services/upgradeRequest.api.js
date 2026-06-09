import axiosInstance from '../../../services/axiosInstance'

export const adminUpgradeApi = {
  getAll: async (params) => {
    const { data } = await axiosInstance.get('/superadmin/upgrade-requests', { params })
    return data.data
  },

  getById: async (id) => {
    const { data } = await axiosInstance.get(`/superadmin/upgrade-requests/${id}`)
    return data.data
  },

  approve: async (id) => {
    const { data } = await axiosInstance.patch(`/superadmin/upgrade-requests/${id}/approve`)
    return data.data
  },

  reject: async (id, rejectionReason) => {
    const { data } = await axiosInstance.patch(
      `/superadmin/upgrade-requests/${id}/reject`,
      { rejectionReason }
    )
    return data.data
  },
}