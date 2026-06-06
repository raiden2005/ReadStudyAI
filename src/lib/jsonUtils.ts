export function safeJsonParse<T>(json: string | string[]): T {
  if (Array.isArray(json)) {
    return json as T
  }
  try {
    return JSON.parse(json) as T
  } catch {
    return [] as T
  }
}
