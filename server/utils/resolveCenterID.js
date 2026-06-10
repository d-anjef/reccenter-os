import ApiError from './ApiError.js'

/**
 * Resolves centerId from either:
 * - req.tenant._id  → Staff/Member on slug.reccenteros.xyz
 * - req.user.centerId → Owner/Staff on app.reccenteros.xyz
 */
export function resolveCenterId(req) {
  const centerId = req.tenant?._id ?? req.user?.centerId
  if (!centerId) throw new ApiError(400, 'Tenant context missing')
  return centerId
}