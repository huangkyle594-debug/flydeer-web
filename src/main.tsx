import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {Provider} from 'react-redux'
import {QueryClientProvider} from '@tanstack/react-query'
import {createRouter, RouterProvider} from '@tanstack/react-router'
import {store} from '@/app/store.ts'
import {installAuth} from '@/features/auth/auth-http.ts'
import {restoreSession} from '@/features/auth/slice.ts'
import {queryClient} from '@/lib/query-client.ts'
import {routeTree} from './routeTree.gen.ts'
import './index.css'

installAuth()
store.dispatch(restoreSession())

const router = createRouter({
    routeTree,
    context: {queryClient},
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
})

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router
    }
}

const rootElement = document.getElementById('root')
if (!rootElement) {
    throw new Error('Missing #root')
}

createRoot(rootElement).render(
    <StrictMode>
        <Provider store={store}>
            <QueryClientProvider client={queryClient}>
                <RouterProvider router={router}/>
            </QueryClientProvider>
        </Provider>
    </StrictMode>,
)