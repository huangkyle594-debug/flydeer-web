import { env } from '@/lib/env.ts'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`)

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`)
  }

  return response.json() as Promise<T>
}

export async function fetchPublicJson<T>(path: string): Promise<T> {
  const response = await fetch(path)

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`)
  }

  return response.json() as Promise<T>
}

export async function fetchPublicText(path: string): Promise<string> {
  const response = await fetch(path)

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`)
  }

  return response.text()
}
