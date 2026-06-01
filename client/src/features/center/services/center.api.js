import axiosInstance from '../../../services/axiosInstance'

export const getCurrentCenterApi = () =>
  axiosInstance.get('/centers/current')

export const updateCenterApi = (data) =>
  axiosInstance.patch('/centers/current', data)

export const updateBrandingApi = (data) =>
  axiosInstance.patch('/centers/current/branding', data)

export const uploadLogoApi = (formData) =>
  axiosInstance.post('/centers/current/branding/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const uploadFaviconApi = (formData) =>
  axiosInstance.post('/centers/current/branding/favicon', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateOperatingHoursApi = (data) =>
  axiosInstance.patch('/centers/current/operating-hours', data)

export const addHolidayApi = (data) =>
  axiosInstance.post('/centers/current/holidays', data)

export const removeHolidayApi = (date) =>
  axiosInstance.delete('/centers/current/holidays/' + date)

export const toggleFacilityApi = (facilityType, enable) =>
  axiosInstance.patch('/centers/current/facilities/' + facilityType, { enable })

export const verifyDomainApi = (customDomain) =>
  axiosInstance.patch('/centers/current/verify-domain', { customDomain })

export const getCenterStatsApi = () =>
  axiosInstance.get('/centers/current/stats')