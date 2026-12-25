import { queryOptions } from '@tanstack/react-query'
import {
  fetchDocCatalog,
  fetchDocMarkdown,
  findDoc,
} from '@/features/docs/api.ts'

export const docCatalogQueryOptions = queryOptions({
  queryKey: ['docs', 'catalog'],
  queryFn: fetchDocCatalog,
})

export function docMarkdownQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ['docs', 'markdown', slug],
    queryFn: async () => {
      const catalog = await fetchDocCatalog()
      const doc = findDoc(catalog, slug)
      if (!doc) {
        throw new Error(`文档不存在：${slug}`)
      }
      const markdown = await fetchDocMarkdown(doc.file)
      return { doc, markdown }
    },
  })
}
