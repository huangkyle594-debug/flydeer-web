import {env} from '@/lib/env.ts'
import {clearAccessToken, getAccessToken, setAccessToken,} from '@/lib/access-token.ts'

export interface ApiFieldError {
    field: string
    message: string
}

export interface ApiResult<T> {
    code: number
    message: string
    data?: T
}

export class ApiError extends Error {
    readonly status: number
    readonly code: number
    readonly data: unknown

    constructor(status: number, code: number, message: string, data?: unknown) {
        super(message)
        this.name = 'ApiError'
        this.status = status
        this.code = code
        this.data = data
    }
}

export interface HttpRequestOptions {
    signal?: AbortSignal
    timeoutMs?: number
}

interface RequestOptions extends HttpRequestOptions {
    method?: string
    body?: unknown
    auth?: boolean
    retryOnAuthError?: boolean
}

const AUTH_ERROR_CODES = new Set([20001, 20002])
const SESSION_CLEAR_CODES = new Set([20003, 21003, 30201])
const DEFAULT_TIMEOUT_MS = 15_000
const NETWORK_ERROR_STATUS = 0
const TIMEOUT_ERROR_STATUS = 408

let refreshPromise: Promise<boolean> | null = null
const sessionClearedListeners = new Set<(error: ApiError | null) => void>()

export function subscribeSessionCleared(
    listener: (error: ApiError | null) => void,
) {
    sessionClearedListeners.add(listener)
    return () => {
        sessionClearedListeners.delete(listener)
    }
}

function notifySessionCleared(error: ApiError | null) {
    sessionClearedListeners.forEach((listener) => listener(error))
}

export function apiUrl(path: string) {
    const base = env.apiBaseUrl.replace(/\/$/, '')
    const normalized = path.startsWith('/') ? path : `/${path}`
    return `${base}${normalized}`
}

export function isAbortError(error: unknown) {
    if (!(error instanceof Error)) return false
    return (
        error.name === 'AbortError' ||
        error.name === 'CancelledError' ||
        error.message === 'CancelledError'
    )
}

function isTimeoutError(error: unknown) {
    return error instanceof Error && error.name === 'TimeoutError'
}

export function apiErrorMessage(error: unknown, fallback: string) {
    if (isAbortError(error)) return fallback
    if (error instanceof ApiError) {
        if (error.code === 99999 || error.status >= 500) {
            return error.message || '系统繁忙，请稍后重试'
        }
        return error.message || fallback
    }
    if (error instanceof Error && error.message) return error.message
    return fallback
}

export function publicErrorMessage(error: unknown, fallback: string) {
    if (error instanceof ApiError) return fallback
    if (!(error instanceof Error) || !error.message) return fallback
    if (isAbortError(error)) return fallback
    if (error.message.startsWith('GET ')) return fallback
    return error.message
}

export function apiFieldErrors(error: unknown): ApiFieldError[] {
    if (!(error instanceof ApiError) || error.code !== 10001) return []
    if (!Array.isArray(error.data)) return []
    return error.data.filter((item): item is ApiFieldError => {
        if (!item || typeof item !== 'object') return false
        const fieldError = item as Partial<ApiFieldError>
        return (
            typeof fieldError.field === 'string' &&
            typeof fieldError.message === 'string'
        )
    })
}

function isAuthPath(path: string) {
    return path.startsWith('/api/v1/auth/')
}

function mergeAbortSignals(signals: AbortSignal[]) {
    if (typeof AbortSignal.any === 'function') {
        return AbortSignal.any(signals)
    }

    const controller = new AbortController()
    for (const signal of signals) {
        if (signal.aborted) {
            controller.abort(signal.reason)
            break
        }
        signal.addEventListener(
            'abort',
            () => {
                controller.abort(signal.reason)
            },
            {once: true},
        )
    }
    return controller.signal
}

function toTransportError(
    error: unknown,
    callerSignal: AbortSignal | undefined,
    timeoutSignal: AbortSignal,
) {
    if (error instanceof ApiError) return error
    if (callerSignal?.aborted) return error
    if (timeoutSignal.aborted || isTimeoutError(error)) {
        return new ApiError(
            TIMEOUT_ERROR_STATUS,
            TIMEOUT_ERROR_STATUS,
            '请求超时，请稍后重试',
        )
    }
    if (isAbortError(error)) return error
    return new ApiError(
        NETWORK_ERROR_STATUS,
        NETWORK_ERROR_STATUS,
        '网络异常，请稍后重试',
    )
}

async function send(
    input: string,
    init: RequestInit,
    options: HttpRequestOptions = {},
) {
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
    const timeoutSignal = AbortSignal.timeout(timeoutMs)
    const signal = options.signal
        ? mergeAbortSignals([options.signal, timeoutSignal])
        : timeoutSignal

    try {
        const response = await fetch(input, {...init, signal})
        const text = await response.text()
        return {response, text}
    } catch (error) {
        throw toTransportError(error, options.signal, timeoutSignal)
    }
}

function parseApiBody(text: string): ApiResult<unknown> | null {
    if (!text) return null
    try {
        return JSON.parse(text) as ApiResult<unknown>
    } catch {
        return null
    }
}

async function refreshAccessToken(): Promise<boolean> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const data = await request<{ accessToken: string }>(
                    '/api/v1/auth/sessions/refresh',
                    {
                        method: 'POST',
                        auth: false,
                        retryOnAuthError: false,
                    },
                )
                if (!data?.accessToken) {
                    clearSession(null)
                    return false
                }
                setAccessToken(data.accessToken)
                return true
            } catch (error) {
                clearSession(error instanceof ApiError ? error : null)
                return false
            }
        })().finally(() => {
            refreshPromise = null
        })
    }
    return refreshPromise
}

export function clearSession(error: ApiError | null = null) {
    const hadToken = Boolean(getAccessToken())
    clearAccessToken()
    if (hadToken || error) notifySessionCleared(error)
}

export async function request<T>(
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    const {
        method = 'GET',
        body,
        auth = !isAuthPath(path),
        retryOnAuthError = auth,
        signal,
        timeoutMs,
    } = options

    const headers = new Headers()
    if (body !== undefined) {
        headers.set('Content-Type', 'application/json')
    }

    const token = getAccessToken()
    if (auth && token) {
        headers.set('Authorization', `Bearer ${token}`)
    }

    const {response, text} = await send(
        apiUrl(path),
        {
            method,
            headers,
            credentials: 'include',
            body: body === undefined ? undefined : JSON.stringify(body),
        },
        {signal, timeoutMs},
    )

    const payload = parseApiBody(text)
    const code = payload?.code
    const message = payload?.message || `请求失败（${response.status}）`

    if (response.ok && code === 0) {
        return payload?.data as T
    }

    const error = new ApiError(
        response.status,
        typeof code === 'number' ? code : response.status,
        message,
        payload?.data,
    )

    if (
        retryOnAuthError &&
        (response.status === 401 || AUTH_ERROR_CODES.has(error.code))
    ) {
        const refreshed = await refreshAccessToken()
        if (refreshed) {
            return request<T>(path, {...options, retryOnAuthError: false})
        }
    }

    if (SESSION_CLEAR_CODES.has(error.code)) {
        clearSession(error)
    }

    throw error
}

export async function fetchPublicJson<T>(
    path: string,
    options: HttpRequestOptions = {},
): Promise<T> {
    const {response, text} = await send(path, {}, options)

    if (!response.ok) {
        throw new ApiError(response.status, response.status, `GET ${path} failed`)
    }

    try {
        return JSON.parse(text) as T
    } catch {
        throw new ApiError(response.status, response.status, `GET ${path} failed`)
    }
}

export async function fetchPublicText(
    path: string,
    options: HttpRequestOptions = {},
): Promise<string> {
    const {response, text} = await send(path, {}, options)

    if (!response.ok) {
        throw new ApiError(response.status, response.status, `GET ${path} failed`)
    }

    return text
}
