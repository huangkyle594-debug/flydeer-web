import { request } from '@/lib/http.ts'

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
) {
  const params = new URLSearchParams()
  params.set('relation', relation)
  statuses?.forEach((status) => params.append('status', status))
  return request<DelegateRecord[]>(`/api/v1/delegations?${params.toString()}`)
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

export function counterpartName(record: DelegateRecord, userId: number) {
  return record.delegatorId === userId ? record.delegatedName : record.delegatorName
}

export function formatDelegateTime(value: number) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
