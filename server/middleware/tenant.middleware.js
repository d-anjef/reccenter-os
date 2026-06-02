// server/middleware/tenant.middleware.js

import asyncHandler from '../utils/asyncHandler.js'
import ApiError    from '../utils/ApiError.js'
import Center      from '../modules/center/center.model.js'
import { ROLES }   from '../constants/roles.js'

const CENTER_SUBDOMAIN_BASE = process.env.CENTER_SUBDOMAIN_BASE ?? 'reccenteros.com'
const APP_DOMAIN            = process.env.APP_DOMAIN ?? 'reccenteros.com'

const resolveTenant = asyncHandler(async (req, res, next) => {
  if (req.user?.role === ROLES.SUPER_ADMIN) return next()

  const host        = req.headers.host ?? ''
  const centerId    = req.headers['x-center-id']
  const tenantSlug  = req.headers['x-tenant-slug']      // ✅ NEW
  const customDom   = req.headers['x-custom-domain']    // ✅ NEW

  let center = null

  // ── Method 1: Explicit X-Center-ID header ───────────────────────────────
  if (centerId) {
    center = await Center.findById(centerId).catch(() => null)
  }

  // ── Method 2: X-Tenant-Slug header (login/register, pre-auth) ✅ NEW ────
  if (!center && tenantSlug) {
    center = await Center.findOne({
      slug    : tenantSlug.toLowerCase(),
      isActive: true,
    })
  }

  // ── Method 3: X-Custom-Domain header ✅ NEW ──────────────────────────────
  if (!center && customDom) {
    center = await Center.findOne({
      customDomain        : customDom.split(':')[0].toLowerCase(),
      customDomainVerified: true,
      isActive            : true,
    })
  }

  // ── Method 4: Subdomain (production: taukhel.reccenteros.com) ───────────
  if (!center && host.endsWith('.' + CENTER_SUBDOMAIN_BASE)) {
    const slug = host.split('.')[0]
    if (slug && slug !== 'www' && slug !== 'app') {
      center = await Center.findOne({ slug, isActive: true })
    }
  }

  // ── Method 5: Custom domain via host ────────────────────────────────────
  if (
    !center &&
    host !== APP_DOMAIN &&
    host !== 'www.' + APP_DOMAIN &&
    host !== 'app.' + APP_DOMAIN &&
    !host.includes('localhost') &&
    !host.includes('127.0.0.1')
  ) {
    center = await Center.findOne({
      customDomain        : host.split(':')[0],
      customDomainVerified: true,
      isActive            : true,
    })
  }

  // ── Method 6: Authenticated user's center ───────────────────────────────
  if (!center && req.user?.centerId) {
    center = await Center.findById(req.user.centerId)
  }

  // ── Validate + attach ────────────────────────────────────────────────────
  if (center) {
    if (center.subscriptionStatus === 'suspended') {
      throw new ApiError(402, 'Center subscription is inactive. Please contact support.')
    }
    if (!center.isActive) {
      throw new ApiError(403, 'This center is currently deactivated')
    }
    req.tenant = center
  }

  next()
})

export const requireTenant = (req, res, next) => {
  if (!req.tenant) {
    throw new ApiError(
      400,
      'Center context required. Provide X-Center-ID, X-Tenant-Slug, or X-Custom-Domain header.'
    )
  }
  next()
}

export default resolveTenant