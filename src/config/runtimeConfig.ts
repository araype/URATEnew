const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001'
const MOCK_ENABLED = true

export const runtimeConfig = {
  apiBaseUrl: API_BASE_URL,
  mockEnabled: MOCK_ENABLED,
}
