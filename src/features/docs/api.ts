import { fetchPublicJson, fetchPublicText } from '@/lib/http.ts'

export interface DocItem {
  slug: string
  title: string
  description: string
  file: string
}

export interface DocGroup {
  title: string
  layout: 'full' | 'grid'
  items: DocItem[]
}

export interface DocCatalog {
  groups: DocGroup[]
}

export function fetchDocCatalog() {
  return fetchPublicJson<DocCatalog>('/docs/catalog.json')
}

export function fetchDocMarkdown(file: string) {
  return fetchPublicText(`/docs/${file}`)
}

export function findDoc(catalog: DocCatalog, slug: string) {
  for (const group of catalog.groups) {
    const item = group.items.find((entry) => entry.slug === slug)
    if (item) return item
  }
  return undefined
}
