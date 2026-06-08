// server/modules/contact/contact.routes.js

import { Router } from 'express'
import * as ctrl from './contact.controller.js'

const router = Router()

// Public endpoints — no auth needed
router.post('/contact', ctrl.submitContactForm)
router.post('/demo', ctrl.submitDemoRequest)

export default router