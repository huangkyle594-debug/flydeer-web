export const MAX_NICKNAME_LENGTH = 10
export const MAX_BIO_LENGTH = 200

export function validateNickname(value: string) {
  const nextValue = value.trim()
  if (!nextValue) return '请输入昵称'
  if (nextValue.length > MAX_NICKNAME_LENGTH) {
    return `昵称最长 ${MAX_NICKNAME_LENGTH} 个字符`
  }
  return null
}

export function validateBio(value: string) {
  const nextValue = value.trim()
  if (nextValue.length > MAX_BIO_LENGTH) {
    return `简介最长 ${MAX_BIO_LENGTH} 个字符`
  }
  return null
}
