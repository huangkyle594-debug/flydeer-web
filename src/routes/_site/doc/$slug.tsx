import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { AlertCircleIcon } from 'lucide-react'
import { MarkdownView } from '@/components/docs/markdown-view.tsx'
import { PageShell } from '@/components/layout/page-shell.tsx'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { docMarkdownQueryOptions } from '@/features/docs/queries.ts'
import { publicErrorMessage } from '@/lib/http.ts'

export const Route = createFileRoute('/_site/doc/$slug')({
  loader: ({ context: { queryClient }, params: { slug } }) =>
    queryClient.query({
      ...docMarkdownQueryOptions(slug),
      staleTime: 'static',
    }),
  pendingComponent: DocArticlePending,
  errorComponent: DocArticleError,
  component: DocArticlePage,
})

function DocArticlePage() {
  const { slug } = Route.useParams()
  const { data } = useSuspenseQuery(docMarkdownQueryOptions(slug))

  return (
    <PageShell className="pt-6 pb-8 md:pt-10 md:pb-12">
      <MarkdownView markdown={data.markdown} />
    </PageShell>
  )
}

function DocArticlePending() {
  return (
    <PageShell className="gap-4 py-6 md:py-10">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-7 w-full" />
      <Skeleton className="h-7 w-5/6" />
      <Skeleton className="h-40 w-full" />
    </PageShell>
  )
}

function DocArticleError({ error }: { error: unknown }) {
  return (
    <PageShell className="py-6 md:py-10">
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>文档加载失败</AlertTitle>
        <AlertDescription>
          {publicErrorMessage(error, '文档加载失败，请稍后重试。')}
        </AlertDescription>
      </Alert>
    </PageShell>
  )
}
