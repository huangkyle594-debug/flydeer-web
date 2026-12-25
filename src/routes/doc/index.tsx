import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { AlertCircleIcon } from 'lucide-react'
import { DocCard } from '@/components/docs/doc-card.tsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { docCatalogQueryOptions } from '@/features/docs/queries.ts'

export const Route = createFileRoute('/doc/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(docCatalogQueryOptions),
  pendingComponent: DocCatalogPending,
  errorComponent: DocCatalogError,
  component: DocCatalogPage,
})

function DocCatalogPage() {
  const { data: catalog } = useSuspenseQuery(docCatalogQueryOptions)

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-7 px-4 py-6 md:gap-9 md:px-6 md:py-10 xl:px-36">
      {catalog.groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-3">
          <h2 className="text-lg leading-7 font-bold text-[#d7eef4]">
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
    </section>
  )
}

function DocCatalogPending() {
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-7 px-4 py-6 md:gap-9 md:px-6 md:py-10 xl:px-36">
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-[94px] w-full rounded-2xl" />
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-[94px] w-full rounded-2xl" />
    </section>
  )
}

function DocCatalogError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : '未知错误'
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-6 md:py-10 xl:px-36">
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>文档目录加载失败</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    </section>
  )
}
