import axiosInstance from '../../../services/axiosInstance'

export const getMyProfileApi = () =>
  axiosInstance.get('/users/me')

export const updateMyProfileApi = (data) =>
  axiosInstance.patch('/users/me', data)

export const uploadPhotoApi = (formData) =>
  axiosInstance.post('/users/me/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getUsersApi = (params) =>
  axiosInstance.get('/users', { params })

export const getUserApi = (id) =>
  axiosInstance.get('/users/' + id)

export const updateUserApi = (id, data) =>
  axiosInstance.patch('/users/' + id, data)

export const deactivateUserApi = (id) =>
  axiosInstance.patch('/users/' + id + '/deactivate')