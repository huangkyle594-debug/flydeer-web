import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ShieldCheckIcon, SmartphoneIcon } from 'lucide-react'
import { toast } from 'sonner'
import github from '@/assets/figma/github.svg'
import gitee from '@/assets/figma/gitee.svg'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field.tsx'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { fetchOauthAuthorizeUrl, sendLoginSmsCode } from '@/features/auth/api.ts'
import { loginBySms } from '@/features/auth/session.ts'
import {
  CODE_PATTERN,
  PHONE_PATTERN,
  SEND_COOLDOWN_SECONDS,
  maskPhone,
  normalizePhone,
} from '@/features/auth/phone.ts'
import { apiErrorMessage, apiFieldErrors } from '@/lib/http.ts'

type OauthProvider = 'GitHub' | 'Gitee'

type PanelAlert = {
  title: string
  description: string
}

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function oauthProviderPath(provider: OauthProvider) {
  return provider === 'GitHub' ? 'github' : 'gitee'
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [panelAlert, setPanelAlert] = useState<PanelAlert | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [sentPhone, setSentPhone] = useState<string | null>(null)
  const [oauthProvider, setOauthProvider] = useState<OauthProvider | null>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  const resetDraft = useCallback(() => {
    setPhone('')
    setCode('')
    setAgreed(false)
    setPhoneError(null)
    setCodeError(null)
    setPanelAlert(null)
    setHint(null)
    setSending(false)
    setLoggingIn(false)
    setOauthProvider(null)
  }, [])

  const resetSession = useCallback(() => {
    resetDraft()
    setCooldown(0)
    setSentPhone(null)
  }, [resetDraft])

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) resetDraft()
  }

  function applyFieldErrors(error: unknown) {
    for (const fieldError of apiFieldErrors(error)) {
      if (fieldError.field === 'phone') setPhoneError(fieldError.message)
      if (fieldError.field === 'code') setCodeError(fieldError.message)
    }
  }

  function validatePhone() {
    if (!PHONE_PATTERN.test(phone)) {
      setPhoneError('请输入正确的 11 位手机号')
      return false
    }
    setPhoneError(null)
    return true
  }

  function requireAgreement() {
    if (agreed) {
      setPanelAlert(null)
      return true
    }
    setPanelAlert({
      title: '请先同意协议',
      description: '登录前需勾选用户协议和服务条款。',
    })
    return false
  }

  async function handleSendCode() {
    if (sending || cooldown > 0 || loggingIn || oauthProvider) return
    if (!validatePhone()) return

    setSending(true)
    setPanelAlert(null)
    setCodeError(null)
    setHint('正在发送验证码，请稍候。')
    try {
      await sendLoginSmsCode(phone)
      setSentPhone(phone)
      setCooldown(SEND_COOLDOWN_SECONDS)
      const description = `验证码已发送至 ${maskPhone(phone)}，5 分钟内有效。`
      setHint(description)
      toast.success('验证码已发送', { description })
    } catch (error) {
      applyFieldErrors(error)
      const description = apiErrorMessage(error, '验证码发送失败，请稍后重试。')
      setHint(null)
      setPanelAlert({
        title: '验证码发送失败',
        description,
      })
      toast.error('验证码发送失败', { description })
    } finally {
      setSending(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loggingIn || oauthProvider) return
    if (!requireAgreement()) return
    if (!validatePhone()) return
    if (sentPhone !== phone) {
      setCodeError('请先获取验证码')
      setPanelAlert({
        title: '尚未发送验证码',
        description:
          sentPhone && sentPhone !== phone
            ? '手机号已变更，请重新获取验证码。'
            : '登录前请先获取短信验证码。',
      })
      return
    }
    if (!CODE_PATTERN.test(code)) {
      setCodeError('验证码不正确或已过期，请重新输入。')
      setPanelAlert({
        title: '验证失败',
        description: '验证码不正确或已过期。',
      })
      return
    }

    setLoggingIn(true)
    setPanelAlert(null)
    setCodeError(null)
    setHint('正在校验验证码。')
    try {
      await loginBySms(phone, code)
      toast.success('登录成功', { description: '欢迎回到飞天小鹭。' })
      onOpenChange(false)
      resetSession()
    } catch (error) {
      applyFieldErrors(error)
      const description = apiErrorMessage(error, '登录失败，请稍后重试。')
      setHint(null)
      setPanelAlert({
        title: '登录失败',
        description,
      })
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleOauth(provider: OauthProvider) {
    if (loggingIn || sending || oauthProvider) return
    if (!requireAgreement()) return
    setPanelAlert(null)
    setOauthProvider(provider)
    try {
      const result = await fetchOauthAuthorizeUrl(oauthProviderPath(provider))
      window.location.href = result.authorizeUrl
    } catch (error) {
      setOauthProvider(null)
      const description = apiErrorMessage(error, '无法开始第三方登录，请稍后重试。')
      setPanelAlert({
        title: '第三方登录失败',
        description,
      })
    }
  }

  const sendLabel = sending
    ? '发送中'
    : cooldown > 0
      ? `${cooldown}s`
      : sentPhone
        ? '重新发送'
        : '获取验证码'

  const busy = sending || loggingIn || Boolean(oauthProvider)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[360px] max-w-[calc(100%-2rem)] gap-0 rounded-2xl border border-border bg-popover p-0 sm:max-w-[360px]">
        <DialogHeader className="items-center px-3 py-3">
          <DialogTitle className="w-full text-center text-lg leading-[22px]">
            登录
          </DialogTitle>
          <DialogDescription className="sr-only">
            手机号验证码登录，或使用第三方账号。
          </DialogDescription>
        </DialogHeader>
        {oauthProvider ? (
          <div className="flex flex-col items-center gap-3 px-4 pt-1 pb-4 text-center">
            <Spinner />
            <p className="text-sm font-medium">正在跳转 {oauthProvider}</p>
            <p className="text-[13px] text-muted-foreground">
              请在授权页确认后返回飞天小鹭。
            </p>
          </div>
        ) : (
          <form className="flex flex-col gap-3 px-4 pt-1 pb-4" onSubmit={handleSubmit}>
            {panelAlert ? (
              <Alert variant="destructive">
                <AlertTitle>{panelAlert.title}</AlertTitle>
                <AlertDescription>{panelAlert.description}</AlertDescription>
              </Alert>
            ) : null}
            <p className="text-[13px] text-muted-foreground">
              手机号验证码登录，或使用第三方账号。
            </p>
            <FieldGroup className="gap-3">
              <Field data-invalid={phoneError ? true : undefined}>
                <FieldLabel htmlFor="login-phone" className="sr-only">
                  手机号，国家码 +86
                </FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupInput
                    id="login-phone"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="手机号"
                    value={phone}
                    disabled={busy}
                    aria-invalid={phoneError ? true : undefined}
                    onChange={(event) => {
                      const nextPhone = normalizePhone(event.target.value)
                      setPhone(nextPhone)
                      setPhoneError(null)
                      if (sentPhone && nextPhone !== sentPhone) {
                        setHint('手机号已变更，请重新获取验证码。')
                      }
                    }}
                  />
                  <InputGroupAddon>
                    <SmartphoneIcon />
                    <InputGroupText>+86</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                {phoneError ? <FieldError>{phoneError}</FieldError> : null}
              </Field>
              <Field data-invalid={codeError ? true : undefined}>
                <FieldLabel htmlFor="login-code" className="sr-only">
                  短信验证码
                </FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupInput
                    id="login-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="短信验证码"
                    value={code}
                    disabled={busy}
                    aria-invalid={codeError ? true : undefined}
                    onChange={(event) => {
                      setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                      setCodeError(null)
                    }}
                  />
                  <InputGroupAddon>
                    <ShieldCheckIcon />
                  </InputGroupAddon>
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      variant="link"
                      className="h-auto px-0 text-primary"
                      disabled={busy || cooldown > 0}
                      onClick={() => {
                        void handleSendCode()
                      }}
                    >
                      {sendLabel}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {codeError ? <FieldError>{codeError}</FieldError> : null}
                {hint ? (
                  <p className="text-xs text-muted-foreground">{hint}</p>
                ) : null}
              </Field>
              <Field orientation="horizontal" className="items-center gap-2">
                <Checkbox
                  id="login-agreement"
                  checked={agreed}
                  disabled={busy}
                  onCheckedChange={(value) => {
                    setAgreed(value === true)
                    if (value === true) setPanelAlert(null)
                  }}
                />
                <FieldLabel
                  htmlFor="login-agreement"
                  className="text-xs font-normal text-muted-foreground"
                >
                  我已阅读并同意
                  <Link
                    to="/doc/$slug"
                    params={{ slug: 'user-agreement' }}
                    className="text-foreground"
                    onClick={(event) => {
                      event.stopPropagation()
                      handleOpenChange(false)
                    }}
                  >
                    《用户协议》
                  </Link>
                  和
                  <Link
                    to="/doc/$slug"
                    params={{ slug: 'terms-of-service' }}
                    className="text-foreground"
                    onClick={(event) => {
                      event.stopPropagation()
                      handleOpenChange(false)
                    }}
                  >
                    《服务条款》
                  </Link>
                </FieldLabel>
              </Field>
            </FieldGroup>
            <Button type="submit" className="h-8 w-full rounded-[10px]" disabled={busy}>
              {loggingIn ? (
                <>
                  <Spinner data-icon="inline-start" />
                  登录中
                </>
              ) : (
                '登录'
              )}
            </Button>
            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">或</span>
              <Separator className="flex-1" />
            </div>
            <div className="flex flex-col gap-2 md:flex-row">
              <Button
                type="button"
                variant="outline"
                className="h-8 flex-1 rounded-[10px]"
                disabled={busy}
                onClick={() => {
                  void handleOauth('GitHub')
                }}
              >
                <img alt="" src={github} width={16} height={16} data-icon="inline-start" />
                GitHub
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-8 flex-1 rounded-[10px]"
                disabled={busy}
                onClick={() => {
                  void handleOauth('Gitee')
                }}
              >
                <img alt="" src={gitee} width={16} height={16} data-icon="inline-start" />
                Gitee
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
