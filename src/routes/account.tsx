import { createFileRoute, redirect } from '@tanstack/react-router'
import { AccountPage } from '@/components/account/account-page.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { store } from '@/app/store.ts'
import { waitForAuthReady } from '@/features/auth/session.ts'

export const Route = createFileRoute('/account')({
  beforeLoad: async () => {
    await waitForAuthReady()
    if (store.getState().auth.status !== 'authenticated') {
      throw redirect({ to: '/' })
    }
  },
  pendingComponent: AccountPending,
  component: AccountPage,
})

function AccountPending() {
  return (
    <section className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-5 px-4 py-6 md:px-6 md:py-10">
      <Skeleton className="h-9 w-24" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </section>
  )
}
