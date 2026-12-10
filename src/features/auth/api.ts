import { ApiError, apiGet, apiPost, ErrorCode } from '@/lib/http.ts'
import type { JwtToken, OauthProvider, OauthUrl, UserProfile } from '@/features/auth/types.ts'

// Refresh Token 在 HttpOnly Cookie 里。会写或读这张 Cookie 的请求必须带上凭证。
const withAuthCookie = { withCredentials: true }

function requireToken(data: JwtToken | undefined): JwtToken {
  if (!data?.accessToken) {
    throw new ApiError(ErrorCode.UNKNOWN, '登录状态无效', 200)
  }
  return data
}

export function sendLoginSms(phone: string) {
  return apiPost<void>('/api/v1/auth/sms/send', { phone })
}

export async function loginBySms(phone: string, code: string) {
  const data = await apiPost<JwtToken>('/api/v1/auth/sms/login', { phone, code }, withAuthCookie)
  return requireToken(data)
}

export async function fetchAuthorizeUrl(provider: OauthProvider) {
  const data = await apiGet<OauthUrl>(`/api/v1/auth/${provider}/authorize`)
  if (!data?.authorizeUrl) {
    throw new ApiError(ErrorCode.UNKNOWN, '跳转授权页面失败', 200)
  }
  return data
}

export async function refreshToken() {
  const data = await apiPost<JwtToken>('/api/v1/auth/refresh', undefined, withAuthCookie)
  return requireToken(data)
}

export function requestLogout() {
  return apiPost<void>('/api/v1/auth/logout', undefined, withAuthCookie)
}

export async function fetchCurrentUser() {
  const data = await apiGet<UserProfile>('/api/v1/user/me')
  if (!data || typeof data.userId !== 'number' || typeof data.name !== 'string') {
    throw new ApiError(ErrorCode.UNKNOWN, '登录状态无效', 200)
  }
  return data
}
