const DEFAULT_GATEWAY_URL = 'https://otmwcvgm47.execute-api.us-east-1.amazonaws.com'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_GATEWAY_URL
const MOCK_ENABLED = false

export const runtimeConfig = {
  apiBaseUrl: API_BASE_URL,
  mockEnabled: MOCK_ENABLED,
}
