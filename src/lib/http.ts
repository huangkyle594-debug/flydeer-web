// 全项目共用一个 axios 实例。根地址、超时和统一错误码都在这里处理。
import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'
import { env } from '@/lib/env.ts'

// 后端统一响应。code 为 0 才是成功，调用方要的内容在 data 里。
export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

// 只放前端要分支的码。其余业务码看响应里的 code，不必在这里列全。
export const ErrorCode = {
  SUCCESS: 0,
  // 未捕获的系统异常。后端用这个码，HTTP 状态往往仍是 500。
  UNKNOWN: 999999,
  // 请求没有到达服务器。这个码是前端补的，后端不会返回。
  NETWORK: -1,
} as const

// 失败都收成这一种错误。页面按 code 分支，HTTP 状态只作辅助。
export class ApiError extends Error {
  readonly code: number
  readonly httpStatus: number

  constructor(code: number, message: string, httpStatus: number) {
    super(message)
    // 继承 Error 后，日志里的 name 仍可能是 Error，这里改成类名。
    this.name = 'ApiError'
    this.code = code
    this.httpStatus = httpStatus
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
})

function isApiResult(body: unknown): body is ApiResult<unknown> {
  if (typeof body !== 'object' || body === null) return false
  const record = body as Record<string, unknown>
  return typeof record.code === 'number' && 'data' in record
}

http.interceptors.response.use(
  (response) => {
    const body: unknown = response.data
    // HTTP 成功时，业务码仍可能表示失败。这种响应当成错误抛出。
    if (isApiResult(body) && body.code !== ErrorCode.SUCCESS) {
      return Promise.reject(
        new ApiError(body.code, body.message || '请求失败', response.status),
      )
    }
    return response
  },
  (error: AxiosError<unknown>) => {
    // 取消的请求保持原样，避免被当成网络错误再试一次。
    if (error.code === 'ERR_CANCELED') return Promise.reject(error)

    if (!error.response) {
      return Promise.reject(
        new ApiError(ErrorCode.NETWORK, '网络异常，请检查网络后重试', 0),
      )
    }

    const { status, data } = error.response
    if (isApiResult(data)) {
      return Promise.reject(
        new ApiError(data.code, data.message || '请求失败', status),
      )
    }
    // 没有业务码时只能留下 HTTP 状态，例如练习接口返回的 404。
    return Promise.reject(
      new ApiError(ErrorCode.UNKNOWN, `请求失败（${status}）`, status),
    )
  },
)

// 正式接口拆掉信封，只返回 data。没有 code 的响应原样返回，当前的文章接口就是这种。
function payload<T>(body: ApiResult<T> | T): T {
  if (isApiResult(body)) return body.data as T
  return body as T
}

export async function apiGet<T>(
  path: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await http.get<ApiResult<T> | T>(path, config)
  return payload(response.data)
}

export async function apiPost<T>(
  path: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await http.post<ApiResult<T> | T>(path, data, config)
  return payload(response.data)
}

export async function apiPut<T>(
  path: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await http.put<ApiResult<T> | T>(path, data, config)
  return payload(response.data)
}

export async function apiPatch<T>(
  path: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await http.patch<ApiResult<T> | T>(path, data, config)
  return payload(response.data)
}

export async function apiDelete<T = null>(
  path: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await http.delete<ApiResult<T> | T>(path, config)
  return payload(response.data)
}
