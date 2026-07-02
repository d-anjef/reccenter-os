import { Router }             from 'express'
import { body, param }        from 'express-validator'
import asyncHandler           from '../../utils/asyncHandler.js'
import ApiResponse            from '../../utils/ApiResponse.js'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant          from '../../middleware/tenant.middleware.js'
import { validate }           from '../../middleware/validate.middleware.js'
import { resolveCenterId }    from '../../utils/resolveCenterId.js'
import * as waitlistService   from './waitlist.service.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

router.get(
  '/my',
  verifyRole('member'),
  asyncHandler(async (req, res) => {
    const result = await waitlistService.getMyWaitlist(req.user._id, resolveCenterId(req))
    res.status(200).json(new ApiResponse(200, 'Waitlist retrieved', result))
  })
)

router.post(
  '/',
  verifyRole('member'),
  body('facilityId').isMongoId(),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/),
  body('startTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  body('endTime').matches(/^([01]\d|2[0-3]):([0-5]\d)$/),
  validate,
  asyncHandler(async (req, res) => {
    const entry = await waitlistService.joinWaitlist({
      memberId   : req.user._id,
      centerId   : resolveCenterId(req),
      facilityId : req.body.facilityId,
      date       : req.body.date,
      startTime  : req.body.startTime,
      endTime    : req.body.endTime,
    })
    res.status(201).json(new ApiResponse(201, 'Joined waitlist', entry))
  })
)

router.delete(
  '/:id',
  verifyRole('member'),
  param('id').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const entry = await waitlistService.leaveWaitlist({
      waitlistId: req.params.id,
      memberId  : req.user._id,
    })
    res.status(200).json(new ApiResponse(200, 'Left waitlist', entry))
  })
)

router.post(
  '/:id/confirm',
  verifyRole('member'),
  param('id').isMongoId(),
  body('paymentMethod').optional().isIn(['cash', 'esewa', 'khalti', 'bank_transfer']),
  validate,
  asyncHandler(async (req, res) => {
    const result = await waitlistService.confirmWaitlistOffer({
      waitlistId   : req.params.id,
      memberId     : req.user._id,
      paymentMethod: req.body.paymentMethod ?? 'cash',
    })
    res.status(200).json(new ApiResponse(200, 'Offer confirmed', result))
  })
)

router.post(
  '/:id/decline',
  verifyRole('member'),
  param('id').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const entry = await waitlistService.declineWaitlistOffer({
      waitlistId: req.params.id,
      memberId  : req.user._id,
    })
    res.status(200).json(new ApiResponse(200, 'Offer declined', entry))
  })
)

router.get(
  '/:id/position',
  verifyRole('member'),
  param('id').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const result = await waitlistService.getWaitlistPosition(req.params.id, req.user._id)
    res.status(200).json(new ApiResponse(200, 'Position retrieved', result))
  })
)

router.get(
  '/slot/count',
  asyncHandler(async (req, res) => {
    const { facilityId, date, startTime } = req.query
    if (!facilityId || !date || !startTime) {
      return res.status(400).json(new ApiResponse(400, 'Missing params', null))
    }
    const count = await waitlistService.getWaitlistCountForSlot({
      centerId: resolveCenterId(req),
      facilityId,
      date,
      startTime,
    })
    res.status(200).json(new ApiResponse(200, 'Count retrieved', { count }))
  })
)

export default router