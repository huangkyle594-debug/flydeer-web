import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { postQueryOptions } from '@/features/posts/queries.ts'

export const Route = createFileRoute('/posts/$postId')({
  loader: ({ context: { queryClient }, params: { postId } }) =>
    queryClient.ensureQueryData(postQueryOptions(postId)),
  pendingComponent: () => <p className="px-5 py-6">详情加载中…</p>,
  errorComponent: PostError,
  component: PostPage,
})

function PostPage() {
  const { postId } = Route.useParams()
  const { data: post } = useSuspenseQuery(postQueryOptions(postId))

  return (
    <article className="px-5 py-6">
      <p>
        <Link className="underline underline-offset-4" to="/posts">
          返回列表
        </Link>
      </p>
      <h1 className="mt-4 text-2xl font-semibold">{post.title}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-zinc-700 dark:text-zinc-300">
        {post.body}
      </p>
    </article>
  )
}

function PostError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : '未知错误'
  return <p className="px-5 py-6 text-red-700 dark:text-red-400">加载失败：{message}</p>
}