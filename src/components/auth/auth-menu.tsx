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
import { Textarea } from '@/components/ui/textarea.tsx'
import { LoginDialog } from '@/components/auth/login-dialog.tsx'
import { UserAvatar } from '@/components/auth/user-avatar.tsx'
import { logout, updateProfile } from '@/features/auth/auth-slice.ts'
import {
  DEFAULT_PROFILE_BIO,
  type UserProfile,
} from '@/features/auth/profile.ts'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'
import { cn } from 'cn'

const authButtonClassName =
  'h-8 max-w-[140px] rounded-[10px] px-2.5 py-1.5 text-sm hover:bg-primary/90'

const MAX_NAME_LENGTH = 20
const MAX_BIO_LENGTH = 200

export function AuthMenu() {
  const profile = useAppSelector((state) => state.auth.profile)
  const dispatch = useAppDispatch()
  const [loginOpen, setLoginOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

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
              dispatch(logout())
            }}
            onSave={(nextProfile) => {
              dispatch(updateProfile(nextProfile))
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

function displayBio(profile: UserProfile) {
  if (profile.bio == null) return DEFAULT_PROFILE_BIO
  return profile.bio
}

function ProfileCard({
  profile,
  onAccount,
  onLogout,
  onSave,
}: {
  profile: UserProfile
  onAccount: () => void
  onLogout: () => void
  onSave: (profile: UserProfile) => void
}) {
  const bio = displayBio(profile)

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
      <p className="text-xs leading-[18px] text-muted-foreground">
        {bio.trim() ? bio : '暂无简介'}
      </p>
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
          onSave={(name) => {
            onSave({ ...profile, name })
            toast.success('名称已更新')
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
          onSave={(nextBio) => {
            onSave({ ...profile, bio: nextBio })
            toast.success('简介已更新')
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
  onSave: (value: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState<string | null>(null)

  function startEdit() {
    setDraft(value)
    setError(null)
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setError(null)
  }

  function saveEdit() {
    const nextValue = draft.trim()
    if (!allowEmpty && !nextValue) {
      setError(emptyMessage)
      return
    }
    if (nextValue.length > maxLength) {
      setError(lengthMessage)
      return
    }
    if (nextValue !== value.trim()) {
      onSave(nextValue)
    }
    setEditing(false)
    setError(null)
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
      saveEdit()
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
          onChange={(event) => {
            setDraft(event.target.value)
            setError(null)
          }}
          onKeyDown={handleKeyDown}
        />
      )}
      {error ? <FieldError>{error}</FieldError> : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="xs" onClick={cancelEdit}>
          取消
        </Button>
        <Button type="button" size="xs" onClick={saveEdit}>
          保存
        </Button>
      </div>
    </Field>
  )
}
