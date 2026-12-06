// 全应用共用一个 QueryClient。列表和详情的缓存、过期、失败重试都走这里的默认值。
import { QueryClient } from '@tanstack/react-query'
import { ApiError, ErrorCode } from '@/lib/http.ts'

// 业务码已经说明失败原因，再请求一次结果不会变。只重试断网，以及没有业务码的 5xx。
function retryQuery(failureCount: number, error: Error): boolean {
  // 最多再试 1 次。TanStack Query 默认会试 3 次。
  if (failureCount >= 1) return false
  if (!(error instanceof ApiError)) return false
  if (error.code === ErrorCode.NETWORK) return true
  return error.code === ErrorCode.UNKNOWN && error.httpStatus >= 500
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 60 秒内视为新鲜数据，组件重新挂载时不会再发同一条请求。
      staleTime: 60_000,
      retry: retryQuery,
      // 从别的标签页切回来时不自动重新请求。
      refetchOnWindowFocus: false,
    },
  },
})