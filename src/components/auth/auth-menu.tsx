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
import { Field, FieldError, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import { LoginDialog } from '@/components/auth/login-dialog.tsx'
import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import { useCurrentUser } from '@/features/auth/use-auth.ts'
import { logoutCurrentSession } from '@/features/auth/session.ts'
import { saveProfile } from '@/features/user/actions.ts'
import { type UserProfile } from '@/features/user/profile.ts'
import {
  MAX_BIO_LENGTH,
  MAX_NICKNAME_LENGTH,
  validateBio,
  validateNickname,
} from '@/features/user/profile-rules.ts'
import { apiErrorMessage } from '@/lib/http.ts'
import { cn } from '@/lib/utils.ts'

export function AuthMenu() {
  const { status, profile, isLoading, error } = useCurrentUser()
  const [loginOpen, setLoginOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  if (status === 'restoring' || isLoading) {
    return <Skeleton className="h-8 w-16 rounded-lg" />
  }

  if (error) {
    return <span className="text-xs text-destructive">资料加载失败</span>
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
              void logoutCurrentSession().then(() => {
                toast.success('已退出登录')
              })
            }}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <>
      <Button type="button" className="h-8 max-w-[140px] px-2.5" onClick={() => setLoginOpen(true)}>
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
                ? 'bg-success text-success-foreground'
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
          label="昵称"
          value={profile.name}
          maxLength={MAX_NICKNAME_LENGTH}
          validate={validateNickname}
          disabled={!profile.verified}
          disabledMessage="绑定手机号后才能修改昵称"
          onSave={async (name) => {
            await saveField({ name }, '昵称已更新')
          }}
        />
        <EditableField
          id="profile-menu-bio"
          label="简介"
          value={bio}
          maxLength={MAX_BIO_LENGTH}
          multiline
          allowEmpty
          validate={validateBio}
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
        <Button asChild className="h-8 w-full">
          <Link to="/account" onClick={onAccount}>
            账户管理
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-8 w-full"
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
  validate,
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
  validate: (value: string) => string | null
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
    const validationError = allowEmpty && !nextValue ? null : validate(draft)
    if (validationError) {
      setError(validationError)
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
