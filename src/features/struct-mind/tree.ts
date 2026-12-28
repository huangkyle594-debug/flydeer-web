import {
  type Cell,
  type EdgeCell,
  type Graph,
  type Id,
  type VertexCell,
  createId,
  defaultCapabilities,
  isContainerVertex,
  isEdge,
  isTreeContainerVertex,
  isTreeEdge,
  isVertex,
} from '@/features/struct-mind/model.ts'
import { connectorStyle } from '@/features/struct-mind/shapes.ts'
import type { CellStyle } from '@/features/struct-mind/style.ts'

export const treeEdgeStyle: CellStyle = {
  ...connectorStyle,
  treeEdge: true,
  edgeStyle: 'orthogonalEdgeStyle',
  strokeColor: '#0F766E',
  fontColor: '#0F766E',
  endArrow: 'classic',
}

function cellById(graph: Graph, cellId: Id | null | undefined) {
  if (!cellId) return undefined
  return graph.cells.find((cell) => cell.id === cellId)
}

export function isContainerCell(cell: Cell | null | undefined) {
  return isContainerVertex(cell)
}

export function isTreeContainer(cell: Cell | null | undefined) {
  return isTreeContainerVertex(cell)
}

export function findContainer(graph: Graph, cellId: Id | null | undefined) {
  let current = cellById(graph, cellId)
  while (current) {
    if (isContainerCell(current) && isVertex(current)) return current
    current = cellById(graph, current.parentId)
  }
  return null
}

export function findTreeContainer(graph: Graph, cellId: Id | null | undefined) {
  let current = cellById(graph, cellId)
  while (current) {
    if (isTreeContainer(current) && isVertex(current)) return current
    current = cellById(graph, current.parentId)
  }
  return null
}

export function cellOrigin(graph: Graph, cellId: Id | null | undefined) {
  let x = 0
  let y = 0
  let current = cellById(graph, cellId)
  while (current) {
    if (isVertex(current)) {
      x += current.geometry.x
      y += current.geometry.y
    }
    current = cellById(graph, current.parentId)
  }
  return { x, y }
}

function childVertices(graph: Graph, containerId: Id) {
  return graph.cells.filter(
    (cell): cell is VertexCell => isVertex(cell) && cell.parentId === containerId,
  )
}

function treeEdges(graph: Graph, containerId: Id) {
  const members = new Set(childVertices(graph, containerId).map((cell) => cell.id))
  return graph.cells.filter((cell): cell is EdgeCell => {
    if (!isEdge(cell) || !isTreeEdge(cell)) return false
    if (cell.source.type !== 'vertex' || cell.target.type !== 'vertex') return false
    return members.has(cell.source.cellId) && members.has(cell.target.cellId)
  })
}

function hasIncomingTreeEdge(graph: Graph, containerId: Id, vertexId: Id) {
  return treeEdges(graph, containerId).some(
    (edge) => edge.target.type === 'vertex' && edge.target.cellId === vertexId,
  )
}

export function findTreeRoot(
  graph: Graph,
  containerId: Id,
  excludeId?: Id,
) {
  const members = childVertices(graph, containerId).filter(
    (cell) => cell.id !== excludeId,
  )
  return (
    members.find((cell) => !hasIncomingTreeEdge(graph, containerId, cell.id)) ??
    members[0] ??
    null
  )
}

function createTreeEdge(
  containerId: Id,
  sourceId: Id,
  targetId: Id,
): EdgeCell {
  return {
    id: createId('cell'),
    kind: 'edge',
    parentId: containerId,
    value: '',
    valueType: 'html',
    source: { type: 'vertex', cellId: sourceId },
    target: { type: 'vertex', cellId: targetId },
    waypoints: [],
    label: { x: 0, y: 0, offsetX: 0, offsetY: 0 },
    style: { ...treeEdgeStyle },
    capabilities: { ...defaultCapabilities },
    locked: false,
    visible: true,
  }
}

export function attachTreeNode(
  graph: Graph,
  containerId: Id,
  vertexId: Id,
  preferredParentId?: Id | null,
): Graph {
  const container = cellById(graph, containerId)
  const vertex = cellById(graph, vertexId)
  if (
    !isTreeContainer(container) ||
    !vertex ||
    !isVertex(vertex) ||
    vertex.parentId !== containerId
  ) {
    return graph
  }
  if (hasIncomingTreeEdge(graph, containerId, vertexId)) return graph

  const members = childVertices(graph, containerId).filter(
    (cell) => cell.id !== vertexId,
  )
  if (members.length === 0) return graph

  const parent =
    preferredParentId &&
    preferredParentId !== vertexId &&
    members.some((cell) => cell.id === preferredParentId)
      ? members.find((cell) => cell.id === preferredParentId)
      : findTreeRoot(graph, containerId, vertexId)

  if (!parent || parent.id === vertexId) return graph

  return {
    ...graph,
    cells: [...graph.cells, createTreeEdge(containerId, parent.id, vertexId)],
  }
}

export function detachOrphanTreeEdges(graph: Graph, cellIds: Id[]): Graph {
  const moved = new Set(cellIds)
  const stale = new Set<Id>()

  for (const cell of graph.cells) {
    if (!isVertex(cell) || !moved.has(cell.id)) continue
    for (const edge of graph.cells) {
      if (!isTreeEdge(edge)) continue
      const sourceId = edge.source.type === 'vertex' ? edge.source.cellId : null
      const targetId = edge.target.type === 'vertex' ? edge.target.cellId : null
      if (sourceId !== cell.id && targetId !== cell.id) continue
      const source = cellById(graph, sourceId)
      const target = cellById(graph, targetId)
      if (!source || !target || !isVertex(source) || !isVertex(target)) {
        stale.add(edge.id)
        continue
      }
      if (
        !source.parentId ||
        source.parentId !== target.parentId ||
        !isTreeContainer(cellById(graph, source.parentId))
      ) {
        stale.add(edge.id)
      }
    }
  }

  if (stale.size === 0) return graph
  return {
    ...graph,
    cells: graph.cells.filter((cell) => !stale.has(cell.id)),
  }
}

export function syncTreeAfterMove(graph: Graph, cellIds: Id[]): Graph {
  let next = detachOrphanTreeEdges(graph, cellIds)
  for (const cellId of cellIds) {
    const cell = cellById(next, cellId)
    if (!cell || !isVertex(cell) || !cell.parentId) continue
    if (isTreeContainer(cellById(next, cell.parentId))) {
      next = attachTreeNode(next, cell.parentId, cell.id)
    }
  }
  return next
}

function treeChildren(graph: Graph, containerId: Id, vertexId: Id) {
  return treeEdges(graph, containerId)
    .filter(
      (edge) => edge.source.type === 'vertex' && edge.source.cellId === vertexId,
    )
    .map((edge) =>
      edge.target.type === 'vertex' ? cellById(graph, edge.target.cellId) : undefined,
    )
    .filter((cell): cell is VertexCell => Boolean(cell && isVertex(cell)))
}

function subtreeWidth(
  graph: Graph,
  containerId: Id,
  vertex: VertexCell,
  gapX: number,
  seen: Set<Id>,
): number {
  if (seen.has(vertex.id)) return vertex.geometry.width
  seen.add(vertex.id)
  const children = treeChildren(graph, containerId, vertex.id)
  if (children.length === 0) return vertex.geometry.width
  const childrenWidth = children.reduce(
    (sum, child, index) =>
      sum + subtreeWidth(graph, containerId, child, gapX, seen) + (index > 0 ? gapX : 0),
    0,
  )
  return Math.max(vertex.geometry.width, childrenWidth)
}

function placeSubtree(
  graph: Graph,
  containerId: Id,
  vertex: VertexCell,
  left: number,
  top: number,
  gapX: number,
  gapY: number,
  seen: Set<Id>,
  positions: Map<Id, { x: number; y: number }>,
) {
  if (seen.has(vertex.id)) return
  seen.add(vertex.id)

  const width = subtreeWidth(graph, containerId, vertex, gapX, new Set())
  positions.set(vertex.id, {
    x: left + (width - vertex.geometry.width) / 2,
    y: top,
  })

  const children = treeChildren(graph, containerId, vertex.id)
  let childLeft = left
  const childTop = top + vertex.geometry.height + gapY
  for (const child of children) {
    const childWidth = subtreeWidth(graph, containerId, child, gapX, new Set())
    placeSubtree(
      graph,
      containerId,
      child,
      childLeft,
      childTop,
      gapX,
      gapY,
      seen,
      positions,
    )
    childLeft += childWidth + gapX
  }
}

export function layoutTree(graph: Graph, containerId: Id): Graph {
  const container = cellById(graph, containerId)
  if (!container || !isVertex(container) || !isTreeContainer(container)) {
    return graph
  }

  const members = childVertices(graph, containerId)
  if (members.length === 0) return graph

  const gapX = 24
  const gapY = 40
  const pad = 16
  const startSize = Number(container.style.startSize ?? 28)
  const roots = members.filter(
    (cell) => !hasIncomingTreeEdge(graph, containerId, cell.id),
  )
  const layoutRoots = roots.length > 0 ? roots : [members[0]]
  const positions = new Map<Id, { x: number; y: number }>()
  const seen = new Set<Id>()
  let left = pad
  const top = startSize + pad

  for (const root of layoutRoots) {
    if (!root) continue
    const width = subtreeWidth(graph, containerId, root, gapX, new Set())
    placeSubtree(
      graph,
      containerId,
      root,
      left,
      top,
      gapX,
      gapY,
      seen,
      positions,
    )
    left += width + gapX
  }

  let maxX = 0
  let maxY = 0
  const cells = graph.cells.map((cell) => {
    if (!isVertex(cell)) return cell
    const next = positions.get(cell.id)
    const geometry = next ? { ...cell.geometry, ...next } : cell.geometry
    if (cell.parentId === containerId) {
      maxX = Math.max(maxX, geometry.x + geometry.width)
      maxY = Math.max(maxY, geometry.y + geometry.height)
    }
    return next ? { ...cell, geometry } : cell
  })

  return {
    ...graph,
    cells: cells.map((cell) => {
      if (cell.id !== containerId || !isVertex(cell)) return cell
      return {
        ...cell,
        geometry: {
          ...cell.geometry,
          width: Math.max(cell.geometry.width, maxX + pad),
          height: Math.max(cell.geometry.height, maxY + pad),
        },
      }
    }),
  }
}

export function layoutTreesForCells(graph: Graph, cellIds: Id[]): Graph {
  const containers = new Set<Id>()
  for (const cellId of cellIds) {
    const tree = findTreeContainer(graph, cellId)
    if (tree) containers.add(tree.id)
  }
  let next = graph
  for (const containerId of containers) {
    next = layoutTree(next, containerId)
  }
  return next
}
