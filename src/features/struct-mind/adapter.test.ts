import { Graph } from '@maxgraph/core'
import { describe, expect, it } from 'vitest'
import {
  applyDomainCells,
  readDomainCells,
} from '@/features/struct-mind/adapter.ts'
import { createEmptyDocument, isVertex } from '@/features/struct-mind/model.ts'
import {
  addGraphPointing,
  insertShapeIntoGraph,
} from '@/features/struct-mind/ops.ts'

describe('struct-mind adapter', () => {
  it('round-trips domain cells and keeps pointings', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]!
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    if (!inserted) throw new Error('insert failed')
    const pointed = addGraphPointing(
      { ...document, graphs: [inserted.graph] },
      graph.id,
      inserted.vertexId,
      graph.id,
      false,
    )
    const cells = pointed.graphs[0]!.cells
    const container = window.document.createElement('div')
    window.document.body.appendChild(container)
    const engine = new Graph(container)

    applyDomainCells(engine, cells)
    const read = readDomainCells(engine, cells)
    const vertex = read.find(isVertex)

    expect(read).toHaveLength(1)
    expect(vertex?.pointings).toHaveLength(1)
    expect(vertex?.locked).toBe(false)
    expect(vertex?.capabilities.movable).toBe(true)

    engine.destroy()
    container.remove()
  })
})
