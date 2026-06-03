// client/src/services/axiosInstance.js

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const axiosInstance = axios.create({
  baseURL        : BASE_URL,
  withCredentials: true,
  headers        : { 'Content-Type': 'application/json' },
})

// ─── Helper: resolve tenant slug from URL or sessionStorage ──────────────────
const getTenantSlug = () => {
  const host = window.location.hostname

  // Production subdomain: taukhel.reccenteros.com
  if (host.endsWith('.reccenteros.com') && !host.startsWith('www.')) {
    return host.replace('.reccenteros.com', '')
  }

  // Dev mode: localhost — check query, then sessionStorage fallback
  if (host === 'localhost' || host === '127.0.0.1') {
    const params       = new URLSearchParams(window.location.search)
    const fromQuery    = params.get('tenant')
    const fromStorage  = sessionStorage.getItem('tenantSlug')

    // Always prefer query (most recent), persist it
    if (fromQuery) {
      sessionStorage.setItem('tenantSlug', fromQuery)
      return fromQuery
    }

    return fromStorage
  }

  return null
}

// ── Request interceptor — attach access token + tenant headers ───────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = 'Bearer ' + token

    // ── X-Center-ID (logged-in users)
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.centerId) {
          config.headers['X-Center-ID'] = user.centerId
        }
      } catch { /* ignore */ }
    }

    // ── X-Tenant-Slug (subdomain or dev ?tenant=)
    const tenantSlug = getTenantSlug()
    if (tenantSlug) {
      config.headers['X-Tenant-Slug'] = tenantSlug
    }

    return config
  },
  (error) => Promise.reject(error)
)
// ── Response interceptor — handle 401 refresh + FIRST_LOGIN redirect ─────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isAuthEndpoint  = originalRequest.url?.includes('/auth/')

    // ✅ NEW: 403 FIRST_LOGIN → force redirect to change-password
    if (error.response?.status === 403) {
      const errors = error.response?.data?.errors
      const isFirstLogin = Array.isArray(errors) && errors.some((e) => e.code === 'FIRST_LOGIN')

      if (isFirstLogin && !window.location.pathname.includes('/change-password')) {
        const tenantSlug = sessionStorage.getItem('tenantSlug')
        const target = tenantSlug
          ? `/auth/change-password?forced=true&tenant=${tenantSlug}`
          : '/auth/change-password?forced=true'
        window.location.href = target
        return Promise.reject(error)
      }
    }

    // 401 → refresh token flow
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true

      try {
        const response = await axios.post(
          BASE_URL + '/auth/refresh-token',
          {},
          { withCredentials: true }
        )

        const newAccessToken = response.data.data.accessToken
        localStorage.setItem('accessToken', newAccessToken)
        originalRequest.headers.Authorization = 'Bearer ' + newAccessToken

        return axiosInstance(originalRequest)
      } catch {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')

        const tenantSlug   = sessionStorage.getItem('tenantSlug')
        const redirectPath = tenantSlug
          ? `/auth/login?tenant=${tenantSlug}`
          : '/auth/login'

        if (!window.location.pathname.startsWith('/auth/')) {
          window.location.href = redirectPath
        }
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)
export default axiosInstance