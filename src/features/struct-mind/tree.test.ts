import { describe, expect, it } from 'vitest'
import { createEmptyGraph, isEdge, isVertex } from '@/features/struct-mind/model.ts'
import { insertShapeIntoGraph } from '@/features/struct-mind/ops.ts'
import {
  attachTreeNode,
  layoutTree,
  syncTreeAfterMove,
} from '@/features/struct-mind/tree.ts'

describe('struct-mind tree', () => {
  it('attaches a second child with a tree edge and layouts the container', () => {
    const graph = createEmptyGraph('atlas', '根图')
    const container = insertShapeIntoGraph(graph, 'tree', { x: 200, y: 160 })
    if (!container) throw new Error('container failed')
    const first = insertShapeIntoGraph(container.graph, 'rectangle', {
      x: 80,
      y: 80,
      parentId: container.vertexId,
    })
    if (!first) throw new Error('first child failed')
    const second = insertShapeIntoGraph(first.graph, 'rectangle', {
      x: 160,
      y: 80,
      parentId: container.vertexId,
      preferredTreeParentId: first.vertexId,
    })
    if (!second) throw new Error('second child failed')

    const treeEdges = second.graph.cells.filter(
      (cell) => isEdge(cell) && cell.style.treeEdge,
    )
    expect(treeEdges.length).toBeGreaterThan(0)

    const laidOut = layoutTree(second.graph, container.vertexId)
    const child = laidOut.cells.find((cell) => cell.id === second.vertexId)
    expect(child && isVertex(child) ? child.geometry.y : 0).toBeGreaterThan(0)
  })

  it('reattaches a node after it moves into a tree container', () => {
    const graph = createEmptyGraph('atlas', '根图')
    const container = insertShapeIntoGraph(graph, 'tree', { x: 200, y: 160 })
    if (!container) throw new Error('container failed')
    const root = insertShapeIntoGraph(container.graph, 'rectangle', {
      x: 80,
      y: 80,
      parentId: container.vertexId,
    })
    if (!root) throw new Error('root failed')
    const outsider = insertShapeIntoGraph(root.graph, 'rectangle', {
      x: 400,
      y: 40,
    })
    if (!outsider) throw new Error('outsider failed')

    const moved = {
      ...outsider.graph,
      cells: outsider.graph.cells.map((cell) =>
        cell.id === outsider.vertexId
          ? { ...cell, parentId: container.vertexId }
          : cell,
      ),
    }
    const synced = attachTreeNode(
      syncTreeAfterMove(moved, [outsider.vertexId]),
      container.vertexId,
      outsider.vertexId,
      root.vertexId,
    )
    expect(
      synced.cells.some(
        (cell) =>
          isEdge(cell) &&
          cell.target.type === 'vertex' &&
          cell.target.cellId === outsider.vertexId,
      ),
    ).toBe(true)
  })
})
