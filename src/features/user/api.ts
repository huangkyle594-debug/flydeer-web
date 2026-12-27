import { request, type HttpRequestOptions } from '@/lib/http.ts'
import {
  normalizeProfile,
  type UserProfile,
  type UserProfileResponse,
} from '@/features/user/profile.ts'

export interface JwtTokenResponse {
  accessToken: string
}

export interface ProfileUpdateResponse {
  profile: UserProfileResponse
  accessToken?: string
}

export interface ProfilePatch {
  name?: string
  avatarUrl?: string
  bio?: string
}

export async function fetchCurrentUser(
  options?: HttpRequestOptions,
): Promise<UserProfile> {
  const profile = await request<UserProfileResponse>('/api/v1/users/me', options)
  return normalizeProfile(profile)
}

export function updateCurrentUser(patch: ProfilePatch) {
  return request<ProfileUpdateResponse>('/api/v1/users/me', {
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
  return request<JwtTokenResponse>('/api/v1/users/me/phone', {
    method: 'PUT',
    body: { phone, code },
  })
}

export function deleteCurrentUser() {
  return request<void>('/api/v1/users/me', {
    method: 'DELETE',
  })
}
