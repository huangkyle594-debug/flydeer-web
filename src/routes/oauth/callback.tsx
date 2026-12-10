import { createFileRoute, redirect } from '@tanstack/react-router'
import { store } from '@/app/store.ts'
import { establishSession } from '@/features/auth/slice.ts'

export const Route = createFileRoute('/oauth/callback')({
  validateSearch: (search: Record<string, unknown>) => ({
    accessToken: typeof search.accessToken === 'string' ? search.accessToken : '',
  }),
  pendingMs: 0,
  pendingComponent: SigningIn,
  beforeLoad: async ({ search }) => {
    if (search.accessToken) {
      // 地址栏里的 token 只用于这一次落地，失败也要立刻离开，避免留在历史记录里。
      await store.dispatch(establishSession(search.accessToken)).unwrap().catch(() => undefined)
    }
    throw redirect({ to: '/', replace: true })
  },
  component: SigningIn,
})

function SigningIn() {
  return <p className="px-5 py-6 text-sm text-muted-foreground">正在登录…</p>
}
