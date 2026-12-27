import { createFileRoute, redirect } from '@tanstack/react-router'
import { AlertCircleIcon } from 'lucide-react'
import { AccountPage } from '@/components/account/account-page.tsx'
import { AccountSkeleton } from '@/components/account/account-skeleton.tsx'
import { PageShell } from '@/components/layout/page-shell.tsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { store } from '@/app/store.ts'
import { readCachedProfile, waitForAuthReady } from '@/features/auth/session.ts'
import { currentUserQueryOptions } from '@/features/user/queries.ts'
import { delegationsQueryOptions } from '@/features/delegation/queries.ts'
import { apiErrorMessage } from '@/lib/http.ts'

export const Route = createFileRoute('/_site/account')({
  beforeLoad: async () => {
    await waitForAuthReady()
    if (store.getState().auth.status !== 'authenticated') {
      throw redirect({ to: '/' })
    }
  },
  loader: async ({ context: { queryClient } }) => {
    const profile =
      readCachedProfile() ??
      (await queryClient.query({
        ...currentUserQueryOptions,
        staleTime: 'static',
      }))
    if (!profile.verified) return
    await Promise.all([
      queryClient.query({
        ...delegationsQueryOptions('DELEGATOR'),
        staleTime: 'static',
      }),
      queryClient.query({
        ...delegationsQueryOptions('DELEGATED'),
        staleTime: 'static',
      }),
    ])
  },
  pendingComponent: AccountSkeleton,
  errorComponent: AccountError,
  component: AccountPage,
})

function AccountError({ error }: { error: unknown }) {
  return (
    <PageShell width="narrow" className="py-6 md:py-10">
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>账户信息加载失败</AlertTitle>
        <AlertDescription>
          {apiErrorMessage(error, '账户信息加载失败，请稍后重试。')}
        </AlertDescription>
      </Alert>
    </PageShell>
  )
}
