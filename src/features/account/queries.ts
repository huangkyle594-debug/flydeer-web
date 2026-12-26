import { queryOptions } from '@tanstack/react-query'
import {
  fetchDelegations,
  type DelegateRelation,
} from '@/features/account/api.ts'

export function delegationsQueryOptions(relation: DelegateRelation) {
  return queryOptions({
    queryKey: ['delegations', relation],
    queryFn: () => fetchDelegations(relation),
  })
}
