// 封装 fetch。调用方只传路径，根地址来自 env.apiBaseUrl。
import { env } from '@/lib/env.ts'

// 状态码不是 2xx 时抛出。status 留给调用方区分未找到、服务端错误等。
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    // 继承 Error 后，日志里的 name 仍可能是 Error，这里改成类名。
    this.name = 'ApiError'
    this.status = status
  }
}

// T 是响应 JSON 的类型，只给 TypeScript 用，运行时不会检查字段是否真的存在。
export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`)

  // ok 表示状态码在 200–299。失败时不解析响应体，直接带上状态码抛出。
  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`)
  }

  return response.json() as Promise<T>
}