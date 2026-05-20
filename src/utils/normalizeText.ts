export const normalizeText = (value: string): string => {
  if (!value || (!value.includes('Ã') && !value.includes('Â'))) return value

  try {
    const bytes = Uint8Array.from(value.split('').map((char) => char.charCodeAt(0)))
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
    return decoded || value
  } catch {
    return value
  }
}
