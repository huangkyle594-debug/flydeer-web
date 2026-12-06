import {lazy, Suspense} from 'react'
import {createRootRouteWithContext, Link, Outlet,} from '@tanstack/react-router'
import type {QueryClient} from '@tanstack/react-query'
import {TooltipProvider} from '@/components/ui/tooltip.tsx'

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
    return (
        <TooltipProvider>
            <Outlet/>
            {RouterDevtools ? (
                <Suspense fallback={null}>
                    <RouterDevtools/>
                </Suspense>
            ) : null}
            {QueryDevtools ? (
                <Suspense fallback={null}>
                    <QueryDevtools/>
                </Suspense>
            ) : null}
        </TooltipProvider>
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