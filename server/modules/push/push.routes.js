import { Router }             from 'express'
import asyncHandler           from '../../utils/asyncHandler.js'
import ApiResponse            from '../../utils/ApiResponse.js'
import { verifyToken }        from '../../middleware/auth.middleware.js'
import resolveTenant          from '../../middleware/tenant.middleware.js'
import { resolveCenterId }    from '../../utils/resolveCenterId.js'
import { subscribeToPush, unsubscribeFromPush, sendPushToUser } from './push.service.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/vapid-public-key', asyncHandler(async (_req, res) => {
  res.status(200).json(new ApiResponse(200, 'OK', {
    publicKey: process.env.VAPID_PUBLIC_KEY ?? null,
  }))
}))

router.post('/subscribe', asyncHandler(async (req, res) => {
  const result = await subscribeToPush({
    userId      : req.user._id,
    centerId    : resolveCenterId(req),
    subscription: req.body.subscription,
    userAgent   : req.headers['user-agent'],
  })
  res.status(201).json(new ApiResponse(201, 'Subscribed to push', { id: result._id }))
}))

router.post('/unsubscribe', asyncHandler(async (req, res) => {
  await unsubscribeFromPush({
    userId  : req.user._id,
    endpoint: req.body.endpoint,
  })
  res.status(200).json(new ApiResponse(200, 'Unsubscribed', {}))
}))

router.post('/test', asyncHandler(async (req, res) => {
  const result = await sendPushToUser(req.user._id, {
    title: 'Test Notification',
    body : 'Push notifications are working! 🎉',
    url  : '/member/bookings',
  })
  res.status(200).json(new ApiResponse(200, 'Test sent', result))
}))

export default router