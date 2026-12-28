import { describe, expect, it } from 'vitest'
import { createEmptyDocument, isVertex } from '@/features/struct-mind/model.ts'
import {
  addGraphPointing,
  closeNestedGraph,
  createSubgraph,
  danglingGraphIds,
  insertEdgeIntoGraph,
  insertShapeIntoGraph,
  nestPath,
  nestTree,
  pasteCellsIntoGraph,
  removeCellsFromGraph,
  selectedClipboardCells,
  validateDocument,
} from '@/features/struct-mind/ops.ts'

describe('struct-mind ops', () => {
  it('creates a valid empty atlas', () => {
    const document = createEmptyDocument()
    expect(validateDocument(document)).toEqual([])
    expect(nestTree(document)?.graphId).toBe(document.atlas.rootGraphId)
  })

  it('inserts a shape into the root graph', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    expect(inserted).not.toBeNull()
    expect(inserted?.graph.cells).toHaveLength(1)
    expect(inserted?.graph.cells[0]?.kind).toBe('vertex')
  })

  it('creates a nested subgraph and records the nest path', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    if (!inserted) throw new Error('insert failed')
    const withCell = {
      ...document,
      graphs: [inserted.graph],
    }
    const next = createSubgraph(
      withCell,
      graph.id,
      inserted.vertexId,
      '子图',
    )
    const child = next.graphs.find((item) => item.id !== graph.id)
    expect(child).toBeDefined()
    expect(nestPath(next, child!.id).map((node) => node.name)).toEqual([
      '根图',
      '子图',
    ])
    expect(validateDocument(next)).toEqual([])
  })

  it('closes a nested subgraph by removing its nest pointing', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 80, y: 60 })
    if (!inserted) throw new Error('insert failed')
    const withCell = {
      ...document,
      graphs: [inserted.graph],
    }
    const next = createSubgraph(
      withCell,
      graph.id,
      inserted.vertexId,
      '子图',
    )
    const child = next.graphs.find((item) => item.id !== graph.id)
    if (!child) throw new Error('missing child')
    const closed = closeNestedGraph(next, child.id)

    expect(nestPath(closed, child.id)).toEqual([])
    expect(danglingGraphIds(closed)).toEqual([child.id])
    expect(closeNestedGraph(closed, closed.atlas.rootGraphId)).toBe(closed)
  })

  it('keeps pointing writes inside the atlas', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'ellipse', { x: 40, y: 40 })
    if (!inserted) throw new Error('insert failed')
    const withCell = { ...document, graphs: [inserted.graph] }
    const pointed = addGraphPointing(
      withCell,
      graph.id,
      inserted.vertexId,
      graph.id,
      false,
    )
    const vertex = pointed.graphs[0]?.cells.find(isVertex)
    expect(vertex?.pointings).toHaveLength(1)
  })

  it('removes a vertex together with its edges', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const first = insertShapeIntoGraph(graph, 'rectangle', { x: 40, y: 40 })
    if (!first) throw new Error('insert failed')
    const second = insertShapeIntoGraph(first.graph, 'rectangle', {
      x: 200,
      y: 40,
    })
    if (!second) throw new Error('insert failed')
    const edged = insertEdgeIntoGraph(second.graph, {
      sourceId: first.vertexId,
      targetId: second.vertexId,
    })
    if (!edged) throw new Error('edge failed')
    const next = removeCellsFromGraph(edged.graph, [first.vertexId])
    expect(next.cells).toHaveLength(1)
    expect(next.cells[0]?.id).toBe(second.vertexId)
  })

  it('pastes cloned cells with new ids and copied pointings', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 40, y: 40 })
    if (!inserted) throw new Error('insert failed')
    const withPointing = addGraphPointing(
      { ...document, graphs: [inserted.graph] },
      graph.id,
      inserted.vertexId,
      graph.id,
      false,
    )
    const source = withPointing.graphs[0]!
    const clipboard = selectedClipboardCells(source, [inserted.vertexId])
    const pasted = pasteCellsIntoGraph(source, clipboard, 20)
    expect(pasted.pastedIds).toHaveLength(1)
    expect(pasted.pastedIds[0]).not.toBe(inserted.vertexId)
    const clone = pasted.graph.cells.find(
      (cell) => cell.id === pasted.pastedIds[0],
    )
    expect(clone && isVertex(clone) ? clone.pointings : []).toHaveLength(1)
    expect(
      clone && isVertex(clone) ? clone.pointings[0]?.id : '',
    ).not.toBe(
      source.cells.find(isVertex)?.pointings[0]?.id,
    )
  })

  it('reports dangling graphs after the nest pointing is gone', () => {
    const document = createEmptyDocument()
    const graph = document.graphs[0]
    const inserted = insertShapeIntoGraph(graph, 'rectangle', { x: 40, y: 40 })
    if (!inserted) throw new Error('insert failed')
    const next = createSubgraph(
      { ...document, graphs: [inserted.graph] },
      graph.id,
      inserted.vertexId,
      '子图',
    )
    const childId = next.graphs.find((item) => item.id !== graph.id)?.id
    const stripped = {
      ...next,
      graphs: next.graphs.map((item) =>
        item.id === graph.id
          ? {
              ...item,
              cells: item.cells.map((cell) =>
                isVertex(cell) ? { ...cell, pointings: [] } : cell,
              ),
            }
          : item,
      ),
    }
    expect(danglingGraphIds(stripped)).toEqual([childId])
  })
})
