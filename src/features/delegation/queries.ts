import { queryOptions } from '@tanstack/react-query'
import {
  fetchDelegations,
  type DelegateRelation,
} from '@/features/delegation/api.ts'

export const delegationsQueryKey = ['delegations'] as const

export function delegationsQueryOptions(relation: DelegateRelation) {
  return queryOptions({
    queryKey: [...delegationsQueryKey, relation],
    queryFn: () => fetchDelegations(relation),
  })
}
