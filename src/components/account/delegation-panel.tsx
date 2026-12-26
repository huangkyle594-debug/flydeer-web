import { useState } from 'react'
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { RefreshCwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button.tsx'
import { Card, CardContent } from '@/components/ui/card.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx'
import { CreateDelegateDialog } from '@/components/account/create-delegate-dialog.tsx'
import {
  acceptDelegation,
  createDelegation,
  revokeDelegation,
  type DelegateRecord,
} from '@/features/delegation/api.ts'
import {
  counterpartName,
  delegateStatusLabel,
  formatDelegateTime,
} from '@/features/delegation/format.ts'
import {
  delegationsQueryKey,
  delegationsQueryOptions,
} from '@/features/delegation/queries.ts'
import { apiErrorMessage } from '@/lib/http.ts'

type DelegateTab = 'all' | 'outgoing' | 'incoming'

const DELEGATE_TABS: { value: DelegateTab; label: string; emptyText: string }[] = [
  { value: 'all', label: '全部', emptyText: '当前没有代理关系。' },
  { value: 'outgoing', label: '我代理的', emptyText: '当前没有我代理的关系。' },
  { value: 'incoming', label: '代理我的', emptyText: '当前没有代理我的关系。' },
]

export function DelegationPanel({ userId }: { userId: number }) {
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [delegateTab, setDelegateTab] = useState<DelegateTab>('all')
  const outgoingQuery = useSuspenseQuery(delegationsQueryOptions('DELEGATOR'))
  const incomingQuery = useSuspenseQuery(delegationsQueryOptions('DELEGATED'))

  const createMutation = useMutation({
    mutationFn: createDelegation,
    onSuccess: async () => {
      setCreateOpen(false)
      toast.success('已发起代理申请')
      await queryClient.invalidateQueries({ queryKey: delegationsQueryKey })
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, '发起失败'))
    },
  })
  const acceptMutation = useMutation({
    mutationFn: acceptDelegation,
    onSuccess: async () => {
      toast.success('已同意代理申请')
      await queryClient.invalidateQueries({ queryKey: delegationsQueryKey })
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, '同意失败'))
    },
  })
  const revokeMutation = useMutation({
    mutationFn: ({ id, message }: { id: number; message: string }) =>
      revokeDelegation(id).then(() => message),
    onSuccess: async (message) => {
      toast.success(message)
      await queryClient.invalidateQueries({ queryKey: delegationsQueryKey })
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, '操作失败'))
    },
  })

  const outgoing = outgoingQuery.data
  const incomingAll = incomingQuery.data
  const recordsByTab: Record<DelegateTab, DelegateRecord[]> = {
    all: [...outgoing, ...incomingAll].sort((a, b) => b.updatedAt - a.updatedAt),
    outgoing,
    incoming: incomingAll,
  }
  const listsRefreshing = outgoingQuery.isFetching || incomingQuery.isFetching
  const activeTab = DELEGATE_TABS.find((item) => item.value === delegateTab) ?? DELEGATE_TABS[0]
  const actionPending =
    acceptMutation.isPending || revokeMutation.isPending || createMutation.isPending

  async function refreshDelegations() {
    await Promise.all([outgoingQuery.refetch(), incomingQuery.refetch()])
  }

  return (
    <Card className="bg-popover">
      <CardContent>
        <Tabs
          value={delegateTab}
          onValueChange={(value) => setDelegateTab(value as DelegateTab)}
          className="gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-0.5">
              <TabsList>
                {DELEGATE_TABS.map((item) => (
                  <TabsTrigger key={item.value} value={item.value}>
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="刷新代理关系"
                disabled={listsRefreshing}
                onClick={() => void refreshDelegations()}
              >
                {listsRefreshing ? <Spinner /> : <RefreshCwIcon />}
              </Button>
            </div>
            <Button
              type="button"
              className="shrink-0"
              onClick={() => setCreateOpen(true)}
            >
              发起申请
            </Button>
          </div>
          <DelegateList
            records={recordsByTab[delegateTab]}
            userId={userId}
            emptyText={activeTab.emptyText}
            pending={actionPending}
            onAccept={(record) => acceptMutation.mutate(record.id)}
            onReject={(record) =>
              revokeMutation.mutate({ id: record.id, message: '已拒绝代理申请' })
            }
            onRevoke={(record) =>
              revokeMutation.mutate({ id: record.id, message: '已撤销代理关系' })
            }
            onReapply={(record) => createMutation.mutate(record.delegatedId)}
          />
        </Tabs>
      </CardContent>
      <CreateDelegateDialog
        open={createOpen}
        pending={createMutation.isPending}
        onOpenChange={setCreateOpen}
        onSubmit={(delegatedUserId) => createMutation.mutate(delegatedUserId)}
      />
    </Card>
  )
}

function DelegateList({
  records,
  userId,
  emptyText,
  pending,
  onAccept,
  onReject,
  onRevoke,
  onReapply,
}: {
  records: DelegateRecord[]
  userId: number
  emptyText: string
  pending: boolean
  onAccept: (record: DelegateRecord) => void
  onReject: (record: DelegateRecord) => void
  onRevoke: (record: DelegateRecord) => void
  onReapply: (record: DelegateRecord) => void
}) {
  if (records.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>
  }

  return (
    <div className="flex flex-col gap-3">
      {records.map((record) => {
        const otherName = counterpartName(record, userId)
        const isMine = record.delegatorId === userId
        const statusText = delegateStatusLabel(record, userId)
        return (
          <div
            key={record.id}
            className="flex flex-col gap-3 rounded-lg bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-medium">{otherName}</p>
              <p className="text-xs text-muted-foreground">
                {formatDelegateTime(record.updatedAt)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground">{statusText}</span>
              {record.status === 'PENDING' && !isMine ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    disabled={pending}
                    onClick={() => onAccept(record)}
                  >
                    同意
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => onReject(record)}
                  >
                    拒绝
                  </Button>
                </>
              ) : null}
              {record.status !== 'REVOKE' && (isMine || record.status === 'ACCEPTED') ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => onRevoke(record)}
                >
                  撤销
                </Button>
              ) : null}
              {record.status === 'REVOKE' && isMine ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => onReapply(record)}
                >
                  再次申请
                </Button>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}
