import { store } from '@/app/store.ts'
import { queryClient } from '@/lib/query-client.ts'
import { clearSession } from '@/lib/http.ts'
import {
  bindPhone,
  deleteCurrentUser,
  fetchCurrentUser,
  loginWithSms,
  logoutSession,
  refreshSession,
  updateCurrentUser,
  type ProfilePatch,
} from '@/features/auth/api.ts'
import {
  setAnonymous,
  setAuthenticated,
  updateProfile,
} from '@/features/auth/auth-slice.ts'
import { normalizeProfile } from '@/features/auth/profile.ts'
import {
  clearLegacyAuthStorage,
  getAccessToken,
  setAccessToken,
} from '@/features/auth/token-store.ts'

async function loadCurrentUser() {
  const profile = await fetchCurrentUser()
  store.dispatch(setAuthenticated(profile))
  return profile
}

let restorePromise: Promise<void> | null = null

export function restoreSession() {
  if (!restorePromise) {
    restorePromise = doRestoreSession().finally(() => {
      restorePromise = null
    })
  }
  return restorePromise
}

export async function waitForAuthReady() {
  if (store.getState().auth.status !== 'restoring') return
  await restoreSession()
}

async function doRestoreSession() {
  clearLegacyAuthStorage()

  try {
    if (!getAccessToken()) {
      const tokens = await refreshSession()
      if (!tokens?.accessToken) {
        store.dispatch(setAnonymous())
        return
      }
      setAccessToken(tokens.accessToken)
    }
    await loadCurrentUser()
  } catch {
    clearSession()
    store.dispatch(setAnonymous())
  }
}

export async function completeLogin(accessToken: string) {
  setAccessToken(accessToken)
  return loadCurrentUser()
}

export async function loginBySms(phone: string, code: string) {
  const tokens = await loginWithSms(phone, code)
  return completeLogin(tokens.accessToken)
}

export async function saveProfile(patch: ProfilePatch) {
  const result = await updateCurrentUser(patch)
  if (result.accessToken) {
    setAccessToken(result.accessToken)
  }
  const profile = normalizeProfile(result.profile)
  store.dispatch(updateProfile(profile))
  return profile
}

export async function completeBindPhone(phone: string, code: string) {
  const tokens = await bindPhone(phone, code)
  return completeLogin(tokens.accessToken)
}

export async function logoutCurrentSession() {
  try {
    await logoutSession()
  } finally {
    clearSession()
    store.dispatch(setAnonymous())
    queryClient.clear()
  }
}

export async function cancelCurrentAccount() {
  await deleteCurrentUser()
  clearSession()
  store.dispatch(setAnonymous())
  queryClient.clear()
}

export function markAnonymous() {
  store.dispatch(setAnonymous())
  queryClient.removeQueries({ queryKey: ['delegations'] })
}
