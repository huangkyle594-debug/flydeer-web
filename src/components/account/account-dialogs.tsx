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
import {
  CODE_PATTERN,
  PHONE_PATTERN,
  SEND_COOLDOWN_SECONDS,
  maskPhone,
  normalizePhone,
} from '@/features/auth/phone.ts'
import type { UserProfile } from '@/features/auth/profile.ts'

interface BindPhoneDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBound: (phone: string) => void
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
  }

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) reset()
  }

  function handleSendCode() {
    if (!PHONE_PATTERN.test(phone)) {
      setError('请输入正确的 11 位手机号')
      return
    }
    setError(null)
    setSentPhone(phone)
    setCooldown(SEND_COOLDOWN_SECONDS)
    toast.success('验证码已发送', {
      description: `验证码已发送至 ${maskPhone(phone)}。`,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
    onBound(maskPhone(phone))
    handleOpenChange(false)
  }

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
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                setError(null)
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={cooldown > 0}
              onClick={handleSendCode}
            >
              {cooldown > 0 ? `${cooldown}s` : '发送验证码'}
            </Button>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full">
            确认绑定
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
  onSave: (name: string) => void
}

export function RenameDialog({
  open,
  profile,
  onOpenChange,
  onSave,
}: RenameDialogProps) {
  const [name, setName] = useState(profile.name)
  const [error, setError] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (nextOpen) {
      setName(profile.name)
      setError(null)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) {
      setError('请输入昵称')
      return
    }
    if (nextName.length > 20) {
      setError('昵称最长 20 个字符')
      return
    }
    onSave(nextName)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-4 rounded-2xl border border-border bg-popover sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>修改昵称</DialogTitle>
          <DialogDescription>
            已实名用户可以修改昵称，最长 20 个字符。
          </DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <Input
            value={name}
            maxLength={20}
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
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit">保存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface CancelAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function CancelAccountDialog({
  open,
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
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            确认注销
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
