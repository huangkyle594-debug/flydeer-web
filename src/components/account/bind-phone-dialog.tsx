import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { FormDialog } from '@/components/form-dialog.tsx'
import { useSmsCode } from '@/components/auth/use-sms-code.ts'
import { sendBindPhoneCode } from '@/features/user/api.ts'
import { completeBindPhone } from '@/features/user/actions.ts'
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
  const sms = useSmsCode({ sendCode: sendBindPhoneCode })
  const [error, setError] = useState<string | null>(null)
  const [binding, setBinding] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    onOpenChange(nextOpen)
    if (!nextOpen) {
      sms.resetSession()
      setError(null)
      setBinding(false)
    }
  }

  async function handleSendCode() {
    if (binding) return
    setError(null)
    try {
      await sms.handleSendCode()
    } catch {
      // 字段错误已经写在 hook 里。
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (binding || sms.sending) return
    if (!sms.validatePhone()) return
    if (!sms.validateSentCode()) return

    setBinding(true)
    setError(null)
    try {
      await completeBindPhone(sms.phone, sms.code)
      onBound()
      handleOpenChange(false)
    } catch (caught) {
      sms.applyFieldErrors(caught)
      const fieldErrors = apiFieldErrors(caught)
      setError(
        fieldErrors[0]?.message ?? apiErrorMessage(caught, '绑定失败，请稍后重试'),
      )
    } finally {
      setBinding(false)
    }
  }

  const busy = sms.sending || binding
  const fieldError = sms.phoneError ?? sms.codeError ?? error

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="绑定手机号"
      description="向手机号发送验证码，绑定成功后账号变为已实名。"
    >
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <FieldGroup className="gap-3">
          <Field data-invalid={sms.phoneError ? true : undefined}>
            <FieldLabel htmlFor="bind-phone">手机号</FieldLabel>
            <Input
              id="bind-phone"
              inputMode="numeric"
              placeholder="手机号"
              value={sms.phone}
              disabled={busy}
              aria-invalid={sms.phoneError ? true : undefined}
              onChange={(event) => {
                sms.updatePhone(event.target.value)
                setError(null)
              }}
            />
            {sms.phoneError ? <FieldError>{sms.phoneError}</FieldError> : null}
          </Field>
          <Field data-invalid={sms.codeError || error ? true : undefined}>
            <FieldLabel htmlFor="bind-code">验证码</FieldLabel>
            <div className="flex gap-2">
              <Input
                id="bind-code"
                inputMode="numeric"
                placeholder="验证码"
                value={sms.code}
                disabled={busy}
                aria-invalid={sms.codeError ? true : undefined}
                onChange={(event) => {
                  sms.updateCode(event.target.value)
                  setError(null)
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={busy || sms.cooldown > 0}
                onClick={() => {
                  void handleSendCode()
                }}
              >
                {sms.sending ? '发送中' : sms.cooldown > 0 ? `${sms.cooldown}s` : '发送验证码'}
              </Button>
            </div>
            {fieldError && !sms.phoneError ? (
              <FieldError>{sms.codeError ?? error}</FieldError>
            ) : null}
          </Field>
        </FieldGroup>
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
    </FormDialog>
  )
}
