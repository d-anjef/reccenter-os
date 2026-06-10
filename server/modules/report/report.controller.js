import asyncHandler       from '../../utils/asyncHandler.js'
import ApiResponse        from '../../utils/ApiResponse.js'
import * as reportService from './report.service.js'
import { resolveCenterId } from '../../utils/resolveCenterId.js'

export const getRevenueReport = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await reportService.getRevenueReport(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Revenue report', result))
})

export const getUtilizationReport = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await reportService.getUtilizationReport(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Utilization report', result))
})

export const getMemberReport = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await reportService.getMemberReport(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Member report', result))
})

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  const result = await reportService.getAttendanceReport(centerId, req.query)
  res.status(200).json(new ApiResponse(200, 'Attendance report', result))
})

// ─── Stubs (used in routes but not yet implemented) ───────────────────────────
export const getDashboardStats = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  // TODO: aggregate key stats
  res.status(200).json(new ApiResponse(200, 'Dashboard stats', {
    centerId,
    totalMembers   : 0,
    activeMembers  : 0,
    revenueThisMonth: 0,
    todayAttendance: 0,
  }))
})

export const getRecentActivity = asyncHandler(async (req, res) => {
  const centerId = resolveCenterId(req)
  // TODO: pull recent bookings/payments/members
  res.status(200).json(new ApiResponse(200, 'Recent activity', {
    centerId,
    activities: [],
  }))
})