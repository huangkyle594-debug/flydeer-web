import type { AtlasDocument, Cell, Id } from '@/features/struct-mind/model.ts'

export type EditorMode = 'edit' | 'view'

export type DocumentHistory = {
  past: AtlasDocument[]
  present: AtlasDocument
  future: AtlasDocument[]
}

export function createHistory(document: AtlasDocument): DocumentHistory {
  return { past: [], present: document, future: [] }
}

export function documentsEqual(left: AtlasDocument, right: AtlasDocument) {
  return JSON.stringify(left) === JSON.stringify(right)
}

export function commitHistory(
  history: DocumentHistory,
  next: AtlasDocument,
): DocumentHistory {
  if (documentsEqual(history.present, next)) return history
  return {
    past: [...history.past, history.present],
    present: next,
    future: [],
  }
}

export function replacePresent(
  history: DocumentHistory,
  next: AtlasDocument,
): DocumentHistory {
  if (documentsEqual(history.present, next)) return history
  return { ...history, present: next }
}

export function commitGesture(
  history: DocumentHistory,
  gestureBase: AtlasDocument,
): DocumentHistory {
  if (documentsEqual(gestureBase, history.present)) return history
  return {
    past: [...history.past, gestureBase],
    present: history.present,
    future: [],
  }
}

export function undoHistory(history: DocumentHistory): DocumentHistory {
  const previous = history.past.at(-1)
  if (!previous) return history
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  }
}

export function redoHistory(history: DocumentHistory): DocumentHistory {
  const next = history.future[0]
  if (!next) return history
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
  }
}

export type GraphSession = {
  graphId: Id
  mode: EditorMode
  selectedIds: Id[]
  clipboard: Cell[]
}

export function createSession(graphId: Id): GraphSession {
  return {
    graphId,
    mode: 'edit',
    selectedIds: [],
    clipboard: [],
  }
}

export function dirtyGraphIds(
  baseline: AtlasDocument,
  current: AtlasDocument,
): Id[] {
  const baselineGraphs = new Map(
    baseline.graphs.map((graph) => [graph.id, graph]),
  )
  return current.graphs
    .filter((graph) => {
      const original = baselineGraphs.get(graph.id)
      return !original || JSON.stringify(original) !== JSON.stringify(graph)
    })
    .map((graph) => graph.id)
}

export function shouldFetchGraph(graphId: Id, dirtyIds: readonly Id[]) {
  return !dirtyIds.includes(graphId)
}
