import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { RefreshCwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import {
  BindPhoneDialog,
  BioDialog,
  CancelAccountDialog,
  CreateDelegateDialog,
  RenameDialog,
} from '@/components/account/account-dialogs.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx'
import {
  cancelCurrentAccount,
  logoutCurrentSession,
  saveProfile,
} from '@/features/auth/session.ts'
import { channelLabel, type UserProfile } from '@/features/auth/profile.ts'
import {
  acceptDelegation,
  counterpartName,
  createDelegation,
  formatDelegateTime,
  revokeDelegation,
  type DelegateRecord,
} from '@/features/account/api.ts'
import { delegationsQueryOptions } from '@/features/account/queries.ts'
import { apiErrorMessage } from '@/lib/http.ts'
import { useAppSelector } from '@/app/hooks.ts'

type DelegateTab = 'all' | 'outgoing' | 'incoming'

const DELEGATE_TABS: { value: DelegateTab; label: string; emptyText: string }[] = [
  { value: 'all', label: '全部', emptyText: '当前没有代理关系。' },
  { value: 'outgoing', label: '我代理的', emptyText: '当前没有我代理的关系。' },
  { value: 'incoming', label: '代理我的', emptyText: '当前没有代理我的关系。' },
]

function statusLabel(record: DelegateRecord) {
  if (record.status === 'ACCEPTED') return '代理中'
  if (record.status === 'REVOKE') return '已结束'
  return null
}

export function AccountPage() {
  const status = useAppSelector((state) => state.auth.status)
  const profile = useAppSelector((state) => state.auth.profile)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [bindOpen, setBindOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [bioOpen, setBioOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [delegateTab, setDelegateTab] = useState<DelegateTab>('all')

  const canManageDelegates = status === 'authenticated' && Boolean(profile?.verified)

  const outgoingQuery = useQuery({
    ...delegationsQueryOptions('DELEGATOR'),
    enabled: canManageDelegates,
  })
  const incomingQuery = useQuery({
    ...delegationsQueryOptions('DELEGATED'),
    enabled: canManageDelegates,
  })

  const createMutation = useMutation({
    mutationFn: createDelegation,
    onSuccess: async () => {
      setCreateOpen(false)
      toast.success('已发起代理申请')
      await queryClient.invalidateQueries({ queryKey: ['delegations'] })
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, '发起失败'))
    },
  })
  const acceptMutation = useMutation({
    mutationFn: acceptDelegation,
    onSuccess: async () => {
      toast.success('已同意代理申请')
      await queryClient.invalidateQueries({ queryKey: ['delegations'] })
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
      await queryClient.invalidateQueries({ queryKey: ['delegations'] })
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, '操作失败'))
    },
  })

  useEffect(() => {
    if (status === 'anonymous') {
      void navigate({ to: '/' })
    }
  }, [navigate, status])

  if (status === 'restoring' || !profile) {
    return (
      <section className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-5 px-4 py-6 md:px-6 md:py-10">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </section>
    )
  }

  const outgoing = outgoingQuery.data ?? []
  const incomingAll = incomingQuery.data ?? []
  const recordsByTab: Record<DelegateTab, DelegateRecord[]> = {
    all: [...outgoing, ...incomingAll].sort((a, b) => b.updatedAt - a.updatedAt),
    outgoing,
    incoming: incomingAll,
  }
  const listsLoading = outgoingQuery.isLoading || incomingQuery.isLoading
  const listsRefreshing = outgoingQuery.isFetching || incomingQuery.isFetching
  const listsError = outgoingQuery.error ?? incomingQuery.error
  const activeTab = DELEGATE_TABS.find((item) => item.value === delegateTab) ?? DELEGATE_TABS[0]
  const actionPending =
    acceptMutation.isPending || revokeMutation.isPending || createMutation.isPending

  function requireVerified() {
    if (profile?.verified) return true
    toast.message('请先绑定手机号', {
      description: '实名后才能修改资料或处理代理关系。',
    })
    setBindOpen(true)
    return false
  }

  async function copyUserId() {
    if (!profile) return
    await navigator.clipboard.writeText(String(profile.userId))
    toast.success('用户 ID 已复制')
  }

  async function refreshDelegations() {
    await Promise.all([outgoingQuery.refetch(), incomingQuery.refetch()])
  }

  async function handleLogout() {
    try {
      await logoutCurrentSession()
      toast.success('已退出登录')
      void navigate({ to: '/' })
    } catch (error) {
      toast.error(apiErrorMessage(error, '退出登录失败'))
    }
  }

  async function handleCancel() {
    setCancelling(true)
    try {
      await cancelCurrentAccount()
      setCancelOpen(false)
      toast.success('账号已注销')
      void navigate({ to: '/' })
    } catch (error) {
      toast.error(apiErrorMessage(error, '注销失败'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-5 px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-bold">账户</h1>
        <p className="text-sm text-muted-foreground">
          {profile.verified
            ? '查看当前账号资料，并管理与其他用户的代理关系。'
            : '查看当前账号资料，并完成实名认证。'}
        </p>
      </div>

      {!profile.verified ? (
        <Card className="bg-popover">
          <CardHeader>
            <CardTitle>实名认证</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              第三方登录的账号需要绑定手机号后才会变为已实名。改资料和代理操作前，请先完成绑定。
            </p>
            <Button
              type="button"
              className="w-fit"
              onClick={() => setBindOpen(true)}
            >
              绑定手机号
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className="bg-popover">
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <UserAvatar profile={profile} />
              <div>
                <p className="text-lg font-bold">{profile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.verified ? '已实名' : '未实名'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                onClick={() => {
                  if (!requireVerified()) return
                  setRenameOpen(true)
                }}
              >
                修改昵称
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (!requireVerified()) return
                  setBioOpen(true)
                }}
              >
                修改简介
              </Button>
              <Button type="button" variant="outline" onClick={() => void handleLogout()}>
                退出登录
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setCancelOpen(true)}
              >
                注销账号
              </Button>
            </div>
          </div>
          <ProfileFacts profile={profile} onCopy={() => void copyUserId()} />
        </CardContent>
      </Card>

      {profile.verified ? (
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
              {listsLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : listsError ? (
                <p className="text-sm text-destructive">
                  {apiErrorMessage(listsError, '代理关系加载失败')}
                </p>
              ) : (
                <DelegateList
                  records={recordsByTab[delegateTab]}
                  userId={profile.userId}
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
              )}
            </Tabs>
          </CardContent>
        </Card>
      ) : null}

      <BindPhoneDialog
        open={bindOpen}
        onOpenChange={setBindOpen}
        onBound={() => {
          toast.success('手机号已绑定')
        }}
      />
      <RenameDialog
        open={renameOpen}
        profile={profile}
        onOpenChange={setRenameOpen}
        onSave={async (name) => {
          await saveProfile({ name })
          toast.success('昵称已更新')
        }}
      />
      <BioDialog
        open={bioOpen}
        profile={profile}
        onOpenChange={setBioOpen}
        onSave={async (bio) => {
          await saveProfile({ bio })
          toast.success('简介已更新')
        }}
      />
      <CreateDelegateDialog
        open={createOpen}
        pending={createMutation.isPending}
        onOpenChange={setCreateOpen}
        onSubmit={(delegatedUserId) => createMutation.mutate(delegatedUserId)}
      />
      <CancelAccountDialog
        open={cancelOpen}
        pending={cancelling}
        onOpenChange={setCancelOpen}
        onConfirm={() => {
          void handleCancel()
        }}
      />
    </section>
  )
}

function ProfileFacts({
  profile,
  onCopy,
}: {
  profile: UserProfile
  onCopy: () => void
}) {
  const facts = [
    {
      label: '用户 ID',
      value: String(profile.userId),
      action: (
        <Button type="button" variant="outline" size="sm" onClick={onCopy}>
          复制
        </Button>
      ),
    },
    { label: '登录渠道', value: channelLabel(profile.channel) },
    { label: '手机号', value: profile.phone ?? '未绑定' },
    { label: '简介', value: profile.bio?.trim() ? profile.bio : '暂无简介' },
  ]

  return (
    <dl className="flex flex-col gap-2 text-sm md:flex-row md:flex-wrap">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex w-full min-w-0 items-center gap-3 md:w-[calc(50%-0.25rem)]"
        >
          <dt className="w-20 shrink-0 text-muted-foreground">{fact.label}</dt>
          <dd className="flex min-w-0 flex-1 items-center gap-2">
            <span className="min-w-0 break-all">{fact.value}</span>
            {fact.action}
          </dd>
        </div>
      ))}
    </dl>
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
        const statusText = statusLabel(record)
        return (
          <div
            key={record.id}
            className="flex flex-col gap-3 rounded-[10px] bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-medium">{otherName}</p>
              <p className="text-xs text-muted-foreground">
                {formatDelegateTime(record.updatedAt)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {statusText ? (
                <span className="text-xs text-muted-foreground">{statusText}</span>
              ) : null}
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
