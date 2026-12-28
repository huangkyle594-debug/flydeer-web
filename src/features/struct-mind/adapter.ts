import {
  type Cell as MaxCell,
  type CellStyle as MaxCellStyle,
  Geometry,
  type Graph as MaxGraph,
  Point,
} from '@maxgraph/core'
import {
  type Cell,
  type EdgeCell,
  type EdgeEnd,
  type VertexCell,
  defaultCapabilities,
  defaultEdgeLabel,
  isEdge,
  isVertex,
} from '@/features/struct-mind/model.ts'
import type { CellStyle } from '@/features/struct-mind/style.ts'

const CAPABILITY_STYLE_KEYS = [
  'movable',
  'resizable',
  'rotatable',
  'editable',
  'connectable',
  'deletable',
] as const

function toStyleDict(style: MaxCellStyle | null | undefined): CellStyle {
  const result: CellStyle = {}
  if (!style) return result

  for (const [key, value] of Object.entries(style)) {
    if (CAPABILITY_STYLE_KEYS.includes(key as (typeof CAPABILITY_STYLE_KEYS)[number])) {
      continue
    }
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

function htmlForValueType(valueType: Cell['valueType']) {
  return valueType === 'html'
}

function toVertex(
  cell: MaxCell,
  root: MaxCell,
  previous: VertexCell | undefined,
): VertexCell | null {
  if (!cell.id) return null
  const geometry = cell.geometry
  const style = toStyleDict(cell.style)
  return {
    id: cell.id,
    kind: 'vertex',
    parentId: parentIdOf(cell, root),
    value: typeof cell.value === 'string' ? cell.value : '',
    valueType: previous?.valueType ?? (style.html === false ? 'text' : 'html'),
    language: previous?.language,
    geometry: {
      x: geometry?.x ?? 0,
      y: geometry?.y ?? 0,
      width: geometry?.width ?? 0,
      height: geometry?.height ?? 0,
    },
    style: previous ? { ...previous.style, ...style } : style,
    ports: previous?.ports ?? [],
    pointings: previous?.pointings ?? [],
    capabilities: previous?.capabilities ?? { ...defaultCapabilities },
    locked: previous?.locked ?? false,
    visible: previous?.visible ?? cell.isVisible(),
    collapsed: previous?.collapsed ?? cell.isCollapsed(),
  }
}

function toEdge(
  cell: MaxCell,
  root: MaxCell,
  previous: EdgeCell | undefined,
): EdgeCell | null {
  if (!cell.id) return null
  const geometry = cell.geometry
  const style = toStyleDict(cell.style)
  return {
    id: cell.id,
    kind: 'edge',
    parentId: parentIdOf(cell, root),
    value: typeof cell.value === 'string' ? cell.value : '',
    valueType: previous?.valueType ?? (style.html === false ? 'text' : 'html'),
    language: previous?.language,
    source: edgeEnd(cell.getTerminal(true), geometry?.sourcePoint ?? null),
    target: edgeEnd(cell.getTerminal(false), geometry?.targetPoint ?? null),
    waypoints: (geometry?.points ?? []).map((point) => ({
      x: point.x,
      y: point.y,
    })),
    label: {
      x: geometry?.x ?? defaultEdgeLabel.x,
      y: geometry?.y ?? defaultEdgeLabel.y,
      offsetX: geometry?.offset?.x ?? defaultEdgeLabel.offsetX,
      offsetY: geometry?.offset?.y ?? defaultEdgeLabel.offsetY,
    },
    style: previous ? { ...previous.style, ...style } : style,
    capabilities: previous?.capabilities ?? { ...defaultCapabilities },
    locked: previous?.locked ?? false,
    visible: previous?.visible ?? cell.isVisible(),
  }
}

export function readDomainCells(graph: MaxGraph, previous: Cell[] = []): Cell[] {
  const root = graph.getDefaultParent()
  const previousById = new Map(previous.map((cell) => [cell.id, cell]))
  const cells: Cell[] = []

  const walk = (parent: MaxCell) => {
    for (const child of parent.getChildren()) {
      if (child.isVertex()) {
        const before = previousById.get(child.id ?? '')
        const vertex = toVertex(
          child,
          root,
          before && isVertex(before) ? before : undefined,
        )
        if (vertex) cells.push(vertex)
        walk(child)
      } else if (child.isEdge()) {
        const before = previousById.get(child.id ?? '')
        const edge = toEdge(
          child,
          root,
          before && isEdge(before) ? before : undefined,
        )
        if (edge) cells.push(edge)
      }
    }
  }

  walk(root)
  return cells
}

export function mergeDomainCells(previous: Cell[], next: Cell[]): Cell[] {
  return readDomainCellsFromLists(previous, next)
}

function readDomainCellsFromLists(previous: Cell[], next: Cell[]): Cell[] {
  const previousById = new Map(previous.map((cell) => [cell.id, cell]))
  return next.map((cell) => {
    const before = previousById.get(cell.id)
    if (!before) return cell
    if (isVertex(cell) && isVertex(before)) {
      return {
        ...cell,
        valueType: before.valueType,
        language: before.language,
        ports: before.ports,
        pointings: before.pointings,
        capabilities: before.capabilities,
        locked: before.locked,
        visible: before.visible,
        collapsed: before.collapsed,
        style: { ...before.style, ...cell.style },
      }
    }
    if (isEdge(cell) && isEdge(before)) {
      return {
        ...cell,
        valueType: before.valueType,
        language: before.language,
        capabilities: before.capabilities,
        locked: before.locked,
        visible: before.visible,
        style: { ...before.style, ...cell.style },
      }
    }
    return cell
  })
}

function styleForCanvas(cell: Cell): MaxCellStyle {
  return {
    ...cell.style,
    html: htmlForValueType(cell.valueType),
    movable: cell.capabilities.movable,
    resizable: cell.capabilities.resizable,
    rotatable: cell.capabilities.rotatable,
    editable: cell.capabilities.editable,
    connectable: cell.capabilities.connectable,
    deletable: cell.capabilities.deletable,
  } as MaxCellStyle
}

function collectMaxCells(graph: MaxGraph) {
  const cells = new Map<string, MaxCell>()
  const walk = (parent: MaxCell) => {
    for (const child of parent.getChildren()) {
      if (child.id) cells.set(child.id, child)
      walk(child)
    }
  }
  walk(graph.getDefaultParent())
  return cells
}

function parentCellOf(
  graph: MaxGraph,
  parentId: string | null,
  existing: Map<string, MaxCell>,
) {
  if (!parentId) return graph.getDefaultParent()
  return existing.get(parentId) ?? graph.getDefaultParent()
}

function applyVertex(
  graph: MaxGraph,
  cell: VertexCell,
  existing: Map<string, MaxCell>,
) {
  const model = graph.getDataModel()
  const current = existing.get(cell.id)
  const parent = parentCellOf(graph, cell.parentId, existing)
  const style = styleForCanvas(cell)

  if (!current) {
    const inserted = graph.insertVertex({
      parent,
      id: cell.id,
      value: cell.value,
      position: [cell.geometry.x, cell.geometry.y],
      size: [cell.geometry.width, cell.geometry.height],
      style,
    })
    existing.set(cell.id, inserted)
    model.setVisible(inserted, cell.visible)
    model.setCollapsed(inserted, cell.collapsed)
    return
  }

  if (current.getParent() !== parent) {
    graph.addCell(current, parent)
  }
  model.setValue(current, cell.value)
  model.setStyle(current, style)
  const geometry = current.geometry?.clone() ?? new Geometry()
  geometry.x = cell.geometry.x
  geometry.y = cell.geometry.y
  geometry.width = cell.geometry.width
  geometry.height = cell.geometry.height
  model.setGeometry(current, geometry)
  model.setVisible(current, cell.visible)
  model.setCollapsed(current, cell.collapsed)
}

function applyEdge(
  graph: MaxGraph,
  cell: EdgeCell,
  existing: Map<string, MaxCell>,
) {
  const model = graph.getDataModel()
  const current = existing.get(cell.id)
  const parent = parentCellOf(graph, cell.parentId, existing)
  const style = styleForCanvas(cell)
  const source =
    cell.source.type === 'vertex' ? (existing.get(cell.source.cellId) ?? null) : null
  const target =
    cell.target.type === 'vertex' ? (existing.get(cell.target.cellId) ?? null) : null

  const edge =
    current ??
    graph.insertEdge({
      parent,
      id: cell.id,
      value: cell.value,
      source,
      target,
      style,
    })

  if (!current) existing.set(cell.id, edge)
  if (edge.getParent() !== parent) {
    graph.addCell(edge, parent)
  }

  model.setValue(edge, cell.value)
  model.setStyle(edge, style)
  model.setTerminal(edge, source, true)
  model.setTerminal(edge, target, false)

  const geometry = edge.geometry?.clone() ?? new Geometry()
  geometry.relative = true
  geometry.x = cell.label.x
  geometry.y = cell.label.y
  geometry.offset = new Point(cell.label.offsetX, cell.label.offsetY)
  geometry.points = cell.waypoints.map((point) => new Point(point.x, point.y))
  geometry.setTerminalPoint(
    cell.source.type === 'point'
      ? new Point(cell.source.x, cell.source.y)
      : null,
    true,
  )
  geometry.setTerminalPoint(
    cell.target.type === 'point'
      ? new Point(cell.target.x, cell.target.y)
      : null,
    false,
  )
  model.setGeometry(edge, geometry)
  model.setVisible(edge, cell.visible)
}

export function applyDomainCells(graph: MaxGraph, cells: Cell[]) {
  const model = graph.getDataModel()
  const existing = collectMaxCells(graph)
  const wanted = new Set(cells.map((cell) => cell.id))

  model.beginUpdate()
  try {
    const stale = [...existing.values()].filter(
      (cell) => cell.id && !wanted.has(cell.id),
    )
    if (stale.length > 0) graph.removeCells(stale)

    const vertices = cells.filter(isVertex)
    const pending = [...vertices]
    while (pending.length > 0) {
      const index = pending.findIndex(
        (cell) =>
          !cell.parentId ||
          existing.has(cell.parentId) ||
          !vertices.some((item) => item.id === cell.parentId),
      )
      const next = pending.splice(index < 0 ? 0 : index, 1)[0]
      applyVertex(graph, next, existing)
    }

    for (const cell of cells) {
      if (isEdge(cell)) applyEdge(graph, cell, existing)
    }
  } finally {
    model.endUpdate()
  }
}
