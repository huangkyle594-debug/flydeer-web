import {request} from '@/lib/http.ts'

export type OAuthProvider = 'gitee' | 'github'

export const OAUTH_PROVIDER_LABEL: Record<OAuthProvider, string> = {
    github: 'GitHub',
    gitee: 'Gitee',
}

export interface JwtTokenResponse {
    accessToken: string
}

export interface OAuthUrlResponse {
    authorizeUrl: string
}

export function sendLoginSmsCode(phone: string) {
    return request<void>('/api/v1/auth/sms/codes', {
        method: 'POST',
        body: {phone},
        auth: false,
    })
}

export function loginWithSms(phone: string, code: string) {
    return request<JwtTokenResponse>('/api/v1/auth/sms/sessions', {
        method: 'POST',
        body: {phone, code},
        auth: false,
    })
}

export function fetchOAuthAuthorizeUrl(provider: OAuthProvider) {
    return request<OAuthUrlResponse>(`/api/v1/auth/oauth/${provider}`, {
        auth: false,
    })
}

export function refreshSession() {
    return request<JwtTokenResponse>('/api/v1/auth/sessions/refresh', {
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
