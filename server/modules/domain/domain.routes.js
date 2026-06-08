// server/modules/domain/domain.routes.js

import { Router }      from 'express'
import { verifyToken, verifyRole } from '../../middleware/auth.middleware.js'
import resolveTenant   from '../../middleware/tenant.middleware.js'
import * as ctrl       from './domain.controller.js'

const router = Router()

router.use(verifyToken, resolveTenant, verifyRole('owner'))

router.get('/',           ctrl.getStatus)
router.post('/initiate',  ctrl.initiate)
router.post('/verify',    ctrl.verify)
router.delete('/',        ctrl.remove)

export default router