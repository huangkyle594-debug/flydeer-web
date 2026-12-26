// 全应用共用一个 QueryClient。列表和详情的缓存、过期、失败重试都走这里的默认值。
import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/http.ts'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 60 秒内视为新鲜数据，组件重新挂载时不会再发同一条请求。
      staleTime: 60_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status < 500) return false
        return failureCount < 1
      },
      // 从别的标签页切回来时不自动重新请求。
      refetchOnWindowFocus: false,
    },
  },
})
