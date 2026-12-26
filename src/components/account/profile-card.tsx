import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Card, CardContent } from '@/components/ui/card.tsx'
import { channelLabel, type UserProfile } from '@/features/user/profile.ts'

interface ProfileCardProps {
  profile: UserProfile
  onRename: () => void
  onEditBio: () => void
  onLogout: () => void
  onCancel: () => void
  onCopyUserId: () => void
}

export function ProfileCard({
  profile,
  onRename,
  onEditBio,
  onLogout,
  onCancel,
  onCopyUserId,
}: ProfileCardProps) {
  const facts = [
    {
      label: '用户 ID',
      value: String(profile.userId),
      action: (
        <Button type="button" variant="outline" size="sm" onClick={onCopyUserId}>
          复制
        </Button>
      ),
    },
    { label: '登录渠道', value: channelLabel(profile.channel) },
    { label: '手机号', value: profile.phone ?? '未绑定' },
    { label: '简介', value: profile.bio?.trim() ? profile.bio : '暂无简介' },
  ]

  return (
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
            <Button type="button" onClick={onRename}>
              修改昵称
            </Button>
            <Button type="button" onClick={onEditBio}>
              修改简介
            </Button>
            <Button type="button" variant="outline" onClick={onLogout}>
              退出登录
            </Button>
            <Button type="button" variant="destructive" onClick={onCancel}>
              注销账号
            </Button>
          </div>
        </div>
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
      </CardContent>
    </Card>
  )
}
