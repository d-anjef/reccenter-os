import axiosInstance from '../../../services/axiosInstance'

export const getMyProfileApi = () =>
  axiosInstance.get('/users/me')

export const updateMyProfileApi = (data) =>
  axiosInstance.patch('/users/me', data)

export const uploadProfilePhotoApi = (formData) =>
  axiosInstance.post('/users/me/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getAllUsersApi = (params) =>
  axiosInstance.get('/users', { params })

export const getPendingApprovalsApi = (params) =>
  axiosInstance.get('/users/pending-approvals', { params })

export const getUserApi = (id) =>
  axiosInstance.get('/users/' + id)

export const updateUserApi = (id, data) =>
  axiosInstance.patch('/users/' + id, data)

export const deactivateUserApi = (id) =>
  axiosInstance.patch('/users/' + id + '/deactivate')

export const reactivateUserApi = (id) =>
  axiosInstance.patch('/users/' + id + '/reactivate')

// Approval actions
export const approveMemberApi = (memberId) =>
  axiosInstance.patch('/auth/members/' + memberId + '/approve')

export const rejectMemberApi = (memberId, reason) =>
  axiosInstance.patch('/auth/members/' + memberId + '/reject', { reason })