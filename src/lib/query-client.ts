import { QueryClient } from '@tanstack/react-query'
import { ApiError, isAbortError } from '@/lib/http.ts'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failureCount, error) => {
        if (isAbortError(error)) return false
        if (error instanceof ApiError) {
          const retryable =
            error.status === 0 || error.status === 408 || error.status >= 500
          return retryable && failureCount < 1
        }
        return failureCount < 1
      },
      refetchOnWindowFocus: false,
    },
  },
})
