import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import { sendBindPhoneCode } from '@/features/auth/api.ts'
import { completeBindPhone } from '@/features/auth/session.ts'
import {
  CODE_PATTERN,
  PHONE_PATTERN,
  SEND_COOLDOWN_SECONDS,
  maskPhone,
  normalizePhone,
} from '@/features/auth/phone.ts'
import type { UserProfile } from '@/features/auth/profile.ts'
import { apiErrorMessage, apiFieldErrors } from '@/lib/http.ts'

interface BindPhoneDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBound: () => void
}

export function BindPhoneDialog({
  open,
  onOpenChange,
  onBound,
}: BindPhoneDialogProps) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sentPhone, setSentPhone] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [binding, setBinding] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  function reset() {
    setPhone('')
    setCode('')
    setSentPhone(null)
    setCooldown(0)
    setError(null)
    setSending(false)
    setBinding(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) reset()
  }

  async function handleSendCode() {
    if (sending || binding || cooldown > 0) return
    if (!PHONE_PATTERN.test(phone)) {
      setError('请输入正确的 11 位手机号')
      return
    }
    setSending(true)
    setError(null)
    try {
      await sendBindPhoneCode(phone)
      setSentPhone(phone)
      setCooldown(SEND_COOLDOWN_SECONDS)
      toast.success('验证码已发送', {
        description: `验证码已发送至 ${maskPhone(phone)}。`,
      })
    } catch (caught) {
      const fieldError = apiFieldErrors(caught).find((item) => item.field === 'phone')
      setError(fieldError?.message ?? apiErrorMessage(caught, '验证码发送失败'))
    } finally {
      setSending(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (binding || sending) return
    if (!PHONE_PATTERN.test(phone)) {
      setError('请输入正确的 11 位手机号')
      return
    }
    if (sentPhone !== phone) {
      setError('请先获取验证码')
      return
    }
    if (!CODE_PATTERN.test(code)) {
      setError('验证码不正确或已过期')
      return
    }

    setBinding(true)
    setError(null)
    try {
      await completeBindPhone(phone, code)
      onBound()
      handleOpenChange(false)
    } catch (caught) {
      const fieldErrors = apiFieldErrors(caught)
      setError(
        fieldErrors[0]?.message ?? apiErrorMessage(caught, '绑定失败，请稍后重试'),
      )
    } finally {
      setBinding(false)
    }
  }

  const busy = sending || binding

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>绑定手机号</DialogTitle>
          <DialogDescription>
            向手机号发送验证码，绑定成功后账号变为已实名。
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <Input
            inputMode="numeric"
            placeholder="手机号"
            value={phone}
            disabled={busy}
            onChange={(event) => {
              setPhone(normalizePhone(event.target.value))
              setError(null)
            }}
          />
          <div className="flex gap-2">
            <Input
              inputMode="numeric"
              placeholder="验证码"
              value={code}
              disabled={busy}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                setError(null)
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={busy || cooldown > 0}
              onClick={() => {
                void handleSendCode()
              }}
            >
              {sending ? '发送中' : cooldown > 0 ? `${cooldown}s` : '发送验证码'}
            </Button>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={busy}>
            {binding ? (
              <>
                <Spinner data-icon="inline-start" />
                绑定中
              </>
            ) : (
              '确认绑定'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface RenameDialogProps {
  open: boolean
  profile: UserProfile
  onOpenChange: (open: boolean) => void
  onSave: (name: string) => Promise<void>
}

export function RenameDialog({
  open,
  profile,
  onOpenChange,
  onSave,
}: RenameDialogProps) {
  const [name, setName] = useState(profile.name)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (nextOpen) {
      setName(profile.name)
      setError(null)
      setSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) {
      setError('请输入昵称')
      return
    }
    if (nextName.length > 10) {
      setError('昵称最长 10 个字符')
      return
    }
    setSaving(true)
    try {
      await onSave(nextName)
      onOpenChange(false)
    } catch (caught) {
      setError(apiErrorMessage(caught, '昵称保存失败'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>修改昵称</DialogTitle>
          <DialogDescription>
            已实名用户可以修改昵称，最长 10 个字符。
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <Input
            value={name}
            maxLength={10}
            disabled={saving}
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? '保存中' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface BioDialogProps {
  open: boolean
  profile: UserProfile
  onOpenChange: (open: boolean) => void
  onSave: (bio: string) => Promise<void>
}

export function BioDialog({
  open,
  profile,
  onOpenChange,
  onSave,
}: BioDialogProps) {
  const [bio, setBio] = useState(profile.bio ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (nextOpen) {
      setBio(profile.bio ?? '')
      setError(null)
      setSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextBio = bio.trim()
    if (nextBio.length > 200) {
      setError('简介最长 200 个字符')
      return
    }
    setSaving(true)
    try {
      await onSave(nextBio)
      onOpenChange(false)
    } catch (caught) {
      setError(apiErrorMessage(caught, '简介保存失败'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>修改简介</DialogTitle>
          <DialogDescription>
            已实名用户可以修改简介，最长 200 个字符，留空则清空。
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <Textarea
            value={bio}
            maxLength={200}
            disabled={saving}
            onChange={(event) => {
              setBio(event.target.value)
              setError(null)
            }}
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? '保存中' : '保存'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface CreateDelegateDialogProps {
  open: boolean
  pending?: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (delegatedUserId: number) => void
}

export function CreateDelegateDialog({
  open,
  pending = false,
  onOpenChange,
  onSubmit,
}: CreateDelegateDialogProps) {
  const [targetId, setTargetId] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) {
      setTargetId('')
      setError(null)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const delegatedId = Number(targetId)
    if (!Number.isInteger(delegatedId) || delegatedId <= 0) {
      setError('请输入对方的用户 ID')
      return
    }
    onSubmit(delegatedId)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>发起申请</DialogTitle>
          <DialogDescription>
            填写对方的用户 ID。对方同意后，你可以管理对方已有的图集和图。
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <Input
            inputMode="numeric"
            placeholder="对方用户 ID"
            value={targetId}
            disabled={pending}
            onChange={(event) => {
              setTargetId(event.target.value.replace(/\D/g, ''))
              setError(null)
            }}
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => handleOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Spinner data-icon="inline-start" />
                  提交中
                </>
              ) : (
                '发起申请'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface CancelAccountDialogProps {
  open: boolean
  pending?: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function CancelAccountDialog({
  open,
  pending = false,
  onOpenChange,
  onConfirm,
}: CancelAccountDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>注销账号</DialogTitle>
          <DialogDescription>
            注销会删除当前账号，并清掉相关代理关系。同一登录渠道之后可以重新注册。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending ? '注销中' : '确认注销'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
