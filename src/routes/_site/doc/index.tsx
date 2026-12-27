import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { AlertCircleIcon } from 'lucide-react'
import { DocCard } from '@/components/docs/doc-card.tsx'
import { PageShell } from '@/components/layout/page-shell.tsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { docCatalogQueryOptions } from '@/features/docs/queries.ts'
import { publicErrorMessage } from '@/lib/http.ts'

export const Route = createFileRoute('/_site/doc/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.query({ ...docCatalogQueryOptions, staleTime: 'static' }),
  pendingComponent: DocCatalogPending,
  errorComponent: DocCatalogError,
  component: DocCatalogPage,
})

function DocCatalogPage() {
  const { data: catalog } = useSuspenseQuery(docCatalogQueryOptions)

  return (
    <PageShell className="gap-7 py-6 md:gap-9 md:py-10">
      {catalog.groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-3">
          <h2 className="text-lg leading-7 font-bold text-doc-heading">
            {group.title}
          </h2>
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:gap-4">
            {group.items.map((item) => (
              <DocCard
                key={item.slug}
                slug={item.slug}
                title={item.title}
                description={item.description}
                wide={group.layout === 'full'}
              />
            ))}
          </div>
        </div>
      ))}
    </PageShell>
  )
}

function DocCatalogPending() {
  return (
    <PageShell className="gap-7 py-6 md:gap-9 md:py-10">
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-[94px] w-full rounded-2xl" />
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-[94px] w-full rounded-2xl" />
    </PageShell>
  )
}

function DocCatalogError({ error }: { error: unknown }) {
  return (
    <PageShell className="py-6 md:py-10">
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>文档目录加载失败</AlertTitle>
        <AlertDescription>
          {publicErrorMessage(error, '文档目录加载失败，请稍后重试。')}
        </AlertDescription>
      </Alert>
    </PageShell>
  )
}
