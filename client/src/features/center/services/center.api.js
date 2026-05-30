import axiosInstance from '../../../services/axiosInstance'

export const getCenterApi = () =>
  axiosInstance.get('/centers/current')

export const updateCenterApi = (data) =>
  axiosInstance.patch('/centers/current', data)

export const verifyDomainApi = (data) =>
  axiosInstance.patch('/centers/current/verify-domain', data)

export const toggleFacilityTypeApi = (type) =>
  axiosInstance.patch('/centers/current/facilities/' + type)

export const getAllCentersApi = (params) =>
  axiosInstance.get('/centers', { params })