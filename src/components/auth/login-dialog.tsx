import { useCallback, useState, type FormEvent } from 'react'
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
import { useSmsCode } from '@/components/auth/use-sms-code.ts'
import {
  fetchOAuthAuthorizeUrl,
  OAUTH_PROVIDER_LABEL,
  sendLoginSmsCode,
  type OAuthProvider,
} from '@/features/auth/api.ts'
import { loginBySms } from '@/features/auth/session.ts'
import { maskPhone } from '@/lib/phone.ts'
import { apiErrorMessage } from '@/lib/http.ts'

type PanelAlert = {
  title: string
  description: string
}

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const sms = useSmsCode({
    sendCode: sendLoginSmsCode,
    sendSuccessDescription: (phone) =>
      `验证码已发送至 ${maskPhone(phone)}，5 分钟内有效。`,
  })
  const [agreed, setAgreed] = useState(false)
  const [panelAlert, setPanelAlert] = useState<PanelAlert | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(null)

  const resetDraft = useCallback(() => {
    sms.resetDraft()
    setAgreed(false)
    setPanelAlert(null)
    setHint(null)
    setLoggingIn(false)
    setOauthProvider(null)
  }, [sms])

  const resetSession = useCallback(() => {
    sms.resetSession()
    setAgreed(false)
    setPanelAlert(null)
    setHint(null)
    setLoggingIn(false)
    setOauthProvider(null)
  }, [sms])

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) resetDraft()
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
    if (sms.sending || sms.cooldown > 0 || loggingIn || oauthProvider) return
    if (!requireAgreement()) return
    setPanelAlert(null)
    setHint('正在发送验证码，请稍候。')
    try {
      const sent = await sms.handleSendCode()
      if (!sent) {
        setHint(null)
        return
      }
      setHint(`验证码已发送至 ${maskPhone(sms.phone)}，5 分钟内有效。`)
    } catch (error) {
      const description = apiErrorMessage(error, '验证码发送失败，请稍后重试。')
      setHint(null)
      setPanelAlert({
        title: '验证码发送失败',
        description,
      })
      toast.error('验证码发送失败', { description })
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loggingIn || oauthProvider) return
    if (!requireAgreement()) return
    if (!sms.validatePhone()) return
    if (sms.sentPhone !== sms.phone) {
      sms.setCodeError('请先获取验证码')
      setPanelAlert({
        title: '尚未发送验证码',
        description:
          sms.sentPhone && sms.sentPhone !== sms.phone
            ? '手机号已变更，请重新获取验证码。'
            : '登录前请先获取短信验证码。',
      })
      return
    }
    if (!sms.validateSentCode()) {
      sms.setCodeError('验证码不正确或已过期，请重新输入。')
      setPanelAlert({
        title: '验证失败',
        description: '验证码不正确或已过期。',
      })
      return
    }

    setLoggingIn(true)
    setPanelAlert(null)
    sms.setCodeError(null)
    setHint('正在校验验证码。')
    try {
      await loginBySms(sms.phone, sms.code)
      toast.success('登录成功', { description: '欢迎回到飞天小鹭。' })
      onOpenChange(false)
      resetSession()
    } catch (error) {
      sms.applyFieldErrors(error)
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

  async function handleOAuth(provider: OAuthProvider) {
    if (loggingIn || sms.sending || oauthProvider) return
    if (!requireAgreement()) return
    setPanelAlert(null)
    setOauthProvider(provider)
    try {
      const result = await fetchOAuthAuthorizeUrl(provider)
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

  const sendLabel = sms.sending
    ? '发送中'
    : sms.cooldown > 0
      ? `${sms.cooldown}s`
      : sms.sentPhone
        ? '重新发送'
        : '获取验证码'

  const busy = sms.sending || loggingIn || Boolean(oauthProvider)
  const oauthLabel = oauthProvider ? OAUTH_PROVIDER_LABEL[oauthProvider] : null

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
        {oauthProvider && oauthLabel ? (
          <div className="flex flex-col items-center gap-3 px-4 pt-1 pb-4 text-center">
            <Spinner />
            <p className="text-sm font-medium">正在跳转 {oauthLabel}</p>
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
              <Field data-invalid={sms.phoneError ? true : undefined}>
                <FieldLabel htmlFor="login-phone" className="sr-only">
                  手机号，国家码 +86
                </FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupInput
                    id="login-phone"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="手机号"
                    value={sms.phone}
                    disabled={busy}
                    aria-invalid={sms.phoneError ? true : undefined}
                    onChange={(event) => {
                      const nextPhone = sms.updatePhone(event.target.value)
                      if (sms.sentPhone && nextPhone !== sms.sentPhone) {
                        setHint('手机号已变更，请重新获取验证码。')
                      }
                    }}
                  />
                  <InputGroupAddon>
                    <SmartphoneIcon />
                    <InputGroupText>+86</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                {sms.phoneError ? <FieldError>{sms.phoneError}</FieldError> : null}
              </Field>
              <Field data-invalid={sms.codeError ? true : undefined}>
                <FieldLabel htmlFor="login-code" className="sr-only">
                  短信验证码
                </FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupInput
                    id="login-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="短信验证码"
                    value={sms.code}
                    disabled={busy}
                    aria-invalid={sms.codeError ? true : undefined}
                    onChange={(event) => {
                      sms.updateCode(event.target.value)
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
                      disabled={busy || sms.cooldown > 0}
                      onClick={() => {
                        void handleSendCode()
                      }}
                    >
                      {sendLabel}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {sms.codeError ? <FieldError>{sms.codeError}</FieldError> : null}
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
            <Button type="submit" className="h-8 w-full" disabled={busy}>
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
                className="h-8 flex-1"
                disabled={busy}
                onClick={() => {
                  void handleOAuth('github')
                }}
              >
                <img alt="" src={github} width={16} height={16} data-icon="inline-start" />
                GitHub
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-8 flex-1"
                disabled={busy}
                onClick={() => {
                  void handleOAuth('gitee')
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
