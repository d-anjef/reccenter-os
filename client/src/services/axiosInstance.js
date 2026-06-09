// client/src/services/axiosInstance.js

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const axiosInstance = axios.create({
  baseURL        : BASE_URL,
  withCredentials: true,
  headers        : { 'Content-Type': 'application/json' },
})

// ─── Helper: Resolve tenant slug (5-source priority) ───────────
const getTenantSlug = () => {
  const host = window.location.hostname

  // 1. Production subdomain
  if (host.endsWith('.reccenteros.com') && !host.startsWith('www.')) {
    return host.replace('.reccenteros.com', '')
  }

  // 2. Dev URL ?tenant=X
  const params    = new URLSearchParams(window.location.search)
  const fromQuery = params.get('tenant')
  if (fromQuery) {
    sessionStorage.setItem('tenantSlug', fromQuery)
    localStorage .setItem('tenantSlug', fromQuery)
    return fromQuery
  }

  // 3. sessionStorage (current tab)
  const fromSession = sessionStorage.getItem('tenantSlug')
  if (fromSession) return fromSession

  // 4. localStorage (persists across tabs)
  const fromLocal = localStorage.getItem('tenantSlug')
  if (fromLocal) {
    sessionStorage.setItem('tenantSlug', fromLocal)
    return fromLocal
  }

  // 5. Cached user's centerSlug
  try {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      const slug = user?.centerSlug ?? user?.center?.slug ?? user?.tenantSlug
      if (slug) {
        sessionStorage.setItem('tenantSlug', slug)
        localStorage .setItem('tenantSlug', slug)
        return slug
      }
    }
  } catch { /* ignore */ }

  return null
}

// ─── REQUEST INTERCEPTOR ───────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    // Auth token
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (config.url?.includes('/users/me')) {
      config.headers['Cache-Control'] = 'no-cache'
      config.headers['Pragma']        = 'no-cache'
    }

    // X-Center-ID from cached user
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.centerId) {
          config.headers['X-Center-ID'] = user.centerId
        }
      } catch { /* ignore */ }
    }

    // X-Tenant-Slug for multi-tenant
    const tenantSlug = getTenantSlug()
    if (tenantSlug) {
      config.headers['X-Tenant-Slug'] = tenantSlug
    }

    return config
  },
  (error) => Promise.reject(error)
)

// ─── RESPONSE INTERCEPTOR ──────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isAuthEndpoint  = originalRequest.url?.includes('/auth/')
    const isMeEndpoint    = originalRequest.url?.includes('/users/me')
    const status          = error.response?.status

    // ─── 403 FIRST_LOGIN → force change password ───
    if (status === 403) {
      const errors = error.response?.data?.errors
      const isFirstLogin = Array.isArray(errors)
        && errors.some((e) => e.code === 'FIRST_LOGIN')

      if (isFirstLogin && !window.location.pathname.includes('/change-password')) {
        const tenantSlug = getTenantSlug()
        const target = tenantSlug
          ? `/auth/change-password?forced=true&tenant=${tenantSlug}`
          : '/auth/change-password?forced=true'
        window.location.href = target
        return Promise.reject(error)
      }
    }

    // ─── 401 → handle session expiry ───
    if (
      status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true

      // (AuthContext handles that gracefully)
      if (isMeEndpoint) {
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        )

        const newAccessToken = response.data?.data?.accessToken
                            ?? response.data?.accessToken

        if (newAccessToken) {
          localStorage.setItem('accessToken', newAccessToken)
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return axiosInstance(originalRequest)
        }
      } catch {
        // Refresh failed → clear session
      }

      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')

      const tenantSlug = getTenantSlug()
      const redirectPath = tenantSlug
        ? `/auth/login?tenant=${tenantSlug}`
        : '/auth/login'

      // Don't redirect if already on auth page
      if (!window.location.pathname.startsWith('/auth/')) {
        window.location.href = redirectPath
      }

      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance