import axiosInstance from '../../../services/axiosInstance'

export const getAttendanceApi = (params) =>
  axiosInstance.get('/attendance', { params })

export const qrCheckInApi = (data) =>
  axiosInstance.post('/attendance/qr-checkin', data)

export const manualCheckInApi = (data) =>
  axiosInstance.post('/attendance/manual-checkin', data)

export const checkOutApi = (id) =>
  axiosInstance.patch('/attendance/' + id + '/checkout')

export const getOccupancyApi = (facilityId) =>
  axiosInstance.get('/attendance/occupancy/' + facilityId)

export const verifyStudentIdApi = (data) =>
  axiosInstance.post('/attendance/verify-student-id', data)