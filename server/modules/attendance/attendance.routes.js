import { Router }                  from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant               from '../../middleware/tenant.middleware.js'
import { validate }                from '../../middleware/validate.middleware.js'
import {
  validateQrCheckIn,
  validateManualCheckIn,
  validateCheckOut,
  validateVerifyStudentId,
  validateAttendanceQuery,
} from './attendance.validation.js'
import * as attendanceController   from './attendance.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.post('/qr-checkin',
  verifyRole('staff', 'owner', 'superadmin'),
  validateQrCheckIn, validate,
  attendanceController.qrCheckIn
)

router.post('/manual-checkin',
  verifyRole('staff', 'owner', 'superadmin'),
  validateManualCheckIn, validate,
  attendanceController.manualCheckIn
)

router.patch('/:id/checkout',
  verifyRole('staff', 'owner', 'superadmin'),
  validateCheckOut, validate,
  attendanceController.checkOut
)

router.post('/verify-student-id',
  verifyRole('staff', 'owner', 'superadmin'),
  validateVerifyStudentId, validate,
  attendanceController.verifyStudentId
)

router.get('/occupancy/:facilityId',
  verifyRole('staff', 'owner', 'superadmin'),
  attendanceController.getFacilityOccupancy
)

router.get('/',
  validateAttendanceQuery, validate,
  attendanceController.getAttendance
)

export default router