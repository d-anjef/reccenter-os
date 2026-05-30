import asyncHandler from '../utils/asyncHandler.js'
import ApiError     from '../utils/ApiError.js'
import Center       from '../modules/center/center.model.js'
import { ROLES }    from '../constants/roles.js'

const CENTER_SUBDOMAIN_BASE = process.env.CENTER_SUBDOMAIN_BASE ?? 'centers.anjef.com.np'
const APP_DOMAIN            = process.env.APP_DOMAIN ?? 'anjef.com.np'

/**
 * Resolves the current center (tenant) from:
 *   1. X-Center-ID header (API clients, mobile, dev)
 *   2. Subdomain: peakfitness.centers.anjef.com.np → slug = "peakfitness"
 *   3. Custom domain: peakfitness.com.np → lookup by customDomain
 *
 * Super admins bypass tenant resolution.
 */
const resolveTenant = asyncHandler(async (req, res, next) => {
  // Super admin sees everything — no tenant scoping
  if (req.user?.role === ROLES.SUPER_ADMIN) return next()

  const host     = req.headers.host ?? ''
  const centerId = req.headers['x-center-id']

  let center = null

  // ── Method 1: Explicit center ID header (dev + mobile) ────────────────────
  if (centerId) {
    center = await Center.findById(centerId)
  }

  // ── Method 2: Center subdomain → slug.centers.anjef.com.np ────────────────
  else if (host.endsWith('.' + CENTER_SUBDOMAIN_BASE)) {
    const slug = host.replace('.' + CENTER_SUBDOMAIN_BASE, '').split('.')[0]
    if (slug) {
      center = await Center.findOne({ slug })
    }
  }

  // ── Method 3: App subdomain → api.anjef.com.np or app.anjef.com.np ────────
  else if (host.endsWith('.' + APP_DOMAIN) || host === APP_DOMAIN) {
    // This is the main platform — tenant comes from user's centerId
    if (req.user?.centerId) {
      center = await Center.findById(req.user.centerId)
    } else {
      // No center context — that's OK for some routes (user profile etc.)
      return next()
    }
  }

  // ── Method 4: Custom domain → peakfitness.com.np ──────────────────────────
  else {
    center = await Center.findOne({
      customDomain        : host,
      customDomainVerified: true,
    })
  }

  // ── Final checks ──────────────────────────────────────────────────────────
  if (!center) {
    // For API calls from main platform, use user's centerId as fallback
    if (req.user?.centerId) {
      center = await Center.findById(req.user.centerId)
    }

    if (!center) {
      throw new ApiError(404, 'Center not found')
    }
  }

  if (center.subscriptionStatus === 'suspended') {
    throw new ApiError(402, 'Center subscription is inactive. Please contact support.')
  }

  if (!center.isActive) {
    throw new ApiError(403, 'This center is currently deactivated')
  }

  req.tenant = center
  next()
})

export default resolveTenant