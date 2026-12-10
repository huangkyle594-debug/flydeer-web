import {AxiosHeaders} from 'axios'
import {store} from '@/app/store.ts'
import {accessTokenUpdated, clearAuthSession} from '@/features/auth/slice.ts'
import {getAccessToken, refreshAccessToken} from '@/features/auth/token.ts'
import {ApiError, ErrorCode, http, isApiError} from '@/lib/http.ts'

type InstalledClient = typeof http & { authInstalled?: boolean }

const SESSION_ENDING = new Set<number>([
    ErrorCode.NEED_LOGIN,
    ErrorCode.LOGIN_EXPIRED,
    ErrorCode.USER_MISSING,
    ErrorCode.USER_DISABLED,
])

function isCredentialRequest(url: string | undefined) {
    return !!url && url.includes('/api/v1/auth/')
}

function shouldDropSession(error: unknown) {
    return isApiError(error) && SESSION_ENDING.has(error.code)
}

export function installAuth() {
    const client = http as InstalledClient
    if (client.authInstalled) return
    client.authInstalled = true

    http.interceptors.request.use((config) => {
        // 认证接口自己靠 Cookie。带上过期的 Access Token 时，刷新会先被 30010 拦住。
        if (isCredentialRequest(config.url)) return config
        const token = getAccessToken()
        if (!token) return config
        const headers = AxiosHeaders.from(config.headers)
        headers.set('Authorization', `Bearer ${token}`)
        config.headers = headers
        return config
    })

    http.interceptors.response.use(
        (response) => response,
        async (error: unknown) => {
            if (!(error instanceof ApiError) || error.code !== ErrorCode.TOKEN_INVALID) {
                return Promise.reject(error)
            }
            const config = error.config
            if (!config || config._retry || isCredentialRequest(config.url)) {
                return Promise.reject(error)
            }
            config._retry = true
            try {
                const token = await refreshAccessToken()
                store.dispatch(accessTokenUpdated(token))
                return http(config)
            } catch (refreshError) {
                if (shouldDropSession(refreshError) && store.getState().auth.phase === 'authenticated') {
                    clearAuthSession(store.dispatch)
                }
                return Promise.reject(error)
            }
        },
    )
}
