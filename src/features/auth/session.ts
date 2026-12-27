import {store} from '@/app/store.ts'
import {queryClient} from '@/lib/query-client.ts'
import {clearSession} from '@/lib/http.ts'
import {clearLegacyAuthStorage, getAccessToken, setAccessToken,} from '@/lib/access-token.ts'
import {loginWithSms, logoutSession, refreshSession,} from '@/features/auth/api.ts'
import {setAnonymous, setAuthenticated} from '@/features/auth/auth-slice.ts'
import {fetchCurrentUser} from '@/features/user/api.ts'
import {currentUserQueryKey} from '@/features/user/queries.ts'
import type {UserProfile} from '@/features/user/profile.ts'

async function loadCurrentUser() {
    const profile = await fetchCurrentUser()
    queryClient.setQueryData(currentUserQueryKey, profile)
    store.dispatch(setAuthenticated())
    return profile
}

export async function endSession() {
    clearSession()
    store.dispatch(setAnonymous())
    queryClient.clear()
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
        await endSession()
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

export async function logoutCurrentSession() {
    try {
        await logoutSession()
    } catch {
        // 服务端退出失败时仍清本地会话，避免界面停在已登录。
    }
    await endSession()
}

export function markAnonymous() {
    store.dispatch(setAnonymous())
    queryClient.clear()
}

export function readCachedProfile() {
    return queryClient.getQueryData<UserProfile>(currentUserQueryKey) ?? null
}
