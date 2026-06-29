import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const getTenantSlug = () => {
  if (typeof window === 'undefined') return null
  const hostname = window.location.hostname
  const parts    = hostname.split('.')
  if (parts.length < 2) return null
  if (['localhost', '127'].includes(parts[0])) return null
  if (parts[0] === 'www' || parts[0] === 'app') return null
  return parts[0]
}

const publicAxios = axios.create({ baseURL })

publicAxios.interceptors.request.use((config) => {
  const slug = getTenantSlug()
  if (slug) config.headers['X-Tenant-Slug'] = slug
  return config
})

export const getPublicConfirmationApi = (shareToken) =>
  publicAxios.get(`/team-confirmation/public/${shareToken}`)

export const submitPublicResponseApi = (shareToken, payload) =>
  publicAxios.post(`/team-confirmation/public/${shareToken}/respond`, payload)