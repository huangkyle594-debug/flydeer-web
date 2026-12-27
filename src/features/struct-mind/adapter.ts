import type { Cell as MaxCell, CellStyle, Graph as MaxGraph } from '@maxgraph/core'
import {
  type Cell,
  type EdgeCell,
  type EdgeEnd,
  type StyleDict,
  type VertexCell,
  isVertex,
} from '@/features/struct-mind/model.ts'

function toStyleDict(style: CellStyle | null | undefined): StyleDict {
  const result: StyleDict = {}
  if (!style) return result

  for (const [key, value] of Object.entries(style)) {
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      result[key] = value
    }
  }

  return result
}

function parentIdOf(cell: MaxCell, root: MaxCell): string | null {
  const parent = cell.getParent()
  if (!parent || parent === root || !parent.id) return null
  return parent.id
}

function edgeEnd(
  terminal: MaxCell | null,
  point: { x: number; y: number } | null,
): EdgeEnd {
  if (terminal?.id) {
    return { type: 'vertex', cellId: terminal.id }
  }

  return {
    type: 'point',
    x: point?.x ?? 0,
    y: point?.y ?? 0,
  }
}

function toVertex(cell: MaxCell, root: MaxCell): VertexCell | null {
  if (!cell.id) return null
  const geometry = cell.geometry
  return {
    id: cell.id,
    kind: 'vertex',
    parentId: parentIdOf(cell, root),
    value: typeof cell.value === 'string' ? cell.value : '',
    geometry: {
      x: geometry?.x ?? 0,
      y: geometry?.y ?? 0,
      width: geometry?.width ?? 0,
      height: geometry?.height ?? 0,
    },
    style: toStyleDict(cell.style),
    pointings: [],
  }
}

function toEdge(cell: MaxCell, root: MaxCell): EdgeCell | null {
  if (!cell.id) return null
  const geometry = cell.geometry
  return {
    id: cell.id,
    kind: 'edge',
    parentId: parentIdOf(cell, root),
    value: typeof cell.value === 'string' ? cell.value : '',
    source: edgeEnd(cell.getTerminal(true), geometry?.sourcePoint ?? null),
    target: edgeEnd(cell.getTerminal(false), geometry?.targetPoint ?? null),
    waypoints: (geometry?.points ?? []).map((point) => ({
      x: point.x,
      y: point.y,
    })),
    style: toStyleDict(cell.style),
  }
}

export function readDomainCells(graph: MaxGraph): Cell[] {
  const root = graph.getDefaultParent()
  const cells: Cell[] = []

  const walk = (parent: MaxCell) => {
    for (const child of parent.getChildren()) {
      if (child.isVertex()) {
        const vertex = toVertex(child, root)
        if (vertex) cells.push(vertex)
        walk(child)
      } else if (child.isEdge()) {
        const edge = toEdge(child, root)
        if (edge) cells.push(edge)
      }
    }
  }

  walk(root)
  return cells
}

export function mergePointings(previous: Cell[], next: Cell[]): Cell[] {
  const previousVertices = new Map(
    previous.filter(isVertex).map((cell) => [cell.id, cell]),
  )

  return next.map((cell) => {
    if (!isVertex(cell)) return cell
    const before = previousVertices.get(cell.id)
    return before ? { ...cell, pointings: before.pointings } : cell
  })
}
