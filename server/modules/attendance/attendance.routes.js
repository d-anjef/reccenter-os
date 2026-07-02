import { Router }                from 'express'
import resolveTenant             from '../../middleware/tenant.middleware.js'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import { validate }              from '../../middleware/validate.middleware.js'
import {
  validateQrCheckIn,
  validateManualCheckIn,
  validateCheckOut,
  validateVerifyStudentId,
  validateAttendanceQuery,
} from './attendance.validation.js'
import * as attendanceController from './attendance.controller.js'
import * as ticketQrService      from '../booking/ticketQr.service.js'
import asyncHandler              from '../../utils/asyncHandler.js'
import ApiResponse               from '../../utils/ApiResponse.js'
import { resolveCenterId }       from '../../utils/resolveCenterId.js'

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

router.post(
  '/scan-ticket',
  verifyRole('staff', 'owner', 'superadmin'),
  asyncHandler(async (req, res) => {
    const { uuid } = req.body
    const result = await ticketQrService.scanTicketQr({
      uuid,
      staffId : req.user._id,
      centerId: resolveCenterId(req),
    })
    res.status(200).json(new ApiResponse(200, 'Check-in successful', result))
  })
)

export default router