import {
  MutationObserver,
  mutationOptions,
  queryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import {
  fetchAuthorizeUrl,
  fetchCurrentUser,
  loginBySms,
  requestLogout,
  sendLoginSms,
} from '@/features/auth/api.ts'
import type { OauthProvider } from '@/features/auth/types.ts'
import { queryClient } from '@/lib/query-client.ts'

// 资料跟着这一次会话走。全局 60 秒缓存会交回旧资料，换过票之后不能用。
// 离线时查询默认会挂起，启动恢复就会停在占位。这里照常发出去，失败交给会话逻辑。
export const currentUserQueryOptions = queryOptions({
  queryKey: ['auth', 'me'],
  queryFn: fetchCurrentUser,
  staleTime: 0,
  networkMode: 'always',
})

export function fetchCurrentUserQuery() {
  return queryClient.fetchQuery(currentUserQueryOptions)
}

export function dropCurrentUserQuery() {
  void queryClient.removeQueries({ queryKey: currentUserQueryOptions.queryKey })
}

// 这些是命令。失败原因已经在业务码里，再试会重复发短信、登录或退出。
// 离线也不要挂起：弹窗需要立刻拿到网络错误。
const once = { retry: false, networkMode: 'always' } as const

export const sendLoginSmsOptions = mutationOptions({
  mutationKey: ['auth', 'sms', 'send'],
  mutationFn: (phone: string) => sendLoginSms(phone),
  ...once,
})

export const loginBySmsOptions = mutationOptions({
  mutationKey: ['auth', 'sms', 'login'],
  mutationFn: (input: { phone: string; code: string }) => loginBySms(input.phone, input.code),
  ...once,
})

export const authorizeUrlOptions = mutationOptions({
  mutationKey: ['auth', 'oauth', 'authorize'],
  mutationFn: (provider: OauthProvider) => fetchAuthorizeUrl(provider),
  ...once,
})

export const logoutOptions = mutationOptions({
  mutationKey: ['auth', 'logout'],
  mutationFn: () => requestLogout(),
  ...once,
})

// 刷新票不从这里走。拦截器和启动恢复要共用 token.ts 里的同一次请求。

export function runMutation<TData, TError, TVariables, TOnMutateResult>(
  options: UseMutationOptions<TData, TError, TVariables, TOnMutateResult>,
  variables: TVariables,
): Promise<TData> {
  return new MutationObserver(queryClient, options).mutate(variables)
}
