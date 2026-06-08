// server/modules/superadmin/superadmin.routes.js

import express from 'express'
import * as ctrl from './superadmin.controller.js'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'

const router = express.Router()

// All superadmin routes: must be logged in + superadmin role
router.use(verifyToken, verifyRole('superadmin'))

router.get('/overview',                        ctrl.getPlatformOverview)
router.get('/centers',                         ctrl.getAllCenters)
router.get('/centers/:centerId',               ctrl.getCenterDetail)
router.patch('/centers/:centerId/suspend',     ctrl.suspendCenter)
router.patch('/centers/:centerId/reactivate',  ctrl.reactivateCenter)
router.patch('/centers/:centerId/plan',        ctrl.changeCenterPlan)
router.post('/centers/:centerId/impersonate',  ctrl.impersonateOwner)
router.get('/audit-logs',                      ctrl.getAuditLogs)

export default router