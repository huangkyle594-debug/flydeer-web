import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button.tsx'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { completeLogin } from '@/features/auth/session.ts'
import { apiErrorMessage } from '@/lib/http.ts'

export const Route = createFileRoute('/_site/oauth/callback')({
  component: OAuthCallbackPage,
})

function readAccessTokenFromHash() {
  const hash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash
  const token = new URLSearchParams(hash).get('accessToken')
  return token ? decodeURIComponent(token) : null
}

function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [accessToken] = useState(readAccessTokenFromHash)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.history.replaceState(null, '', window.location.pathname)
    if (!accessToken) return

    let cancelled = false
    void completeLogin(accessToken)
      .then((profile) => {
        if (cancelled) return
        void navigate({ to: profile.verified ? '/' : '/account' })
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        setError(apiErrorMessage(caught, '登录失败，请返回首页重试。'))
      })

    return () => {
      cancelled = true
    }
  }, [accessToken, navigate])

  const message =
    error ??
    (accessToken ? null : '没有拿到登录凭证，请返回首页重新登录。')

  if (message) {
    return (
      <Empty className="px-6 py-16">
        <EmptyHeader>
          <EmptyTitle>登录未完成</EmptyTitle>
          <EmptyDescription>{message}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to="/">回首页</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Empty className="px-6 py-16">
      <EmptyHeader>
        <Spinner />
        <EmptyTitle>正在完成登录</EmptyTitle>
        <EmptyDescription>请稍候，马上带你回到飞天小鹭。</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
