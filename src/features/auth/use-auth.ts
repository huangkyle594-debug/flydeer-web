import { useQuery } from '@tanstack/react-query'
import { useAppSelector } from '@/app/hooks.ts'
import { currentUserQueryOptions } from '@/features/user/queries.ts'

export function useAuthStatus() {
  return useAppSelector((state) => state.auth.status)
}

export function useCurrentUser() {
  const status = useAuthStatus()
  const query = useQuery({
    ...currentUserQueryOptions,
    enabled: status === 'authenticated',
  })

  return {
    status,
    profile: status === 'authenticated' ? (query.data ?? null) : null,
    error: status === 'authenticated' ? query.error : null,
    isLoading:
      status === 'restoring' ||
      (status === 'authenticated' && query.isPending && !query.data),
  }
}
