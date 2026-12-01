import { lazy, Suspense, useEffect } from 'react'
import {
  createRootRouteWithContext,
  Link,
  Outlet,
} from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { setTheme, type ThemeMode } from '@/features/theme/theme-slice.ts'
import { useAppDispatch, useAppSelector } from '@/app/hooks.ts'
import { AppTools } from '@/webmcp/app-tools.tsx'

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
  const mode = useAppSelector((state) => state.theme.mode)
  const dispatch = useAppDispatch()

  useEffect(() => {
    document.documentElement.dataset.theme = mode
  }, [mode])

  const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark'

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
        <nav className="flex gap-4">
          <Link
            to="/"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 [&.active]:font-medium [&.active]:text-zinc-900 dark:[&.active]:text-zinc-100"
          >
            首页
          </Link>
          <Link
            to="/posts"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 [&.active]:font-medium [&.active]:text-zinc-900 dark:[&.active]:text-zinc-100"
          >
            文章
          </Link>
        </nav>
        <button
          type="button"
          className="rounded-md border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          onClick={() => dispatch(setTheme(nextMode))}
        >
          {mode === 'dark' ? '浅色' : '深色'}
        </button>
      </header>
      <AppTools />
      <main>
        <Outlet />
      </main>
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
    <section className="px-5 py-6">
      <h1 className="text-2xl font-semibold">页面不存在</h1>
      <Link className="mt-4 inline-block underline underline-offset-4" to="/">
        回首页
      </Link>
    </section>
  )
}