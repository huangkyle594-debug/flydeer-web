import { useEffect, useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ShieldCheckIcon, SmartphoneIcon } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'
import { GiteeMark, GithubMark } from '@/components/icon/marks.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field.tsx'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { messageFrom } from '@/features/auth/message.ts'
import { authorizeUrlOptions, sendLoginSmsOptions } from '@/features/auth/queries.ts'
import { closeLogin, loginWithSms } from '@/features/auth/slice.ts'
import type { OauthProvider } from '@/features/auth/types.ts'

const PHONE = /^1\d{10}$/
const AGREEMENT = '请先阅读并同意《用户协议》和《服务条款》'

type Pending = 'code' | 'login' | OauthProvider
type InvalidField = 'phone' | 'code' | 'agreement'

const fieldClass =
  'h-10 border-[#323f49] bg-transparent dark:border-[#323f49] dark:bg-transparent'
const inputClass = 'text-[#e7edf2] placeholder:text-[#8d98a4]'
const oauthButtonClass =
  'h-10 w-full border-[#323f49] bg-transparent text-[#e7edf2] hover:bg-[#222b33] hover:text-[#e7edf2] dark:border-[#323f49] dark:bg-transparent dark:text-[#e7edf2] dark:hover:bg-[#222b33] dark:hover:text-[#e7edf2]'

export function LoginDialog() {
  const dispatch = useAppDispatch()
  const open = useAppSelector((state) => state.auth.loginOpen)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [invalidField, setInvalidField] = useState<InvalidField | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [seenOpen, setSeenOpen] = useState(open)
  const sendSms = useMutation(sendLoginSmsOptions)
  const authorize = useMutation(authorizeUrlOptions)
  const login = useMutation({
    mutationKey: ['auth', 'session', 'login'],
    mutationFn: (input: { phone: string; code: string }) => dispatch(loginWithSms(input)).unwrap(),
  })
  const pending: Pending | null = sendSms.isPending
    ? 'code'
    : login.isPending
      ? 'login'
      : authorize.isPending && authorize.variables
        ? authorize.variables
        : null
  const busy = pending !== null

  if (open !== seenOpen) {
    setSeenOpen(open)
    if (open) {
      setPhone('')
      setCode('')
      setAgreed(false)
      setError('')
      setInvalidField(null)
    }
  }

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => {
      setCooldown((value) => value - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  function fail(field: InvalidField | null, message: string) {
    setInvalidField(field)
    setError(message)
  }

  function ensureAgreed() {
    if (agreed) return true
    fail('agreement', AGREEMENT)
    return false
  }

  async function onSendCode() {
    if (!ensureAgreed()) return
    if (!PHONE.test(phone)) {
      fail('phone', phone ? '手机号格式有误' : '请输入手机号')
      return
    }
    setError('')
    setInvalidField(null)
    try {
      await sendSms.mutateAsync(phone)
      setCooldown(60)
    } catch (sendError) {
      fail(null, messageFrom(sendError, '验证码发送失败，请稍后重试'))
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    if (!ensureAgreed()) return
    if (!PHONE.test(phone)) {
      fail('phone', phone ? '手机号格式有误' : '请输入手机号')
      return
    }
    if (!code.trim()) {
      fail('code', '请输入验证码')
      return
    }
    setError('')
    setInvalidField(null)
    try {
      await login.mutateAsync({ phone, code: code.trim() })
    } catch (loginError) {
      fail(null, messageFrom(loginError, '登录失败，请稍后重试'))
    }
  }

  async function onOauth(provider: OauthProvider) {
    if (busy) return
    if (!ensureAgreed()) return
    setError('')
    setInvalidField(null)
    try {
      const { authorizeUrl } = await authorize.mutateAsync(provider)
      window.location.assign(authorizeUrl)
    } catch (oauthError) {
      fail(null, messageFrom(oauthError, '跳转授权页面失败'))
    }
  }

  return (
    <Dialog
      open={open}
      disablePointerDismissal={busy}
      onOpenChange={(next, details) => {
        if (!next && busy) {
          details.cancel()
          return
        }
        if (!next) dispatch(closeLogin())
      }}
    >
      <DialogContent
        className="gap-5 bg-[#1a222b] p-5 text-[#e7edf2] ring-[#323f49] sm:max-w-[420px] dark:bg-[#1a222b] dark:text-[#e7edf2] dark:ring-[#323f49]"
      >
        <DialogHeader className="gap-0 pr-8">
          <DialogTitle className="text-lg">登录 / 注册</DialogTitle>
          <DialogDescription className="sr-only">
            使用手机号、GitHub 或 Gitee 登录或注册
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => void onSubmit(event)} noValidate>
          <FieldGroup className="gap-4">
            <Field data-invalid={invalidField === 'phone' || undefined}>
              <FieldLabel htmlFor="login-phone" className="sr-only">
                手机号
              </FieldLabel>
              <InputGroup className={fieldClass}>
                <InputGroupAddon className="text-[#8d98a4]">
                  <SmartphoneIcon />
                </InputGroupAddon>
                <InputGroupInput
                  id="login-phone"
                  className={inputClass}
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="手机号"
                  maxLength={11}
                  value={phone}
                  disabled={busy}
                  aria-invalid={invalidField === 'phone' || undefined}
                  onChange={(event) => {
                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 11))
                    setError('')
                    setInvalidField(null)
                  }}
                />
              </InputGroup>
            </Field>
            <Field data-invalid={invalidField === 'code' || undefined}>
              <FieldLabel htmlFor="login-code" className="sr-only">
                短信验证码
              </FieldLabel>
              <InputGroup className={fieldClass}>
                <InputGroupAddon className="text-[#8d98a4]">
                  <ShieldCheckIcon />
                </InputGroupAddon>
                <InputGroupInput
                  id="login-code"
                  className={inputClass}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="短信验证码"
                  maxLength={8}
                  value={code}
                  disabled={busy}
                  aria-invalid={invalidField === 'code' || undefined}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/\D/g, '').slice(0, 8))
                    setError('')
                    setInvalidField(null)
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    className="text-[#3d90a8] hover:bg-transparent hover:text-[#4aa3bd] dark:hover:bg-transparent"
                    disabled={busy || cooldown > 0}
                    onClick={() => void onSendCode()}
                  >
                    {pending === 'code' ? <Spinner data-icon="inline-start" /> : null}
                    {cooldown > 0 ? `${cooldown}s` : '获取验证码'}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Button
              type="submit"
              className="h-10 bg-[#3d90a8] text-white hover:bg-[#4aa3bd] dark:bg-[#3d90a8] dark:text-white dark:hover:bg-[#4aa3bd]"
              disabled={busy}
            >
              {pending === 'login' ? <Spinner data-icon="inline-start" /> : null}
              登录
            </Button>
          </FieldGroup>
        </form>
        <div className="flex items-center gap-3 text-xs text-[#8d98a4]">
          <div className="min-w-0 flex-1">
            <Separator className="bg-[#323f49]" />
          </div>
          <span className="shrink-0">或使用以下方式登录</span>
          <div className="min-w-0 flex-1">
            <Separator className="bg-[#323f49]" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            className={oauthButtonClass}
            disabled={busy}
            onClick={() => void onOauth('github')}
          >
            {pending === 'github' ? <Spinner data-icon="inline-start" /> : <GithubMark data-icon="inline-start" />}
            GitHub
          </Button>
          <Button
            type="button"
            variant="outline"
            className={oauthButtonClass}
            disabled={busy}
            onClick={() => void onOauth('gitee')}
          >
            {pending === 'gitee' ? <Spinner data-icon="inline-start" /> : <GiteeMark data-icon="inline-start" />}
            Gitee
          </Button>
        </div>
        <Field orientation="horizontal" className="items-start" data-invalid={invalidField === 'agreement' || undefined}>
          <Checkbox
            id="login-agreement"
            className="border-[#8d98a4] bg-transparent data-checked:border-[#3d90a8] data-checked:bg-[#3d90a8] data-checked:text-white dark:border-[#8d98a4] dark:bg-transparent dark:data-checked:bg-[#3d90a8]"
            checked={agreed}
            disabled={busy}
            aria-invalid={invalidField === 'agreement' || undefined}
            onCheckedChange={(checked) => {
              setAgreed(checked)
              setError('')
              setInvalidField(null)
            }}
          />
          <FieldLabel htmlFor="login-agreement" className="font-normal leading-5 text-[#8d98a4]">
            <span>
              我已阅读并同意
              <a
                href="/user-agreement"
                target="_blank"
                rel="noreferrer"
                className="text-[#3d90a8] hover:text-[#4aa3bd]"
              >
                《用户协议》
              </a>
              <a
                href="/terms"
                target="_blank"
                rel="noreferrer"
                className="text-[#3d90a8] hover:text-[#4aa3bd]"
              >
                《服务条款》
              </a>
            </span>
          </FieldLabel>
        </Field>
        {error ? <FieldError>{error}</FieldError> : null}
      </DialogContent>
    </Dialog>
  )
}
