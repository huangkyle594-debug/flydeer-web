export const PHONE_PATTERN = /^1\d{10}$/
export const CODE_PATTERN = /^\d{6}$/
export const SEND_COOLDOWN_SECONDS = 60

export function maskPhone(phone: string) {
  return `${phone.slice(0, 3)}****${phone.slice(7)}`
}

export function normalizePhone(raw: string) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('0086')) {
    digits = digits.slice(4)
  } else if (digits.startsWith('86') && digits[2] === '1') {
    digits = digits.slice(2)
  }
  return digits.slice(0, 11)
}

export function normalizeSmsCode(raw: string) {
  return raw.replace(/\D/g, '').slice(0, 6)
}
