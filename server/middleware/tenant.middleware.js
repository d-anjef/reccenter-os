import asyncHandler from '../utils/asyncHandler.js'
import ApiError     from '../utils/ApiError.js'
import Center       from '../modules/center/center.model.js'
import { ROLES }    from '../constants/roles.js'

const CENTER_SUBDOMAIN_BASE = process.env.CENTER_SUBDOMAIN_BASE ?? 'reccenteros.com'
const APP_DOMAIN            = process.env.APP_DOMAIN ?? 'reccenteros.com'

const resolveTenant = asyncHandler(async (req, res, next) => {
  if (req.user?.role === ROLES.SUPER_ADMIN) return next()

  const host     = req.headers.host ?? ''
  const centerId = req.headers['x-center-id']

  let center = null

  // ── Method 1: Explicit X-Center-ID header (Postman, mobile, dev) ─────────
  if (centerId) {
    center = await Center.findById(centerId).catch(() => null)
  }

  // ── Method 2: Subdomain → taukhel.reccenteros.com ────────────────────────
  else if (host.endsWith('.' + CENTER_SUBDOMAIN_BASE)) {
    const slug = host.split('.')[0]
    if (slug && slug !== 'www' && slug !== 'app') {
      center = await Center.findOne({ slug })
    }
  }

  // ── Method 3: Custom domain ───────────────────────────────────────────────
  else if (
    host !== APP_DOMAIN &&
    host !== 'www.' + APP_DOMAIN &&
    host !== 'app.' + APP_DOMAIN &&
    !host.includes('localhost') &&
    !host.includes('127.0.0.1')
  ) {
    center = await Center.findOne({
      customDomain        : host,
      customDomainVerified: true,
    })
  }

  // ── Method 4: Authenticated user's center (main platform) ────────────────
  if (!center && req.user?.centerId) {
    center = await Center.findById(req.user.centerId)
  }

  // ── Attach tenant if found ────────────────────────────────────────────────
  if (center) {
    if (center.subscriptionStatus === 'suspended') {
      throw new ApiError(402, 'Center subscription is inactive. Please contact support.')
    }
    if (!center.isActive) {
      throw new ApiError(403, 'This center is currently deactivated')
    }
    req.tenant = center
  }

  // ── Always continue — let individual routes decide if tenant is required ──
  next()
})

export const requireTenant = (req, res, next) => {
  if (!req.tenant) {
    throw new ApiError(400, 'Center context required. Provide X-Center-ID header.')
  }
  next()
}

export default resolveTenant