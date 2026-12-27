import { request, type HttpRequestOptions } from '@/lib/http.ts'

export type DelegateStatus = 'PENDING' | 'ACCEPTED' | 'REVOKE'
export type DelegateRelation = 'DELEGATOR' | 'DELEGATED'

export interface DelegateRecord {
  id: number
  delegatorId: number
  delegatorName: string
  delegatedId: number
  delegatedName: string
  status: DelegateStatus
  updatedAt: number
}

export function fetchDelegations(
  relation: DelegateRelation,
  statuses?: DelegateStatus[],
  options?: HttpRequestOptions,
) {
  const params = new URLSearchParams()
  params.set('relation', relation)
  statuses?.forEach((status) => params.append('status', status))
  return request<DelegateRecord[]>(
    `/api/v1/delegations?${params.toString()}`,
    options,
  )
}

export function createDelegation(delegatedUserId: number) {
  return request<DelegateRecord>('/api/v1/delegations', {
    method: 'POST',
    body: { delegatedUserId },
  })
}

export function acceptDelegation(id: number) {
  return request<DelegateRecord>(`/api/v1/delegations/${id}/acceptance`, {
    method: 'PUT',
  })
}

export function revokeDelegation(id: number) {
  return request<DelegateRecord>(`/api/v1/delegations/${id}`, {
    method: 'DELETE',
  })
}
