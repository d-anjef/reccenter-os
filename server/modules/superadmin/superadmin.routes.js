import express from 'express'
import * as ctrl from './superadmin.controller.js'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import * as upgradeCtrl from '../upgraderequest/upgradeRequest.controller.js'

const router = express.Router()

router.use(verifyToken, verifyRole('superadmin'))

// ─── Overview ────────────────────────────────────────────────
router.get('/overview', ctrl.getPlatformOverview)

// ─── Centers ─────────────────────────────────────────────────
router.get   ('/centers',                        ctrl.getAllCenters)
router.get   ('/centers/export',                 ctrl.exportCenters)
router.get   ('/centers/:centerId',              ctrl.getCenterDetail)
router.patch ('/centers/:centerId/suspend',      ctrl.suspendCenter)
router.patch ('/centers/:centerId/reactivate',   ctrl.reactivateCenter)
router.patch ('/centers/:centerId/plan',         ctrl.changeCenterPlan)
router.delete('/centers/:centerId',              ctrl.deleteCenter)
router.post  ('/centers/:centerId/impersonate',  ctrl.impersonateOwner)

// ─── Users ───────────────────────────────────────────────────
router.get   ('/users',                          ctrl.getAllUsers)
router.get   ('/users/export',                   ctrl.exportUsers)
router.get   ('/users/:userId',                  ctrl.getUserDetail)
router.patch ('/users/:userId/suspend',          ctrl.suspendUser)
router.patch ('/users/:userId/activate',         ctrl.activateUser)
router.delete('/users/:userId',                  ctrl.deleteUser)

// ─── Owners ──────────────────────────────────────────────────
router.get('/owners', ctrl.getAllOwners)

// ─── Upgrade Requests (superadmin view) ──────────────────────
router.get   ('/upgrade-requests',               upgradeCtrl.getAllRequests)
router.get   ('/upgrade-requests/:id',           upgradeCtrl.getRequestById)
router.patch ('/upgrade-requests/:id/approve',   upgradeCtrl.approveRequest)
router.patch ('/upgrade-requests/:id/reject',    upgradeCtrl.rejectRequest)

// ─── Analytics ───────────────────────────────────────────────
router.get('/analytics/revenue',       ctrl.getRevenueAnalytics)
router.get('/analytics/subscriptions', ctrl.getSubscriptionAnalytics)

// ─── Audit ───────────────────────────────────────────────────
router.get('/audit-logs', ctrl.getAuditLogs)

// ─── Broadcast ───────────────────────────────────────────────
router.post('/broadcast', ctrl.sendBroadcast)

export default router