import axios from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'
import { runtimeConfig } from '../../config/runtimeConfig'

const gatewayBaseUrl = runtimeConfig.apiBaseUrl

const withGatewayPrefix = (prefix: string, fallback: string) => {
  if (!gatewayBaseUrl) return fallback
  return `${gatewayBaseUrl}${prefix}`
}

const ms1 = axios.create({
  baseURL: import.meta.env.VITE_MS1_URL ?? withGatewayPrefix('', 'http://localhost:3001'),
})

const ms2 = axios.create({
  baseURL: import.meta.env.VITE_MS2_URL ?? withGatewayPrefix('/academic', 'http://localhost:3002'),
})

const ms3 = axios.create({
  baseURL: import.meta.env.VITE_MS3_URL ?? withGatewayPrefix('/reviews', 'http://localhost:3003'),
})

const authInterceptor = (config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
}

ms1.interceptors.request.use(authInterceptor)
ms2.interceptors.request.use(authInterceptor)
ms3.interceptors.request.use(authInterceptor)

export { ms1, ms2, ms3 }
