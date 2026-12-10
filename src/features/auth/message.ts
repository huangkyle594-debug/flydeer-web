import { isApiError } from '@/lib/http.ts'

export function messageFrom(error: unknown, fallback: string) {
  if (isApiError(error) && error.message.trim()) return error.message
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message
    if (typeof message === 'string' && message.trim()) return message
  }
  return fallback
}
