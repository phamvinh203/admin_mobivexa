import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearAuthSession, getAccessToken, getRefreshToken, setTokens } from '../utils/auth'
import type { RefreshResponse } from '../services/AuthServices/AuthTypes'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const axiosInstance = axios.create({ baseURL })

axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let refreshPromise: Promise<string> | null = null

// Dùng axios "trần" (không qua axiosInstance) để tránh vòng lặp gọi lại interceptor khi refresh token cũng hết hạn.
async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    throw new Error('Không có refresh token')
  }

  const { data } = await axios.post<RefreshResponse>(`${baseURL}/auth/refresh`, { refreshToken })
  setTokens(data.accessToken, data.refreshToken)
  return data.accessToken
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined
    // refreshAccessToken() luôn dùng axios trần nên request refresh không bao giờ lọt qua interceptor này.
    const isLoginRequest = originalRequest?.url?.includes('/auth/login')

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isLoginRequest) {
      originalRequest._retry = true

      try {
        refreshPromise ??= refreshAccessToken()
        const newAccessToken = await refreshPromise
        refreshPromise = null

        originalRequest.headers.set('Authorization', `Bearer ${newAccessToken}`)
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        refreshPromise = null
        clearAuthSession()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export default axiosInstance
