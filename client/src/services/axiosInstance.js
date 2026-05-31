import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

const axiosInstance = axios.create({
  baseURL        : BASE_URL,
  withCredentials: true,
  headers        : { 'Content-Type': 'application/json' },
})

// ── Request interceptor — attach access token + centerId ──────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = 'Bearer ' + token

    // Attach centerId from stored user
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        if (user.centerId) {
          config.headers['X-Center-ID'] = user.centerId
        }
      } catch { /* ignore */ }
    }

    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor — handle 401, refresh token ─────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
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
        window.location.href = '/auth/login'
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default axiosInstance