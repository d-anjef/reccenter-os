import { Router }              from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant           from '../../middleware/tenant.middleware.js'
import { validate }            from '../../middleware/validate.middleware.js'
import {
  validateUpdateTrainer,
  validateAssignTrainer,
  validateTrainerId,
} from './trainer.validation.js'
import * as trainerController  from './trainer.controller.js'

const router = Router()

router.use(resolveTenant)
router.use(verifyToken)

router.get('/',    trainerController.getTrainers)
router.get('/:id', validateTrainerId, validate, trainerController.getTrainer)

router.patch('/:id',
  verifyRole('owner', 'superadmin'),
  validateUpdateTrainer, validate,
  trainerController.updateTrainer
)

router.post('/:id/assign',
  verifyRole('owner', 'superadmin'),
  validateAssignTrainer, validate,
  trainerController.assignTrainer
)

router.patch('/:id/deactivate',
  verifyRole('owner', 'superadmin'),
  validateTrainerId, validate,
  trainerController.deactivateTrainer
)

export default router