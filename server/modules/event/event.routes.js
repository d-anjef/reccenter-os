import { Router } from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant from '../../middleware/tenant.middleware.js'
import { validate } from '../../middleware/validate.middleware.js'
import { upload } from '../../middleware/upload.middleware.js'
import {
  validateCreateEvent,
  validateUpdateEvent,
  validateEventId,
  validateCancelEvent,
  validateEventQuery,
} from './event.validation.js'
import * as eventController from './event.controller.js'

const router = Router()

router.use(resolveTenant)

// ─── PUBLIC (no auth, used on tenant landing) ───────────────
router.get('/public', eventController.getPublicEvents)

// ─── AUTHENTICATED ──────────────────────────────────────────
router.use(verifyToken)

// All authenticated users (members, staff, owners) can view events
router.get('/', validateEventQuery, validate, eventController.getEvents)
router.get('/:id', validateEventId, validate, eventController.getEvent)

// ─── OWNER / STAFF only ─────────────────────────────────────
router.post(
  '/',
  verifyRole('owner', 'staff', 'superadmin'),
  validateCreateEvent,
  validate,
  eventController.createEvent
)

router.post(
  '/upload-poster',
  verifyRole('owner', 'staff', 'superadmin'),
  upload.single('poster'),
  eventController.uploadEventPoster
)

router.patch(
  '/:id',
  verifyRole('owner', 'staff', 'superadmin'),
  validateUpdateEvent,
  validate,
  eventController.updateEvent
)

router.patch(
  '/:id/cancel',
  verifyRole('owner', 'staff', 'superadmin'),
  validateCancelEvent,
  validate,
  eventController.cancelEvent
)

export default router