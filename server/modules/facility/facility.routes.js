import { Router }                          from 'express'
import { verifyToken, verifyRole }         from '../../middleware/auth.middleware.js'
import resolveTenant                       from '../../middleware/tenant.middleware.js'
import { validate }                        from '../../middleware/validate.middleware.js'
import { upload, uploadBufferToCloudinary } from '../../middleware/upload.middleware.js'
import {
  validateCreateFacility,
  validateUpdateFacility,
  validateFacilityId,
  validateGetSlots,
} from './facility.validation.js'
import * as facilityController from './facility.controller.js'
import Facility                from './facility.model.js'
import asyncHandler            from '../../utils/asyncHandler.js'
import ApiResponse             from '../../utils/ApiResponse.js'
import ApiError                from '../../utils/ApiError.js'

const router = Router()

// Tenant resolution runs on every request below
router.use(resolveTenant)

// ─── Public (no auth required) ───────────────────────────────────────────────
// Order matters: more specific routes before parameterized ones
router.get('/public',     facilityController.getPublicFacilities)
router.get('/public/:id', validateFacilityId, validate, facilityController.getPublicFacilityById)

// ─── Authenticated (member-facing) ───────────────────────────────────────────
router.get('/',    verifyToken, facilityController.getFacilities)
router.get('/:id', verifyToken, validateFacilityId, validate, facilityController.getFacility)

// ─── Slot Availability ───────────────────────────────────────────────────────
router.get('/:id/slots',
  verifyToken,
  validateGetSlots, validate,
  facilityController.getAvailableSlots
)

router.get('/:id/swimming-sessions',
  verifyToken,
  validateGetSlots, validate,
  facilityController.getSwimmingSessions
)

// ─── Owner Management ────────────────────────────────────────────────────────
router.post('/',
  verifyToken,
  verifyRole('owner', 'superadmin'),
  validateCreateFacility, validate,
  facilityController.createFacility
)

router.patch('/:id',
  verifyToken,
  verifyRole('owner', 'superadmin'),
  validateUpdateFacility, validate,
  facilityController.updateFacility
)

router.patch('/:id/toggle',
  verifyToken,
  verifyRole('owner', 'superadmin'),
  validateFacilityId, validate,
  facilityController.toggleFacility
)

router.delete('/:id',
  verifyToken,
  verifyRole('owner', 'superadmin'),
  validateFacilityId, validate,
  facilityController.deleteFacility
)

// ─── Image Upload ────────────────────────────────────────────────────────────
router.post(
  '/:id/images',
  verifyToken,
  verifyRole('owner', 'superadmin'),
  validateFacilityId, validate,
  upload.array('images', 5),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw new ApiError(400, 'No image files provided')

    const uploadPromises = req.files.map((file, index) =>
      uploadBufferToCloudinary(
        file.buffer,
        'facilities',
        { public_id: `facility_${req.params.id}_${Date.now()}_${index}` }
      )
    )

    const results   = await Promise.all(uploadPromises)
    const imageUrls = results.map((r) => r.secure_url)

    await Facility.findByIdAndUpdate(req.params.id, {
      $push: { images: { $each: imageUrls } },
    })

    res.status(200).json(new ApiResponse(200, 'Images uploaded', { imageUrls }))
  })
)

export default router