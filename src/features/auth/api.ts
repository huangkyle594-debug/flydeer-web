import { request } from '@/lib/http.ts'
import {
  normalizeProfile,
  type UserProfile,
  type UserProfileVO,
} from '@/features/auth/profile.ts'

export type OauthProvider = 'gitee' | 'github'

export interface JwtTokenVO {
  accessToken: string
}

export interface OauthUrlVO {
  authorizeUrl: string
}

export interface ProfileUpdateVO {
  profile: UserProfileVO
  accessToken?: string
}

export interface ProfilePatch {
  name?: string
  avatarUrl?: string
  bio?: string
}

export function sendLoginSmsCode(phone: string) {
  return request<void>('/api/v1/auth/sms/codes', {
    method: 'POST',
    body: { phone },
    auth: false,
  })
}

export function loginWithSms(phone: string, code: string) {
  return request<JwtTokenVO>('/api/v1/auth/sms/sessions', {
    method: 'POST',
    body: { phone, code },
    auth: false,
  })
}

export function fetchOauthAuthorizeUrl(provider: OauthProvider) {
  return request<OauthUrlVO>(`/api/v1/auth/oauth/${provider}`, {
    auth: false,
  })
}

export function refreshSession() {
  return request<JwtTokenVO>('/api/v1/auth/sessions/refresh', {
    method: 'POST',
    auth: false,
    retryOnAuthError: false,
  })
}

export function logoutSession() {
  return request<void>('/api/v1/auth/sessions/current', {
    method: 'DELETE',
    auth: false,
    retryOnAuthError: false,
  })
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const profile = await request<UserProfileVO>('/api/v1/users/me')
  return normalizeProfile(profile)
}

export function updateCurrentUser(patch: ProfilePatch) {
  return request<ProfileUpdateVO>('/api/v1/users/me', {
    method: 'PATCH',
    body: patch,
  })
}

export function sendBindPhoneCode(phone: string) {
  return request<void>('/api/v1/users/me/phone/codes', {
    method: 'POST',
    body: { phone },
  })
}

export function bindPhone(phone: string, code: string) {
  return request<JwtTokenVO>('/api/v1/users/me/phone', {
    method: 'PUT',
    body: { phone, code },
  })
}

export function deleteCurrentUser() {
  return request<void>('/api/v1/users/me', {
    method: 'DELETE',
  })
}
