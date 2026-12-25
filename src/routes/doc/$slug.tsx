import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { AlertCircleIcon } from 'lucide-react'
import { MarkdownView } from '@/components/docs/markdown-view.tsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { docMarkdownQueryOptions } from '@/features/docs/queries.ts'

export const Route = createFileRoute('/doc/$slug')({
  loader: ({ context: { queryClient }, params: { slug } }) =>
    queryClient.ensureQueryData(docMarkdownQueryOptions(slug)),
  pendingComponent: DocArticlePending,
  errorComponent: DocArticleError,
  component: DocArticlePage,
})

function DocArticlePage() {
  const { slug } = Route.useParams()
  const { data } = useSuspenseQuery(docMarkdownQueryOptions(slug))

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pt-6 pb-8 md:px-6 md:pt-10 md:pb-12 xl:px-36">
      <MarkdownView markdown={data.markdown} />
    </section>
  )
}

function DocArticlePending() {
  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-6 md:px-6 md:py-10 xl:px-36">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-7 w-full" />
      <Skeleton className="h-7 w-5/6" />
      <Skeleton className="h-40 w-full" />
    </section>
  )
}

function DocArticleError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : '未知错误'
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-6 md:py-10 xl:px-36">
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>文档加载失败</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    </section>
  )
}
