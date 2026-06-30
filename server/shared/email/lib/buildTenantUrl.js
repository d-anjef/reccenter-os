const PLATFORM_DOMAINS = ['reccenteros.xyz', 'reccenteros.com']

export const buildTenantUrl = (path = '/', tenant = null) => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const base      = process.env.CLIENT_URL ?? 'http://localhost:3000'

  const slug = tenant?.slug ?? null

  if (!slug) return `${base}${cleanPath}`

  if (PLATFORM_DOMAINS.some((d) => base.includes(d))) {
    const proto = base.startsWith('https') ? 'https' : 'http'
    return `${proto}://${slug}.reccenteros.xyz${cleanPath}`
  }

  const sep = base.includes('?') ? '&' : '?'
  return `${base}${cleanPath}${sep}tenant=${slug}`
}

export const buildPlatformUrl = (path = '/') => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const base      = process.env.CLIENT_URL ?? 'http://localhost:3000'
  return `${base}${cleanPath}`
}

export const getTenantInitial = (tenant) => {
  const name = tenant?.name ?? tenant?.slug ?? 'R'
  const cleaned = name.trim().replace(/[^a-zA-Z0-9]/g, '')
  return (cleaned[0] ?? 'R').toUpperCase()
}