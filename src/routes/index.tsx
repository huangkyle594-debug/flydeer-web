import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})



function HomePage() {
  return (
    <section className="px-5 py-6">
      <h1 className="text-3xl font-semibold tracking-tight">Flydeer</h1>
      <p className="mt-3 max-w-xl text-zinc-600 dark:text-zinc-400">
        路由、服务端缓存和客户端状态已经分开。
      </p>
      <Link
        className="mt-4 inline-block underline underline-offset-4"
        to="/posts"
      >
        去看看文章
      </Link>
    </section>
  )
}