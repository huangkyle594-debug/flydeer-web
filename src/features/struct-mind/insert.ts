import type { Graph as MaxGraph } from '@maxgraph/core'
import type { Graph, Id } from '@/features/struct-mind/model.ts'
import { findShape } from '@/features/struct-mind/shapes.ts'
import {
  findContainer,
  findTreeContainer,
} from '@/features/struct-mind/tree.ts'
import { visibleInsertPoint } from '@/features/struct-mind/viewport.ts'

export type InsertRequest = {
  shapeId: string
  x: number
  y: number
  parentId: Id | null
  preferredTreeParentId: Id | null
}

export function planInsert(
  graph: Graph,
  engine: MaxGraph,
  container: HTMLDivElement,
  shapeId: string,
  options: {
    point?: { x: number; y: number }
    hitId?: Id | null
    selectedId?: Id | null
  } = {},
): InsertRequest | null {
  const template = findShape(shapeId)
  if (!template) return null

  const hitId = options.hitId ?? null
  const selectedId = options.selectedId ?? null
  const dropContainer = findContainer(graph, hitId)
  const selectedContainer = findContainer(graph, selectedId)
  const treeFromHit = findTreeContainer(graph, dropContainer?.id)
  const treeFromSelection = findTreeContainer(graph, selectedContainer?.id)
  const useSelectionParent = !options.point && Boolean(selectedContainer)
  const parentContainer =
    dropContainer ?? (useSelectionParent ? selectedContainer : null)
  const treeContainer =
    treeFromHit ?? (useSelectionParent ? treeFromSelection : null)

  const preferredTreeParentId =
    treeContainer && hitId && hitId !== treeContainer.id
      ? hitId
      : treeContainer &&
          selectedId &&
          selectedId !== treeContainer.id &&
          graph.cells.find((cell) => cell.id === selectedId)?.parentId ===
            treeContainer.id
        ? selectedId
        : null

  const point =
    options.point ?? visibleInsertPoint(engine, container, template.size)

  return {
    shapeId,
    x: engine.snap(point.x),
    y: engine.snap(point.y),
    parentId: parentContainer?.id ?? null,
    preferredTreeParentId,
  }
}
