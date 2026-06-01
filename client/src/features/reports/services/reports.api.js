import axiosInstance from '../../../services/axiosInstance'

export const getDashboardStatsApi = () =>
  axiosInstance.get('/reports/dashboard-stats')

export const getRecentActivityApi = (limit = 10) =>
  axiosInstance.get('/reports/recent-activity', { params: { limit } })

export const getRevenueReportApi = (params) =>
  axiosInstance.get('/reports/revenue', { params })

export const getUtilizationReportApi = (params) =>
  axiosInstance.get('/reports/utilization', { params })

export const getMemberReportApi = (params) =>
  axiosInstance.get('/reports/members', { params })

export const getAttendanceReportApi = (params) =>
  axiosInstance.get('/reports/attendance', { params })