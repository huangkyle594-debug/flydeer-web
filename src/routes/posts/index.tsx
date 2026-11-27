import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { postsQueryOptions } from '@/features/posts/queries.ts'

export const Route = createFileRoute('/posts/')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(postsQueryOptions),
  pendingComponent: () => <p className="px-5 py-6">文章加载中…</p>,
  errorComponent: PostsError,
  component: PostsPage,
})

function PostsPage() {
  const { data: posts } = useSuspenseQuery(postsQueryOptions)

  return (
    <section className="px-5 py-6">
      <h1 className="text-2xl font-semibold">文章</h1>
      <ul className="mt-4 space-y-2">
        {posts.slice(0, 20).map((post) => (
          <li key={post.id}>
            <Link
              className="underline decoration-zinc-300 underline-offset-4 hover:decoration-current"
              to="/posts/$postId"
              params={{ postId: String(post.id) }}
            >
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PostsError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : '未知错误'
  return <p className="px-5 py-6 text-red-700 dark:text-red-400">加载失败：{message}</p>
}