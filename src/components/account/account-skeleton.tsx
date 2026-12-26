import { PageShell } from '@/components/layout/page-shell.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'

export function AccountSkeleton() {
  return (
    <PageShell width="narrow" className="gap-5 py-6 md:py-10">
      <Skeleton className="h-9 w-24" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </PageShell>
  )
}
