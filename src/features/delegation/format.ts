import type {DelegateRecord} from '@/features/delegation/api.ts'

export function counterpartName(record: DelegateRecord, userId: number) {
    return record.delegatorId === userId
        ? record.delegatedName
        : record.delegatorName
}

export function formatDelegateTime(value: number) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return String(value)
    const pad = (part: number) => String(part).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function delegateStatusLabel(
    record: DelegateRecord,
    userId: number,
) {
    if (record.status === 'ACCEPTED') return '代理中'
    if (record.status === 'REVOKE') return '已结束'
    return record.delegatorId === userId ? '待对方同意' : '待同意'
}
