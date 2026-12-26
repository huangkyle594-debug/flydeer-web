import { queryClient } from '@/lib/query-client.ts'
import { setAccessToken } from '@/lib/access-token.ts'
import { completeLogin, endSession } from '@/features/auth/session.ts'
import {
  bindPhone,
  deleteCurrentUser,
  updateCurrentUser,
  type ProfilePatch,
} from '@/features/user/api.ts'
import { normalizeProfile } from '@/features/user/profile.ts'
import { currentUserQueryKey } from '@/features/user/queries.ts'

export async function saveProfile(patch: ProfilePatch) {
  const result = await updateCurrentUser(patch)
  if (result.accessToken) {
    setAccessToken(result.accessToken)
  }
  const profile = normalizeProfile(result.profile)
  queryClient.setQueryData(currentUserQueryKey, profile)
  return profile
}

export async function completeBindPhone(phone: string, code: string) {
  const tokens = await bindPhone(phone, code)
  return completeLogin(tokens.accessToken)
}

export async function cancelCurrentAccount() {
  await deleteCurrentUser()
  await endSession()
}
