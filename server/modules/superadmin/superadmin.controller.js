// server/modules/superadmin/superadmin.controller.js

import * as superadminService from './superadmin.service.js'
import * as subscriptionService from '../subscription/subscription.service.js'
import asyncHandler from '../../utils/asyncHandler.js'
import ApiResponse from '../../utils/ApiResponse.js'

// ─── Overview ────────────────────────────────────────────
export const getPlatformOverview = asyncHandler(async (req, res) => {
  const data = await superadminService.getPlatformOverview()
  res.json(new ApiResponse(200, 'Overview retrieved', data))
})

// ─── Centers ─────────────────────────────────────────────
export const getAllCenters = asyncHandler(async (req, res) => {
  const { page, limit, status, plan, search } = req.query
  const data = await superadminService.getAllCenters({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    status, plan, search,
  })
  res.json({ success: true, ...data })
})

export const getCenterDetail = asyncHandler(async (req, res) => {
  const data = await superadminService.getCenterDetail(req.params.centerId)
  res.json(new ApiResponse(200, 'Center detail', data))
})

export const suspendCenter = asyncHandler(async (req, res) => {
  const sub = await subscriptionService.suspendCenter(req.params.centerId, req.user._id)
  res.json(new ApiResponse(200, 'Center suspended', sub))
})

export const reactivateCenter = asyncHandler(async (req, res) => {
  const sub = await subscriptionService.reactivateCenter(req.params.centerId, req.user._id)
  res.json(new ApiResponse(200, 'Center reactivated', sub))
})

export const changeCenterPlan = asyncHandler(async (req, res) => {
  const { plan } = req.body
  const sub = await subscriptionService.changePlan(
    req.params.centerId, plan, req.user._id, 'superadmin'
  )
  res.json(new ApiResponse(200, 'Plan changed', sub))
})

export const deleteCenter = asyncHandler(async (req, res) => {
  const result = await superadminService.deleteCenter(req.params.centerId, req.user._id)
  res.json(new ApiResponse(200, result.message, null))
})

export const impersonateOwner = asyncHandler(async (req, res) => {
  const data = await superadminService.generateImpersonationToken(
    req.params.centerId, req.user._id
  )
  res.json(new ApiResponse(200, 'Impersonation token', data))
})

// ─── Users ───────────────────────────────────────────────
export const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, role, status, centerId, search } = req.query
  const data = await superadminService.getAllUsers({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    role, status, centerId, search,
  })
  res.json({ success: true, ...data })
})

export const getUserDetail = asyncHandler(async (req, res) => {
  const data = await superadminService.getUserDetail(req.params.userId)
  res.json(new ApiResponse(200, 'User detail', data))
})

export const suspendUser = asyncHandler(async (req, res) => {
  const { reason } = req.body
  const result = await superadminService.suspendUser(req.params.userId, req.user._id, reason)
  res.json(new ApiResponse(200, result.message, null))
})

export const activateUser = asyncHandler(async (req, res) => {
  const result = await superadminService.activateUser(req.params.userId, req.user._id)
  res.json(new ApiResponse(200, result.message, null))
})

export const deleteUser = asyncHandler(async (req, res) => {
  const result = await superadminService.deleteUser(req.params.userId, req.user._id)
  res.json(new ApiResponse(200, result.message, null))
})

// ─── Owners ──────────────────────────────────────────────
export const getAllOwners = asyncHandler(async (req, res) => {
  const { page, limit, search } = req.query
  const data = await superadminService.getAllOwners({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 50,
    search,
  })
  res.json({ success: true, ...data })
})

// ─── Export (CSV) ────────────────────────────────────────
const toCsv = (rows) => {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const escape = (v) => {
    const s = String(v ?? '').replace(/"/g, '""')
    return /[",\n]/.test(s) ? `"${s}"` : s
  }
  const head = headers.join(',')
  const body = rows.map((r) => headers.map((h) => escape(r[h])).join(',')).join('\n')
  return head + '\n' + body
}

export const exportUsers = asyncHandler(async (req, res) => {
  const { role } = req.query
  const rows = await superadminService.exportUsers({ role })
  const csv = toCsv(rows)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', `attachment; filename="users-${Date.now()}.csv"`)
  res.send(csv)
})

export const exportCenters = asyncHandler(async (req, res) => {
  const rows = await superadminService.exportCenters()
  const csv = toCsv(rows)
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', `attachment; filename="centers-${Date.now()}.csv"`)
  res.send(csv)
})

// ─── Audit ───────────────────────────────────────────────
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { centerId, page, limit, action } = req.query
  const data = await superadminService.getAuditLogs({
    centerId,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 50,
    action,
  })
  res.json({ success: true, ...data })
})

// ─── Revenue Analytics ───────────────────────────────
export const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { period } = req.query
  const data = await superadminService.getRevenueAnalytics({ period })
  res.json(new ApiResponse(200, 'Revenue analytics', data))
})

// ─── Subscription Analytics ──────────────────────────
export const getSubscriptionAnalytics = asyncHandler(async (req, res) => {
  const data = await superadminService.getSubscriptionAnalytics()
  res.json(new ApiResponse(200, 'Subscription analytics', data))
})

// ─── Broadcast Email ─────────────────────────────────
export const sendBroadcast = asyncHandler(async (req, res) => {
  const { subject, message, targetRole, targetPlan } = req.body

  if (!subject?.trim()) {
    return res.status(400).json({ success: false, message: 'Subject is required' })
  }
  if (!message?.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required' })
  }

  const result = await superadminService.sendBroadcast({
    subject,
    message,
    targetRole  : targetRole  || null,
    targetPlan  : targetPlan  || null,
    superAdminId: req.user._id,
  })

  res.json(new ApiResponse(200, 'Broadcast sent', result))
})