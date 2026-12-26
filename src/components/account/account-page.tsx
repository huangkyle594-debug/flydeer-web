import { Suspense, useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { BindPhoneDialog } from '@/components/account/bind-phone-dialog.tsx'
import { BioDialog } from '@/components/account/bio-dialog.tsx'
import { CancelAccountDialog } from '@/components/account/cancel-account-dialog.tsx'
import { DelegationPanel } from '@/components/account/delegation-panel.tsx'
import { ProfileCard } from '@/components/account/profile-card.tsx'
import { RenameDialog } from '@/components/account/rename-dialog.tsx'
import { VerificationCard } from '@/components/account/verification-card.tsx'
import { AccountSkeleton } from '@/components/account/account-skeleton.tsx'
import { PageShell } from '@/components/layout/page-shell.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { useCurrentUser } from '@/features/auth/use-auth.ts'
import { logoutCurrentSession } from '@/features/auth/session.ts'
import { cancelCurrentAccount, saveProfile } from '@/features/user/actions.ts'
import { apiErrorMessage } from '@/lib/http.ts'

export function AccountPage() {
  const { status, profile, isLoading, error } = useCurrentUser()
  const navigate = useNavigate()
  const [bindOpen, setBindOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [bioOpen, setBioOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (status === 'anonymous') {
      void navigate({ to: '/' })
    }
  }, [navigate, status])

  if (isLoading) {
    return <AccountSkeleton />
  }

  if (error || !profile) {
    return (
      <PageShell width="narrow" className="py-6 md:py-10">
        <p className="text-sm text-destructive">
          {apiErrorMessage(error, '账户信息加载失败，请稍后重试。')}
        </p>
      </PageShell>
    )
  }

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

  async function handleLogout() {
    await logoutCurrentSession()
    toast.success('已退出登录')
    void navigate({ to: '/' })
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
    <PageShell width="narrow" className="gap-5 py-6 md:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-bold">账户</h1>
        <p className="text-sm text-muted-foreground">
          {profile.verified
            ? '查看当前账号资料，并管理与其他用户的代理关系。'
            : '查看当前账号资料，并完成实名认证。'}
        </p>
      </div>

      {!profile.verified ? (
        <VerificationCard onBind={() => setBindOpen(true)} />
      ) : null}

      <ProfileCard
        profile={profile}
        onRename={() => {
          if (!requireVerified()) return
          setRenameOpen(true)
        }}
        onEditBio={() => {
          if (!requireVerified()) return
          setBioOpen(true)
        }}
        onLogout={() => void handleLogout()}
        onCancel={() => setCancelOpen(true)}
        onCopyUserId={() => void copyUserId()}
      />

      {profile.verified ? (
        <Suspense fallback={<Skeleton className="h-32 w-full rounded-xl" />}>
          <DelegationPanel userId={profile.userId} />
        </Suspense>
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
      <CancelAccountDialog
        open={cancelOpen}
        pending={cancelling}
        onOpenChange={setCancelOpen}
        onConfirm={() => {
          void handleCancel()
        }}
      />
    </PageShell>
  )
}
