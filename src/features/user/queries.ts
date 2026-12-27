import { queryOptions } from '@tanstack/react-query'
import { fetchCurrentUser } from '@/features/user/api.ts'

export const currentUserQueryKey = ['user', 'me'] as const

export const currentUserQueryOptions = queryOptions({
  queryKey: currentUserQueryKey,
  queryFn: ({ signal }) => fetchCurrentUser({ signal }),
})
