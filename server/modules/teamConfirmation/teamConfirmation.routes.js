import { Router }              from 'express'
import { body, param }         from 'express-validator'
import rateLimit               from 'express-rate-limit'
import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import { verifyToken, verifyRole, enforceFirstLoginChange } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import { resolveCenterId }     from '../../utils/resolveCenterId.js'
import * as svc                from './teamConfirmation.service.js'

const router = Router()

const publicResponseLimiter = rateLimit({
  windowMs        : 60 * 1000,
  max             : 10,
  standardHeaders : true,
  legacyHeaders   : false,
  message         : { success: false, message: 'Too many requests, please slow down' },
})

router.get(
  '/public/:shareToken',
  param('shareToken').isString().isLength({ min: 8, max: 32 }),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.getPublicConfirmation(req.params.shareToken)
    res.status(200).json(new ApiResponse(200, 'OK', result))
  })
)

router.post(
  '/public/:shareToken/respond',
  publicResponseLimiter,
  param('shareToken').isString().isLength({ min: 8, max: 32 }),
  body('name').isString().trim().isLength({ min: 2, max: 60 }),
  body('phone').optional().isString().trim().isLength({ max: 20 }),
  body('status').isIn(['yes', 'no', 'maybe']),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.submitPublicResponse({
      shareToken: req.params.shareToken,
      name      : req.body.name,
      phone     : req.body.phone,
      status    : req.body.status,
      ip        : req.ip,
    })
    res.status(200).json(new ApiResponse(200, 'Response recorded', result))
  })
)

router.use(resolveTenant)
router.use(verifyToken)
router.use(enforceFirstLoginChange)

router.post(
  '/booking/:bookingId',
  verifyRole('member'),
  param('bookingId').isMongoId(),
  body('targetCount').optional().isInt({ min: 2, max: 30 }),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.createOrGetConfirmation({
      bookingId  : req.params.bookingId,
      captainId  : req.user._id,
      centerId   : resolveCenterId(req),
      targetCount: req.body.targetCount,
    })
    res.status(201).json(new ApiResponse(201, 'Confirmation link ready', result))
  })
)

router.get(
  '/booking/:bookingId',
  verifyRole('member'),
  param('bookingId').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.getCaptainConfirmation({
      bookingId: req.params.bookingId,
      captainId: req.user._id,
    })
    res.status(200).json(new ApiResponse(200, 'OK', result))
  })
)

router.delete(
  '/:confirmationId/responses/:responseId',
  verifyRole('member'),
  param('confirmationId').isMongoId(),
  param('responseId').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.removeResponse({
      confirmationId: req.params.confirmationId,
      captainId     : req.user._id,
      responseId    : req.params.responseId,
    })
    res.status(200).json(new ApiResponse(200, 'Response removed', result))
  })
)

router.delete(
  '/:confirmationId',
  verifyRole('member'),
  param('confirmationId').isMongoId(),
  validate,
  asyncHandler(async (req, res) => {
    const result = await svc.deactivateConfirmation({
      confirmationId: req.params.confirmationId,
      captainId     : req.user._id,
    })
    res.status(200).json(new ApiResponse(200, 'Confirmation deactivated', result))
  })
)

export default router