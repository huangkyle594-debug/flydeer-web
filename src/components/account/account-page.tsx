import { useEffect, useState, useSyncExternalStore } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import {
  BindPhoneDialog,
  CancelAccountDialog,
  RenameDialog,
} from '@/components/account/account-dialogs.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.tsx'
import { Input } from '@/components/ui/input.tsx'
import { logout, updateProfile } from '@/features/auth/auth-slice.ts'
import {
  channelLabel,
  type UserProfile,
} from '@/features/auth/profile.ts'
import {
  acceptDelegate,
  clearDelegatesFor,
  counterpartId,
  createDelegate,
  ensureDelegateSeed,
  formatDelegateTime,
  getDelegates,
  revokeDelegate,
  subscribeDelegates,
  type DelegateRecord,
} from '@/features/account/delegate-store.ts'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'

const PREVIEW_PROFILE: UserProfile = {
  userId: 10086001,
  channel: 'PHONE',
  name: '小鹭',
  verified: true,
  phone: '138****5678',
}

function statusLabel(record: DelegateRecord, userId: number) {
  if (record.status === 'ACCEPTED') return '代理中'
  if (record.status === 'REVOKE') return '已结束'
  return record.delegatorId === userId ? '等待对方同意' : '待同意'
}

export function AccountPage() {
  const storedProfile = useAppSelector((state) => state.auth.profile)
  const profile = storedProfile ?? PREVIEW_PROFILE
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const relations = useSyncExternalStore(subscribeDelegates, getDelegates, getDelegates)
  const [targetId, setTargetId] = useState('')
  const [bindOpen, setBindOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  useEffect(() => {
    ensureDelegateSeed(profile.userId)
  }, [profile.userId])

  const pendingIncoming = relations.filter(
    (item) => item.delegatedId === profile.userId && item.status === 'PENDING',
  )
  const outgoing = relations.filter((item) => item.delegatorId === profile.userId)
  const incoming = relations.filter(
    (item) => item.delegatedId === profile.userId && item.status !== 'PENDING',
  )

  function requireLogin() {
    if (storedProfile) return true
    toast.message('当前是预览数据', {
      description: '登录后会改成你自己的账号资料。',
    })
    return false
  }

  async function copyUserId() {
    await navigator.clipboard.writeText(String(profile.userId))
    toast.success('用户 ID 已复制')
  }

  function handleCreate() {
    const delegatedId = Number(targetId)
    if (!Number.isInteger(delegatedId) || delegatedId <= 0) {
      toast.error('请输入对方的用户 ID')
      return
    }
    try {
      createDelegate(profile.userId, delegatedId)
      setTargetId('')
      toast.success('已发起代理申请')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发起失败')
    }
  }

  function handleLogout() {
    if (!storedProfile) {
      toast.message('当前未登录')
      return
    }
    dispatch(logout())
    toast.success('已退出登录')
    void navigate({ to: '/' })
  }

  function handleCancel() {
    if (!requireLogin() || !storedProfile) return
    clearDelegatesFor(storedProfile.userId)
    dispatch(logout())
    setCancelOpen(false)
    toast.success('账号已注销')
    void navigate({ to: '/' })
  }

  return (
    <section className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-5 px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-bold">账户</h1>
        <p className="text-sm text-muted-foreground">
          查看当前账号资料，并管理与其他用户的代理关系。
        </p>
      </div>

      {!profile.verified ? (
        <Card className="bg-popover">
          <CardHeader>
            <CardTitle>实名认证</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              第三方登录的账号需要绑定手机号后才会变为已实名。当前先展示全部账户内容。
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
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <UserAvatar profile={profile} />
              <div>
                <p className="text-lg font-bold">{profile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.verified ? '已实名' : '未实名'}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRenameOpen(true)}
            >
              修改昵称
            </Button>
          </div>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-3">
              <dt className="w-20 text-muted-foreground">用户 ID</dt>
              <dd className="flex items-center gap-2">
                {profile.userId}
                <Button type="button" variant="outline" size="sm" onClick={() => void copyUserId()}>
                  复制
                </Button>
              </dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 text-muted-foreground">登录渠道</dt>
              <dd>{channelLabel(profile.channel)}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 text-muted-foreground">实名状态</dt>
              <dd>{profile.verified ? '已实名' : '未实名'}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-20 text-muted-foreground">手机号</dt>
              <dd>{profile.phone ?? '未绑定'}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card className="bg-popover">
        <CardHeader>
          <CardTitle>申请代理</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            填写对方的用户 ID。对方同意后，你可以管理对方已有的图集和图。
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              inputMode="numeric"
              placeholder="对方用户 ID"
              value={targetId}
              onChange={(event) =>
                setTargetId(event.target.value.replace(/\D/g, ''))
              }
            />
            <Button type="button" onClick={handleCreate}>
              发起申请
            </Button>
          </div>
        </CardContent>
      </Card>

      <DelegateSection
        title="待我处理"
        description="没有站内通知，需要在这里处理别人向你发起的申请。"
        records={pendingIncoming}
        userId={profile.userId}
        emptyText="当前没有待处理的申请。"
        onAccept={(record) => {
          acceptDelegate(record.delegatorId, record.delegatedId)
          toast.success('已同意代理申请')
        }}
        onReject={(record) => {
          revokeDelegate(record.delegatorId, record.delegatedId)
          toast.success('已拒绝代理申请')
        }}
      />
      <DelegateSection
        title="我代理的"
        description="你发出的申请，以及你正在代理的人。"
        records={outgoing}
        userId={profile.userId}
        emptyText="当前没有我代理的关系。"
        onRevoke={(record) => {
          revokeDelegate(record.delegatorId, record.delegatedId)
          toast.success('已撤销代理关系')
        }}
        onReapply={(record) => {
          createDelegate(record.delegatorId, record.delegatedId)
          toast.success('已再次发起申请')
        }}
      />
      <DelegateSection
        title="代理我的"
        description="别人向你发起的申请，以及正在代理你的人。"
        records={incoming}
        userId={profile.userId}
        emptyText="当前没有代理我的关系。"
        onRevoke={(record) => {
          revokeDelegate(record.delegatorId, record.delegatedId)
          toast.success('已撤销代理关系')
        }}
      />

      <Card className="bg-popover">
        <CardHeader>
          <CardTitle>账号操作</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            登出只结束当前会话。注销会删除当前账号，并清掉相关代理关系。
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={handleLogout}>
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
        </CardContent>
      </Card>

      <BindPhoneDialog
        open={bindOpen}
        onOpenChange={setBindOpen}
        onBound={(phone) => {
          if (!storedProfile) {
            toast.message('当前是预览数据')
            return
          }
          dispatch(
            updateProfile({
              ...storedProfile,
              phone,
              verified: true,
            }),
          )
          toast.success('手机号已绑定')
        }}
      />
      <RenameDialog
        open={renameOpen}
        profile={profile}
        onOpenChange={setRenameOpen}
        onSave={(name) => {
          if (!storedProfile) {
            toast.message('当前是预览数据')
            return
          }
          dispatch(updateProfile({ ...storedProfile, name }))
          toast.success('昵称已更新')
        }}
      />
      <CancelAccountDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onConfirm={handleCancel}
      />
    </section>
  )
}

interface DelegateSectionProps {
  title: string
  description: string
  records: DelegateRecord[]
  userId: number
  emptyText: string
  onAccept?: (record: DelegateRecord) => void
  onReject?: (record: DelegateRecord) => void
  onRevoke?: (record: DelegateRecord) => void
  onReapply?: (record: DelegateRecord) => void
}

function DelegateSection({
  title,
  description,
  records,
  userId,
  emptyText,
  onAccept,
  onReject,
  onRevoke,
  onReapply,
}: DelegateSectionProps) {
  return (
    <Card className="bg-popover">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{description}</p>
        {records.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          records.map((record) => {
            const otherId = counterpartId(record, userId)
            return (
              <div
                key={`${record.delegatorId}-${record.delegatedId}`}
                className="flex flex-col gap-3 rounded-[10px] bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium">用户 {otherId}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDelegateTime(record.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {statusLabel(record, userId)}
                  </span>
                  {record.status === 'PENDING' && onAccept ? (
                    <Button type="button" size="sm" onClick={() => onAccept(record)}>
                      同意
                    </Button>
                  ) : null}
                  {record.status === 'PENDING' && onReject ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onReject(record)}
                    >
                      拒绝
                    </Button>
                  ) : null}
                  {record.status !== 'REVOKE' && onRevoke ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onRevoke(record)}
                    >
                      撤销
                    </Button>
                  ) : null}
                  {record.status === 'REVOKE' && onReapply ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onReapply(record)}
                    >
                      再次申请
                    </Button>
                  ) : null}
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
