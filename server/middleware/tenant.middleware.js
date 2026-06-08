// server/middleware/tenant.middleware.js

import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import Center from '../modules/center/center.model.js'
import { ROLES } from '../constants/roles.js'
import { getDomainByHost } from '../modules/domain/domain.service.js'

const CENTER_SUBDOMAIN_BASE =
  process.env.CENTER_SUBDOMAIN_BASE ?? 'reccenteros.com'

const APP_DOMAIN =
  process.env.APP_DOMAIN ?? 'reccenteros.com'

const resolveTenant = asyncHandler(async (req, res, next) => {
  if (req.user?.role === ROLES.SUPER_ADMIN) {
    return next()
  }

  const host =
    (req.hostname || req.headers.host || '')
      .split(':')[0]
      .toLowerCase()

  const centerId = req.headers['x-center-id']
  const tenantSlug = req.headers['x-tenant-slug']
  const customDom = req.headers['x-custom-domain']

  let center = null

  // ─────────────────────────────────────────────────────────────
  // Method 1: Explicit X-Center-ID header
  // ─────────────────────────────────────────────────────────────
  if (centerId) {
    center = await Center.findById(centerId).catch(() => null)
  }

  // ─────────────────────────────────────────────────────────────
  // Method 2: X-Tenant-Slug header
  // ─────────────────────────────────────────────────────────────
  if (!center && tenantSlug) {
    center = await Center.findOne({
      slug: tenantSlug.toLowerCase(),
      isActive: true,
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Method 3: X-Custom-Domain header
  // ─────────────────────────────────────────────────────────────
  if (!center && customDom) {
    center = await Center.findOne({
      customDomain: customDom.split(':')[0].toLowerCase(),
      customDomainVerified: true,
      isActive: true,
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Method 4: Subdomain Resolution
  // Example:
  // taukhel.reccenteros.com
  // abc.reccenteros.com
  // ─────────────────────────────────────────────────────────────
  if (!center && host.endsWith(APP_DOMAIN)) {
    const subdomain = host.replace(`.${APP_DOMAIN}`, '')

    if (
      subdomain &&
      subdomain !== 'www' &&
      subdomain !== 'app' &&
      subdomain !== 'api'
    ) {
      center = await Center.findOne({
        $or: [
          { subdomain },
          { slug: subdomain },
        ],
        isActive: true,
      })
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Method 5: Custom Domain via Domain Service (NEW)
  // Example:
  // taukhelrec.com
  // futsalhub.com
  // ─────────────────────────────────────────────────────────────
  if (!center) {
    const domainRecord = await getDomainByHost(host)

    if (domainRecord?.centerId) {
      center = await Center.findById(domainRecord.centerId)
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Method 6: Direct Custom Domain Lookup (Backward Compatible)
  // ─────────────────────────────────────────────────────────────
  if (
    !center &&
    host !== APP_DOMAIN &&
    host !== `www.${APP_DOMAIN}` &&
    host !== `app.${APP_DOMAIN}` &&
    !host.includes('localhost') &&
    !host.includes('127.0.0.1')
  ) {
    center = await Center.findOne({
      customDomain: host,
      customDomainVerified: true,
      isActive: true,
    })
  }

  // ─────────────────────────────────────────────────────────────
  // Method 7: Query Param centerId
  // Example:
  // /api/bookings?centerId=123
  // ─────────────────────────────────────────────────────────────
  if (!center && req.query.centerId) {
    center = await Center.findById(req.query.centerId).catch(() => null)
  }

  // ─────────────────────────────────────────────────────────────
  // Method 8: Authenticated User Center
  // ─────────────────────────────────────────────────────────────
  if (!center && req.user?.centerId) {
    center = await Center.findById(req.user.centerId)
  }

  // ─────────────────────────────────────────────────────────────
  // Validate + Attach Tenant
  // ─────────────────────────────────────────────────────────────
  if (center) {
    if (center.subscriptionStatus === 'suspended') {
      throw new ApiError(
        402,
        'Center subscription is inactive. Please contact support.'
      )
    }

    if (!center.isActive) {
      throw new ApiError(
        403,
        'This center is currently deactivated'
      )
    }

    req.tenant = center
    req.centerId = center._id
    req.center = center
  }

  next()
})

export const requireTenant = (req, res, next) => {
  if (!req.tenant) {
    throw new ApiError(
      400,
      'Center context required. Provide X-Center-ID, X-Tenant-Slug, X-Custom-Domain, subdomain, or custom domain.'
    )
  }

  next()
}

export default resolveTenant