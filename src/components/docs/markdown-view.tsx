import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const components: Components = {
  h1: ({ children }) => (
    <h1 className="text-[28px] leading-10 font-bold text-foreground">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 border-b border-header-border pb-1.5 text-[22px] leading-8 font-bold text-foreground">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 text-lg leading-7 font-bold text-foreground">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="pt-4 text-base leading-7 text-foreground first:pt-4">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="flex list-disc flex-col gap-1 pt-3 pl-6 text-base leading-7 text-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-1 pt-3 pl-6 text-base leading-7 text-foreground">
      {children}
    </ol>
  ),
  li: ({ children }) => <li>{children}</li>,
  a: ({ href, children }) => (
    <a href={href} className="underline underline-offset-2">
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="text-sm leading-7">{children}</code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-3 rounded-xl border border-header-border bg-header px-4 py-3 text-base leading-7 text-muted-foreground">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="doc-table mt-3 w-full overflow-x-auto">
      <table className="w-full border-collapse text-sm leading-[22px] [&_td:last-child]:text-foreground">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  th: ({ children }) => (
    <th className="border border-header-border bg-card px-3 py-2 text-left font-bold text-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-header-border px-3 py-2 text-muted-foreground">
      {children}
    </td>
  ),
}

export function MarkdownView({ markdown }: { markdown: string }) {
  return (
    <article className="w-full">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </article>
  )
}
