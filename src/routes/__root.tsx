import { lazy, Suspense, useEffect } from 'react'
import {
  createRootRouteWithContext,
  Link,
  Outlet,
} from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { AuthBootstrap } from '@/components/auth/auth-bootstrap.tsx'
import { SiteLayout } from '@/components/layout/site-layout.tsx'
import { Toaster } from '@/components/ui/sonner.tsx'
import { Button } from '@/components/ui/button.tsx'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty.tsx'

export interface RouterContext {
  queryClient: QueryClient
}

const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((mod) => ({
        default: mod.TanStackRouterDevtools,
      })),
    )
  : null

const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((mod) => ({
        default: mod.ReactQueryDevtools,
      })),
    )
  : null

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  useEffect(() => {
    document.documentElement.dataset.theme = 'dark'
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AuthBootstrap />
      <Outlet />
      <Toaster />
      {RouterDevtools ? (
        <Suspense fallback={null}>
          <RouterDevtools />
        </Suspense>
      ) : null}
      {QueryDevtools ? (
        <Suspense fallback={null}>
          <QueryDevtools />
        </Suspense>
      ) : null}
    </div>
  )
}

function NotFound() {
  return (
    <SiteLayout>
      <Empty className="px-6 py-16">
        <EmptyHeader>
          <EmptyTitle>页面不存在</EmptyTitle>
          <EmptyDescription>这个地址没有对应的页面。</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to="/">回首页</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </SiteLayout>
  )
}
