import axiosInstance from '../../../services/axiosInstance'

// ─── Plans ──────────────────────────────────────────────────────────────────
export const getPlansApi = (params) =>
  axiosInstance.get('/memberships/plans', { params })

export const getPlanApi = (id) =>
  axiosInstance.get('/memberships/plans/' + id)

export const createPlanApi = (data) =>
  axiosInstance.post('/memberships/plans', data)

export const updatePlanApi = (id, data) =>
  axiosInstance.patch('/memberships/plans/' + id, data)

export const deactivatePlanApi = (id) =>
  axiosInstance.patch('/memberships/plans/' + id + '/deactivate')

// ─── Memberships ────────────────────────────────────────────────────────────
export const purchaseMembershipApi = (data) =>
  axiosInstance.post('/memberships', data)

export const getMyMembershipsApi = () =>
  axiosInstance.get('/memberships/my')

export const getAllMembershipsApi = (params) =>
  axiosInstance.get('/memberships', { params })

export const getMembershipApi = (id) =>
  axiosInstance.get('/memberships/' + id)

// ─── Freeze ─────────────────────────────────────────────────────────────────
export const requestFreezeApi = (id, data) =>
  axiosInstance.post('/memberships/' + id + '/freeze-request', data)

export const approveFreezeApi = (id) =>
  axiosInstance.patch('/memberships/' + id + '/freeze-approve')

export const rejectFreezeApi = (id) =>
  axiosInstance.patch('/memberships/' + id + '/freeze-reject')