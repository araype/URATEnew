import axios from 'axios'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const extractFromPayload = (payload: unknown): string | null => {
  if (!isRecord(payload)) return null

  const candidates = ['message', 'error', 'detail', 'mensaje']
  for (const key of candidates) {
    const value = payload[key]
    if (typeof value === 'string' && value.trim()) return value
  }

  return null
}

const parseJsonString = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const fromPayload = extractFromPayload(error.response?.data)
    if (fromPayload) return fromPayload

    if (error.response?.status) {
      return `HTTP ${error.response.status}${error.response.statusText ? ` - ${error.response.statusText}` : ''}`
    }

    if (error.message) {
      const parsed = parseJsonString(error.message)
      const fromParsed = extractFromPayload(parsed)
      if (fromParsed) return fromParsed
      return error.message
    }
  }

  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}
