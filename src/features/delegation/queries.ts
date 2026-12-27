import {queryOptions} from '@tanstack/react-query'
import {type DelegateRelation, fetchDelegations,} from '@/features/delegation/api.ts'

export const delegationsQueryKey = ['delegations'] as const

export function delegationsQueryOptions(relation: DelegateRelation) {
    return queryOptions({
        queryKey: [...delegationsQueryKey, relation],
        queryFn: ({signal}) => fetchDelegations(relation, undefined, {signal}),
    })
}
