import { describe, expect, it } from 'vitest'
import { createEmptyDocument } from '@/features/struct-mind/model.ts'
import {
  createSubgraph,
  insertShapeIntoGraph,
  replaceGraphCells,
} from '@/features/struct-mind/ops.ts'
import {
  dirtyGraphIds,
  shouldFetchGraph,
} from '@/features/struct-mind/session.ts'

describe('struct-mind session dirty flags', () => {
  it('marks an edited graph dirty and keeps clean graphs fetchable', () => {
    const baseline = createEmptyDocument()
    const graph = baseline.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    if (!inserted) throw new Error('insert failed')
    const current = replaceGraphCells(
      baseline,
      graph.id,
      inserted.graph.cells,
    )

    expect(dirtyGraphIds(baseline, baseline)).toEqual([])
    expect(dirtyGraphIds(baseline, current)).toEqual([graph.id])
    expect(shouldFetchGraph(graph.id, [graph.id])).toBe(false)
    expect(shouldFetchGraph(graph.id, [])).toBe(true)
  })

  it('marks a newly created subgraph dirty', () => {
    const baseline = createEmptyDocument()
    const graph = baseline.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    if (!inserted) throw new Error('insert failed')
    const withCell = replaceGraphCells(
      baseline,
      graph.id,
      inserted.graph.cells,
    )
    const vertex = inserted.graph.cells[0]
    if (!vertex) throw new Error('missing vertex')
    const current = createSubgraph(withCell, graph.id, vertex.id, '子图')
    const created = current.graphs.find(
      (item) => item.id !== graph.id,
    )

    expect(created).toBeDefined()
    expect(dirtyGraphIds(baseline, current)).toEqual(
      expect.arrayContaining([graph.id, created!.id]),
    )
    expect(shouldFetchGraph(created!.id, [created!.id])).toBe(false)
  })
})
