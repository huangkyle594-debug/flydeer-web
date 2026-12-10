import { refreshToken } from '@/features/auth/api.ts'

let accessToken: string | null = null
let refreshInFlight: Promise<string> | null = null
let exclusive: Promise<unknown> = Promise.resolve()

export function getAccessToken() {
  return accessToken
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

// 并发的过期请求只换一次票，避免同时打出多条刷新把后写的 Cookie 覆盖掉。
export function refreshAccessToken() {
  if (!refreshInFlight) {
    refreshInFlight = refreshToken()
      .then((data) => {
        accessToken = data.accessToken
        return data.accessToken
      })
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

// 启动恢复、短信登录和 OAuth 落地都会写同一份会话，串行后才不会互相清掉。
export function runExclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = exclusive.then(task, task)
  exclusive = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}
