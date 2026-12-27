import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  CODE_PATTERN,
  PHONE_PATTERN,
  SEND_COOLDOWN_SECONDS,
  maskPhone,
  normalizePhone,
  normalizeSmsCode,
} from '@/lib/phone.ts'
import { apiErrorMessage, apiFieldErrors } from '@/lib/http.ts'

interface UseSmsCodeOptions {
  sendCode: (phone: string) => Promise<void>
  sendSuccessDescription?: (phone: string) => string
}

export function useSmsCode({
  sendCode,
  sendSuccessDescription,
}: UseSmsCodeOptions) {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sentPhone, setSentPhone] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  function resetDraft() {
    setPhone('')
    setCode('')
    setPhoneError(null)
    setCodeError(null)
    setSending(false)
  }

  function resetSession() {
    resetDraft()
    setCooldown(0)
    setSentPhone(null)
  }

  function updatePhone(raw: string) {
    const nextPhone = normalizePhone(raw)
    setPhone(nextPhone)
    setPhoneError(null)
    return nextPhone
  }

  function updateCode(raw: string) {
    setCode(normalizeSmsCode(raw))
    setCodeError(null)
  }

  function validatePhone() {
    if (!PHONE_PATTERN.test(phone)) {
      setPhoneError('请输入正确的 11 位手机号')
      return false
    }
    setPhoneError(null)
    return true
  }

  function validateSentCode() {
    if (sentPhone !== phone) {
      setCodeError('请先获取验证码')
      return false
    }
    if (!CODE_PATTERN.test(code)) {
      setCodeError('验证码不正确或已过期')
      return false
    }
    setCodeError(null)
    return true
  }

  function applyFieldErrors(error: unknown) {
    for (const fieldError of apiFieldErrors(error)) {
      if (fieldError.field === 'phone') setPhoneError(fieldError.message)
      if (fieldError.field === 'code') setCodeError(fieldError.message)
    }
  }

  async function handleSendCode() {
    if (sending || cooldown > 0) return false
    if (!validatePhone()) return false

    setSending(true)
    setCodeError(null)
    try {
      await sendCode(phone)
      setSentPhone(phone)
      setCooldown(SEND_COOLDOWN_SECONDS)
      toast.success('验证码已发送', {
        description:
          sendSuccessDescription?.(phone) ??
          `验证码已发送至 ${maskPhone(phone)}。`,
      })
      return true
    } catch (error) {
      applyFieldErrors(error)
      const fieldError = apiFieldErrors(error).find((item) => item.field === 'phone')
      setPhoneError(fieldError?.message ?? apiErrorMessage(error, '验证码发送失败'))
      throw error
    } finally {
      setSending(false)
    }
  }

  return {
    phone,
    code,
    sentPhone,
    cooldown,
    phoneError,
    codeError,
    sending,
    setPhoneError,
    setCodeError,
    resetDraft,
    resetSession,
    updatePhone,
    updateCode,
    validatePhone,
    validateSentCode,
    applyFieldErrors,
    handleSendCode,
  }
}
