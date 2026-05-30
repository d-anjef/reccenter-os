import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import * as reportController   from './report.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(verifyRole('owner', 'superadmin'))

router.get('/revenue',     reportController.getRevenueReport)
router.get('/utilization', reportController.getUtilizationReport)
router.get('/members',     reportController.getMemberReport)
router.get('/attendance',  reportController.getAttendanceReport)

export default router