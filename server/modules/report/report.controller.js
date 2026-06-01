import asyncHandler      from '../../utils/asyncHandler.js'
import ApiResponse       from '../../utils/ApiResponse.js'
import * as reportService from './report.service.js'

export const getRevenueReport = asyncHandler(async (req, res) => {
  const result = await reportService.getRevenueReport(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Revenue report generated', result))
})

export const getUtilizationReport = asyncHandler(async (req, res) => {
  const result = await reportService.getUtilizationReport(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Utilization report generated', result))
})

export const getMemberReport = asyncHandler(async (req, res) => {
  const result = await reportService.getMemberReport(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Member report generated', result))
})

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const result = await reportService.getAttendanceReport(req.tenant._id, req.query)
  res.status(200).json(new ApiResponse(200, 'Attendance report generated', result))
})
export const getDashboardStats = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id ?? req.user?.centerId
  const result = await reportService.getDashboardStats(centerId)
  res.status(200).json(new ApiResponse(200, 'Dashboard stats retrieved', result))
})

export const getRecentActivity = asyncHandler(async (req, res) => {
  const centerId = req.tenant?._id ?? req.user?.centerId
  const limit = Number(req.query.limit) || 10
  const result = await reportService.getRecentActivity(centerId, limit)
  res.status(200).json(new ApiResponse(200, 'Recent activity retrieved', result))
})