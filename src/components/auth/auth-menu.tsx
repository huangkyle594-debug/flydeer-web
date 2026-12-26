import { useState, type KeyboardEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { PencilIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'
import {
  Field,
  FieldError,
  FieldLabel,
} from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import { LoginDialog } from '@/components/auth/login-dialog.tsx'
import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import { logoutCurrentSession, saveProfile } from '@/features/auth/session.ts'
import { type UserProfile } from '@/features/auth/profile.ts'
import { apiErrorMessage } from '@/lib/http.ts'
import { useAppSelector } from '@/app/hooks.ts'
import { cn } from 'cn'

const authButtonClassName =
  'h-8 max-w-[140px] rounded-[10px] px-2.5 py-1.5 text-sm hover:bg-primary/90'

const MAX_NAME_LENGTH = 10
const MAX_BIO_LENGTH = 200

export function AuthMenu() {
  const status = useAppSelector((state) => state.auth.status)
  const profile = useAppSelector((state) => state.auth.profile)
  const [loginOpen, setLoginOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  if (status === 'restoring') {
    return <Skeleton className="h-8 w-16 rounded-[10px]" />
  }

  if (profile) {
    return (
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={`${profile.name}的账号菜单`}
          >
            <UserAvatar profile={profile} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-[280px] rounded-xl border border-border bg-popover p-3 shadow-none ring-0"
        >
          <ProfileCard
            profile={profile}
            onAccount={() => setMenuOpen(false)}
            onLogout={() => {
              setMenuOpen(false)
              void logoutCurrentSession()
                .then(() => {
                  toast.success('已退出登录')
                })
                .catch((error: unknown) => {
                  toast.error(apiErrorMessage(error, '退出登录失败'))
                })
            }}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <>
      <Button
        type="button"
        className={authButtonClassName}
        onClick={() => setLoginOpen(true)}
      >
        登录
      </Button>
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} />
    </>
  )
}

function ProfileCard({
  profile,
  onAccount,
  onLogout,
}: {
  profile: UserProfile
  onAccount: () => void
  onLogout: () => void
}) {
  const bio = profile.bio ?? ''

  async function saveField(patch: { name?: string; bio?: string }, success: string) {
    try {
      await saveProfile(patch)
      toast.success(success)
    } catch (error) {
      toast.error(apiErrorMessage(error, '保存失败'))
      throw error
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <UserAvatar profile={profile} />
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm font-medium text-foreground">
            {profile.name}
          </p>
          <span
            className={cn(
              'inline-flex h-5 shrink-0 items-center rounded-full px-2 text-xs',
              profile.verified
                ? 'bg-[#16a34a] text-white'
                : 'bg-card text-muted-foreground ring-1 ring-border',
            )}
          >
            {profile.verified ? '已实名' : '未实名'}
          </span>
        </div>
      </div>
      <Separator />
      <div className="flex flex-col gap-2">
        <div className="flex gap-3 text-xs leading-[18px]">
          <p className="w-14 shrink-0 text-muted-foreground">ID</p>
          <p className="min-w-0 flex-1 text-foreground">{profile.userId}</p>
        </div>
        <EditableField
          id="profile-menu-name"
          label="名称"
          value={profile.name}
          maxLength={MAX_NAME_LENGTH}
          emptyMessage="请输入名称"
          lengthMessage={`名称最长 ${MAX_NAME_LENGTH} 个字符`}
          disabled={!profile.verified}
          disabledMessage="绑定手机号后才能修改名称"
          onSave={async (name) => {
            await saveField({ name }, '名称已更新')
          }}
        />
        <EditableField
          id="profile-menu-bio"
          label="简介"
          value={bio}
          maxLength={MAX_BIO_LENGTH}
          multiline
          allowEmpty
          emptyMessage=""
          lengthMessage={`简介最长 ${MAX_BIO_LENGTH} 个字符`}
          displayValue={bio.trim() ? bio : '暂无简介'}
          disabled={!profile.verified}
          disabledMessage="绑定手机号后才能修改简介"
          onSave={async (nextBio) => {
            await saveField({ bio: nextBio }, '简介已更新')
          }}
        />
      </div>
      <Separator />
      <div className="flex flex-col gap-2">
        <Button asChild className="h-8 w-full rounded-[10px]">
          <Link to="/account" onClick={onAccount}>
            账户管理
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-8 w-full rounded-[10px]"
          onClick={onLogout}
        >
          退出登录
        </Button>
      </div>
    </div>
  )
}

function EditableField({
  id,
  label,
  value,
  displayValue,
  maxLength,
  multiline = false,
  allowEmpty = false,
  emptyMessage,
  lengthMessage,
  disabled = false,
  disabledMessage,
  onSave,
}: {
  id: string
  label: string
  value: string
  displayValue?: string
  maxLength: number
  multiline?: boolean
  allowEmpty?: boolean
  emptyMessage: string
  lengthMessage: string
  disabled?: boolean
  disabledMessage?: string
  onSave: (value: string) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function startEdit() {
    if (disabled) {
      toast.message(disabledMessage ?? '当前不能修改')
      return
    }
    setDraft(value)
    setError(null)
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setError(null)
  }

  async function saveEdit() {
    const nextValue = draft.trim()
    if (!allowEmpty && !nextValue) {
      setError(emptyMessage)
      return
    }
    if (nextValue.length > maxLength) {
      setError(lengthMessage)
      return
    }
    if (nextValue === value.trim()) {
      setEditing(false)
      setError(null)
      return
    }

    setSaving(true)
    try {
      await onSave(nextValue)
      setEditing(false)
      setError(null)
    } catch (caught) {
      setError(apiErrorMessage(caught, '保存失败'))
    } finally {
      setSaving(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    event.stopPropagation()
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
      return
    }
    if (!multiline && event.key === 'Enter') {
      event.preventDefault()
      void saveEdit()
    }
  }

  if (!editing) {
    return (
      <div className="flex items-start gap-3 text-xs leading-[18px]">
        <p className="w-14 shrink-0 text-muted-foreground">{label}</p>
        <p className="min-w-0 flex-1 text-foreground">{displayValue ?? value}</p>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`编辑${label}`}
          onClick={startEdit}
        >
          <PencilIcon />
        </Button>
      </div>
    )
  }

  return (
    <Field data-invalid={error ? true : undefined} className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {multiline ? (
        <Textarea
          id={id}
          value={draft}
          maxLength={maxLength}
          aria-invalid={Boolean(error) || undefined}
          autoFocus
          disabled={saving}
          onChange={(event) => {
            setDraft(event.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <Input
          id={id}
          value={draft}
          maxLength={maxLength}
          aria-invalid={Boolean(error) || undefined}
          autoFocus
          disabled={saving}
          onChange={(event) => {
            setDraft(event.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
        />
      )}
      {error ? <FieldError>{error}</FieldError> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="xs" onClick={cancelEdit} disabled={saving}>
          取消
        </Button>
        <Button type="button" size="xs" onClick={() => void saveEdit()} disabled={saving}>
          保存
        </Button>
      </div>
    </Field>
  )
}
