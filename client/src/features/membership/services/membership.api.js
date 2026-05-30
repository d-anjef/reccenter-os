import axiosInstance from '../../../services/axiosInstance'

export const getPlansApi = (params) =>
  axiosInstance.get('/memberships/plans', { params })

export const getPlanApi = (id) =>
  axiosInstance.get('/memberships/plans/' + id)

export const purchaseMembershipApi = (data) =>
  axiosInstance.post('/memberships', data)

export const getMyMembershipsApi = (params) =>
  axiosInstance.get('/memberships/my', { params })

export const requestFreezeApi = (id, data) =>
  axiosInstance.post('/memberships/' + id + '/freeze-request', data)

export const createPlanApi = (data) =>
  axiosInstance.post('/memberships/plans', data)

export const updatePlanApi = (id, data) =>
  axiosInstance.patch('/memberships/plans/' + id, data)

export const deactivatePlanApi = (id) =>
  axiosInstance.patch('/memberships/plans/' + id + '/deactivate')