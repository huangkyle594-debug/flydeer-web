export type DelegateStatus = 'PENDING' | 'ACCEPTED' | 'REVOKE'
export type DelegateRelation = 'DELEGATOR' | 'DELEGATED'

export interface DelegateRecord {
  delegatorId: number
  delegatedId: number
  status: DelegateStatus
  updatedAt: string
}

const STORAGE_KEY = 'flydeer.delegates'

function nowIso() {
  return new Date().toISOString()
}

function isRecord(value: unknown): value is DelegateRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<DelegateRecord>
  return (
    typeof record.delegatorId === 'number' &&
    typeof record.delegatedId === 'number' &&
    (record.status === 'PENDING' ||
      record.status === 'ACCEPTED' ||
      record.status === 'REVOKE') &&
    typeof record.updatedAt === 'string'
  )
}

function readAll(): DelegateRecord[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isRecord) : []
  } catch {
    return []
  }
}

let relations = readAll()
const listeners = new Set<() => void>()

function emit() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(relations))
  listeners.forEach((listener) => listener())
}

export function subscribeDelegates(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getDelegates() {
  return relations
}

function seedFor(userId: number): DelegateRecord[] {
  return [
    {
      delegatorId: 10086022,
      delegatedId: userId,
      status: 'PENDING',
      updatedAt: '2026-12-20T13:14:00.000Z',
    },
    {
      delegatorId: userId,
      delegatedId: 10086033,
      status: 'PENDING',
      updatedAt: '2026-12-21T01:02:00.000Z',
    },
    {
      delegatorId: userId,
      delegatedId: 10086044,
      status: 'ACCEPTED',
      updatedAt: '2026-12-18T08:40:00.000Z',
    },
    {
      delegatorId: userId,
      delegatedId: 10086055,
      status: 'REVOKE',
      updatedAt: '2026-12-12T03:08:00.000Z',
    },
    {
      delegatorId: 10086066,
      delegatedId: userId,
      status: 'ACCEPTED',
      updatedAt: '2026-12-19T11:26:00.000Z',
    },
    {
      delegatorId: 10086077,
      delegatedId: userId,
      status: 'REVOKE',
      updatedAt: '2026-12-08T00:15:00.000Z',
    },
  ]
}

export function ensureDelegateSeed(userId: number) {
  const involved = relations.some(
    (item) => item.delegatorId === userId || item.delegatedId === userId,
  )
  if (involved) return
  relations = [...relations, ...seedFor(userId)]
  emit()
}

function findIndex(delegatorId: number, delegatedId: number) {
  return relations.findIndex(
    (item) =>
      item.delegatorId === delegatorId && item.delegatedId === delegatedId,
  )
}

export function createDelegate(delegatorId: number, delegatedId: number) {
  if (delegatorId === delegatedId) {
    throw new Error('不能向自己发起代理')
  }
  const index = findIndex(delegatorId, delegatedId)
  if (index >= 0) {
    const current = relations[index]
    if (current.status === 'PENDING' || current.status === 'ACCEPTED') {
      return current
    }
    const next = { ...current, status: 'PENDING' as const, updatedAt: nowIso() }
    relations = relations.map((item, itemIndex) =>
      itemIndex === index ? next : item,
    )
    emit()
    return next
  }

  const created: DelegateRecord = {
    delegatorId,
    delegatedId,
    status: 'PENDING',
    updatedAt: nowIso(),
  }
  relations = [...relations, created]
  emit()
  return created
}

export function acceptDelegate(delegatorId: number, delegatedId: number) {
  const index = findIndex(delegatorId, delegatedId)
  if (index < 0 || relations[index].status !== 'PENDING') {
    throw new Error('这条申请已经不能同意')
  }
  const next = {
    ...relations[index],
    status: 'ACCEPTED' as const,
    updatedAt: nowIso(),
  }
  relations = relations.map((item, itemIndex) =>
    itemIndex === index ? next : item,
  )
  emit()
  return next
}

export function revokeDelegate(delegatorId: number, delegatedId: number) {
  const index = findIndex(delegatorId, delegatedId)
  if (index < 0 || relations[index].status === 'REVOKE') {
    throw new Error('这条关系已经结束')
  }
  const next = {
    ...relations[index],
    status: 'REVOKE' as const,
    updatedAt: nowIso(),
  }
  relations = relations.map((item, itemIndex) =>
    itemIndex === index ? next : item,
  )
  emit()
  return next
}

export function clearDelegatesFor(userId: number) {
  relations = relations.filter(
    (item) => item.delegatorId !== userId && item.delegatedId !== userId,
  )
  emit()
}

export function relationsFor(
  userId: number,
  relation: DelegateRelation,
): DelegateRecord[] {
  return relations
    .filter((item) =>
      relation === 'DELEGATOR'
        ? item.delegatorId === userId
        : item.delegatedId === userId,
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function counterpartId(record: DelegateRecord, userId: number) {
  return record.delegatorId === userId ? record.delegatedId : record.delegatorId
}

export function formatDelegateTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
