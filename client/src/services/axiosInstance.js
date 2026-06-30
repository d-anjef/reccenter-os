import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const axiosInstance = axios.create({
  baseURL        : BASE_URL,
  withCredentials: true,
  headers        : { 'Content-Type': 'application/json' },
})

const getTenantSlug = () => {
  const host = window.location.hostname
  if ((host.endsWith('.reccenteros.xyz') || host.endsWith('.reccenteros.com')) &&
      !host.startsWith('www.') && !host.startsWith('app.')) {
    return host.replace('.reccenteros.xyz', '').replace('.reccenteros.com', '')
  }
  const params = new URLSearchParams(window.location.search)
  const fromQuery = params.get('tenant')
  if (fromQuery) return fromQuery
  return sessionStorage.getItem('tenantSlug') ?? localStorage.getItem('tenantSlug')
}

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`

  const tenantSlug = getTenantSlug()
  if (tenantSlug) config.headers['X-Tenant-Slug'] = tenantSlug

  return config
})

let refreshPromise = null

const tryRefreshToken = async () => {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const storedRefresh = localStorage.getItem('refreshToken')

      const res = await axios.post(
        `${BASE_URL}/auth/refresh-token`,
        { refreshToken: storedRefresh },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            ...(storedRefresh && { 'X-Refresh-Token': storedRefresh }),
          },
        }
      )

      const data       = res.data?.data ?? res.data
      const newAccess  = data?.accessToken
      const newRefresh = data?.refreshToken

      if (newAccess) {
        localStorage.setItem('accessToken', newAccess)
        if (newRefresh) {
          localStorage.setItem('refreshToken', newRefresh)
        }
        return newAccess
      }

      return null
    } catch {
      return null
    } finally {
      setTimeout(() => { refreshPromise = null }, 100)
    }
  })()

  return refreshPromise
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status          = error.response?.status

    if (status === 403) {
      const errors       = error.response?.data?.errors
      const isFirstLogin = Array.isArray(errors) && errors.some((e) => e.code === 'FIRST_LOGIN')

      if (isFirstLogin && !window.location.pathname.includes('change-password')) {
        const tenantSlug = getTenantSlug()
        const target = tenantSlug
          ? `/tenant-auth/change-password?forced=true`
          : `/auth/change-password?forced=true`
        window.location.href = target
        return Promise.reject(error)
      }
    }

    if (status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/')) {
      originalRequest._retry = true

      const newToken = await tryRefreshToken()
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return axiosInstance(originalRequest)
      }

      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      window.location.href = getTenantSlug() ? `/tenant-auth/login` : '/auth/login'
    }

    return Promise.reject(error)
  }
)

export default axiosInstance