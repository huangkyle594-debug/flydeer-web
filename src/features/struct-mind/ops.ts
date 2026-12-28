import {
  type AtlasDocument,
  type Cell,
  type EdgeCell,
  type EdgeEnd,
  type Graph,
  type Id,
  type Pointing,
  type VertexCell,
  type VertexGeometry,
  createEmptyGraph,
  createId,
  defaultCapabilities,
  defaultEdgeLabel,
  isContainerVertex,
  isEdge,
  isVertex,
} from '@/features/struct-mind/model.ts'
import { findShape } from '@/features/struct-mind/shapes.ts'
import {
  attachTreeNode,
  cellOrigin,
  findTreeContainer,
  layoutTree,
  layoutTreesForCells,
  syncTreeAfterMove,
} from '@/features/struct-mind/tree.ts'

export type NestNode = {
  graphId: Id
  name: string
  children: NestNode[]
}

export type DocumentIssue = {
  code:
    | 'missing-root'
    | 'pointing-outside-atlas'
    | 'nest-cycle'
    | 'nest-multiple-parents'
    | 'parent-missing'
    | 'edge-terminal-missing'
  message: string
  graphId?: Id
  cellId?: Id
}

function touch(document: AtlasDocument): AtlasDocument {
  return {
    ...document,
    atlas: {
      ...document.atlas,
      updatedAt: new Date().toISOString(),
      version: document.atlas.version + 1,
    },
  }
}

export function findGraph(document: AtlasDocument, graphId: Id) {
  return document.graphs.find((graph) => graph.id === graphId)
}

export function findCell(graph: Graph, cellId: Id) {
  return graph.cells.find((cell) => cell.id === cellId)
}

export function replaceGraph(
  document: AtlasDocument,
  graph: Graph,
): AtlasDocument {
  return touch({
    ...document,
    graphs: document.graphs.map((item) => (item.id === graph.id ? graph : item)),
  })
}

export function replaceGraphCells(
  document: AtlasDocument,
  graphId: Id,
  cells: Cell[],
): AtlasDocument {
  const graph = findGraph(document, graphId)
  if (!graph) return document
  return replaceGraph(document, { ...graph, cells })
}

export function replaceGraphCanvas(
  document: AtlasDocument,
  graphId: Id,
  canvas: Graph['canvas'],
): AtlasDocument {
  const graph = findGraph(document, graphId)
  if (!graph) return document
  return replaceGraph(document, { ...graph, canvas })
}

export function patchGraphCells(
  document: AtlasDocument,
  graphId: Id,
  cellIds: Id[],
  patch: (cell: Cell) => Cell,
): AtlasDocument {
  const graph = findGraph(document, graphId)
  if (!graph) return document
  const ids = new Set(cellIds)
  return replaceGraph(document, {
    ...graph,
    cells: graph.cells.map((cell) => (ids.has(cell.id) ? patch(cell) : cell)),
  })
}

export function addPointing(
  vertex: VertexCell,
  graphId: Id,
  nest: boolean,
): VertexCell {
  if (
    vertex.pointings.some(
      (item) => item.graphId === graphId && item.nest === nest,
    )
  ) {
    return vertex
  }

  const pointing: Pointing = {
    id: createId('pointing'),
    graphId,
    nest,
  }

  return {
    ...vertex,
    pointings: [...vertex.pointings, pointing],
  }
}

export function removePointing(vertex: VertexCell, pointingId: Id): VertexCell {
  return {
    ...vertex,
    pointings: vertex.pointings.filter((item) => item.id !== pointingId),
  }
}

export function addGraphPointing(
  document: AtlasDocument,
  graphId: Id,
  cellId: Id,
  targetGraphId: Id,
  nest: boolean,
): AtlasDocument {
  const graph = findGraph(document, graphId)
  const cell = graph ? findCell(graph, cellId) : undefined
  if (!graph || !cell || !isVertex(cell)) return document
  return patchGraphCells(document, graphId, [cellId], (item) =>
    isVertex(item) ? addPointing(item, targetGraphId, nest) : item,
  )
}

export function removeGraphPointing(
  document: AtlasDocument,
  graphId: Id,
  cellId: Id,
  pointingId: Id,
): AtlasDocument {
  return patchGraphCells(document, graphId, [cellId], (item) =>
    isVertex(item) ? removePointing(item, pointingId) : item,
  )
}

export function createSubgraph(
  document: AtlasDocument,
  graphId: Id,
  cellId: Id,
  name: string,
): AtlasDocument {
  const graph = findGraph(document, graphId)
  const cell = graph ? findCell(graph, cellId) : undefined
  if (!graph || !cell || !isVertex(cell)) {
    return document
  }

  const child = createEmptyGraph(document.atlas.id, name, graph.canvas)
  const nextGraph: Graph = {
    ...graph,
    cells: graph.cells.map((item) =>
      item.id === cellId && isVertex(item)
        ? addPointing(item, child.id, true)
        : item,
    ),
  }

  return touch({
    ...document,
    graphs: [
      ...document.graphs.map((item) =>
        item.id === graph.id ? nextGraph : item,
      ),
      child,
    ],
  })
}

export function nestTree(document: AtlasDocument): NestNode | null {
  const graphs = new Map(document.graphs.map((graph) => [graph.id, graph]))
  const childrenOf = new Map<Id, Id[]>()

  for (const graph of document.graphs) {
    for (const cell of graph.cells) {
      if (!isVertex(cell)) continue
      for (const pointing of cell.pointings) {
        if (!pointing.nest) continue
        const list = childrenOf.get(graph.id) ?? []
        list.push(pointing.graphId)
        childrenOf.set(graph.id, list)
      }
    }
  }

  const walk = (graphId: Id, seen: Set<Id>): NestNode | null => {
    const graph = graphs.get(graphId)
    if (!graph || seen.has(graphId)) return null
    const nextSeen = new Set(seen)
    nextSeen.add(graphId)
    return {
      graphId,
      name: graph.name,
      children: (childrenOf.get(graphId) ?? [])
        .map((childId) => walk(childId, nextSeen))
        .filter((node): node is NestNode => node !== null),
    }
  }

  return walk(document.atlas.rootGraphId, new Set())
}

export function nestSubtreeIds(document: AtlasDocument, graphId: Id): Id[] {
  const tree = nestTree(document)

  const find = (node: NestNode | null): NestNode | null => {
    if (!node) return null
    if (node.graphId === graphId) return node
    for (const child of node.children) {
      const found = find(child)
      if (found) return found
    }
    return null
  }

  const node = find(tree)
  if (!node) return []

  const ids: Id[] = []
  const walk = (item: NestNode) => {
    ids.push(item.graphId)
    for (const child of item.children) walk(child)
  }
  walk(node)
  return ids
}

export function closeNestedGraph(
  document: AtlasDocument,
  graphId: Id,
): AtlasDocument {
  if (graphId === document.atlas.rootGraphId) return document

  const removals: { graphId: Id; cellId: Id; pointingId: Id }[] = []
  for (const graph of document.graphs) {
    for (const cell of graph.cells) {
      if (!isVertex(cell)) continue
      for (const pointing of cell.pointings) {
        if (pointing.nest && pointing.graphId === graphId) {
          removals.push({
            graphId: graph.id,
            cellId: cell.id,
            pointingId: pointing.id,
          })
        }
      }
    }
  }

  return removals.reduce(
    (next, item) =>
      removeGraphPointing(next, item.graphId, item.cellId, item.pointingId),
    document,
  )
}

export function nestPath(document: AtlasDocument, graphId: Id): NestNode[] {
  const tree = nestTree(document)
  const path: NestNode[] = []

  const walk = (node: NestNode | null): boolean => {
    if (!node) return false
    path.push(node)
    if (node.graphId === graphId) return true
    for (const child of node.children) {
      if (walk(child)) return true
    }
    path.pop()
    return false
  }

  return walk(tree) ? path : []
}

export function danglingGraphIds(document: AtlasDocument): Id[] {
  const pointed = new Set<Id>()
  for (const graph of document.graphs) {
    for (const cell of graph.cells) {
      if (!isVertex(cell)) continue
      for (const pointing of cell.pointings) {
        pointed.add(pointing.graphId)
      }
    }
  }

  return document.graphs
    .filter(
      (graph) =>
        graph.id !== document.atlas.rootGraphId && !pointed.has(graph.id),
    )
    .map((graph) => graph.id)
}

export function validateDocument(document: AtlasDocument): DocumentIssue[] {
  const issues: DocumentIssue[] = []
  const graphIds = new Set(document.graphs.map((graph) => graph.id))

  if (!graphIds.has(document.atlas.rootGraphId)) {
    issues.push({
      code: 'missing-root',
      message: '图集缺少根图',
    })
  }

  const nestParents = new Map<Id, Id>()

  for (const graph of document.graphs) {
    const cellIds = new Set(graph.cells.map((cell) => cell.id))

    for (const cell of graph.cells) {
      if (cell.parentId && !cellIds.has(cell.parentId)) {
        issues.push({
          code: 'parent-missing',
          message: '容器父节点不在同一张图',
          graphId: graph.id,
          cellId: cell.id,
        })
      }

      if (isVertex(cell)) {
        for (const pointing of cell.pointings) {
          if (!graphIds.has(pointing.graphId)) {
            issues.push({
              code: 'pointing-outside-atlas',
              message: '指向必须落在同一图集',
              graphId: graph.id,
              cellId: cell.id,
            })
          }
          if (!pointing.nest) continue
          const previous = nestParents.get(pointing.graphId)
          if (previous && previous !== graph.id) {
            issues.push({
              code: 'nest-multiple-parents',
              message: '非根图只能有一条入向嵌套',
              graphId: pointing.graphId,
              cellId: cell.id,
            })
          }
          nestParents.set(pointing.graphId, graph.id)
        }
      } else {
        for (const end of [cell.source, cell.target]) {
          if (end.type === 'vertex' && !cellIds.has(end.cellId)) {
            issues.push({
              code: 'edge-terminal-missing',
              message: '连线两端必须在同一张图',
              graphId: graph.id,
              cellId: cell.id,
            })
          }
        }
      }
    }
  }

  const tree = nestTree(document)
  const reachable = new Set<Id>()
  const visit = (node: NestNode | null) => {
    if (!node || reachable.has(node.graphId)) return
    reachable.add(node.graphId)
    for (const child of node.children) visit(child)
  }
  visit(tree)

  for (const graphId of nestParents.keys()) {
    if (!reachable.has(graphId) && graphId !== document.atlas.rootGraphId) {
      issues.push({
        code: 'nest-cycle',
        message: '嵌套必须形成从根图出发的树',
        graphId,
      })
    }
  }

  return issues
}

export function setCellLocked(cell: Cell, locked: boolean): Cell {
  return { ...cell, locked }
}

export function updateCellStyle(cell: Cell, style: Cell['style']): Cell {
  return {
    ...cell,
    style: { ...cell.style, ...style },
  }
}

export function reorderCell(graph: Graph, cellId: Id, toIndex: number): Graph {
  const index = graph.cells.findIndex((cell) => cell.id === cellId)
  if (index < 0) return graph
  const cells = [...graph.cells]
  const [cell] = cells.splice(index, 1)
  const nextIndex = Math.max(0, Math.min(toIndex, cells.length))
  cells.splice(nextIndex, 0, cell)
  return { ...graph, cells }
}

export function createVertexFromShape(
  shapeId: string,
  geometry: VertexGeometry,
  parentId: Id | null,
): VertexCell | null {
  const template = findShape(shapeId)
  if (!template) return null
  return {
    id: createId('cell'),
    kind: 'vertex',
    parentId,
    value: template.defaultValue,
    valueType: template.defaultValueType,
    geometry,
    style: { ...template.style },
    ports: [],
    pointings: [],
    capabilities: { ...defaultCapabilities, ...template.capabilities },
    locked: false,
    visible: true,
    collapsed: false,
  }
}

export function createEdgeCell(options: {
  parentId: Id | null
  source: EdgeEnd
  target: EdgeEnd
  style?: EdgeCell['style']
}): EdgeCell {
  return {
    id: createId('cell'),
    kind: 'edge',
    parentId: options.parentId,
    value: '',
    valueType: 'html',
    source: options.source,
    target: options.target,
    waypoints: [],
    label: { ...defaultEdgeLabel },
    style: { ...(options.style ?? {}) },
    capabilities: { ...defaultCapabilities },
    locked: false,
    visible: true,
  }
}

export function insertShapeIntoGraph(
  graph: Graph,
  shapeId: string,
  options: {
    x: number
    y: number
    parentId?: Id | null
    preferredTreeParentId?: Id | null
  },
): { graph: Graph; vertexId: Id } | null {
  const template = findShape(shapeId)
  if (!template) return null

  const parentId = options.parentId ?? null
  const origin = cellOrigin(graph, parentId)
  const preferredParent = options.preferredTreeParentId
    ? findCell(graph, options.preferredTreeParentId)
    : undefined
  const geometry: VertexGeometry =
    preferredParent && isVertex(preferredParent)
      ? {
          x:
            preferredParent.geometry.x +
            (preferredParent.geometry.width - template.size.width) / 2,
          y: preferredParent.geometry.y + preferredParent.geometry.height + 24,
          width: template.size.width,
          height: template.size.height,
        }
      : {
          x: options.x - origin.x - template.size.width / 2,
          y: options.y - origin.y - template.size.height / 2,
          width: template.size.width,
          height: template.size.height,
        }

  const vertex = createVertexFromShape(shapeId, geometry, parentId)
  if (!vertex) return null

  let next: Graph = { ...graph, cells: [...graph.cells, vertex] }
  const tree = findTreeContainer(next, parentId ?? vertex.id)
  if (tree) {
    next = attachTreeNode(next, tree.id, vertex.id, options.preferredTreeParentId)
    next = layoutTree(next, tree.id)
  }

  return { graph: next, vertexId: vertex.id }
}

export function insertEdgeIntoGraph(
  graph: Graph,
  options: {
    sourceId: Id
    targetId?: Id | null
    targetPoint?: { x: number; y: number }
    style?: EdgeCell['style']
  },
): { graph: Graph; edgeId: Id } | null {
  const source = findCell(graph, options.sourceId)
  if (!source || !isVertex(source)) return null

  const parentId =
    source.parentId && isContainerVertex(findCell(graph, source.parentId))
      ? source.parentId
      : null

  const target =
    options.targetId && options.targetId !== options.sourceId
      ? findCell(graph, options.targetId)
      : undefined

  const edge = createEdgeCell({
    parentId,
    source: { type: 'vertex', cellId: source.id },
    target:
      target && isVertex(target)
        ? { type: 'vertex', cellId: target.id }
        : {
            type: 'point',
            x: options.targetPoint?.x ?? 0,
            y: options.targetPoint?.y ?? 0,
          },
    style: options.style,
  })

  return {
    graph: { ...graph, cells: [...graph.cells, edge] },
    edgeId: edge.id,
  }
}

function collectRemovalIds(graph: Graph, cellIds: Id[]) {
  const ids = new Set(cellIds)
  let grew = true
  while (grew) {
    grew = false
    for (const cell of graph.cells) {
      if (cell.parentId && ids.has(cell.parentId) && !ids.has(cell.id)) {
        ids.add(cell.id)
        grew = true
      }
      if (
        isEdge(cell) &&
        ((cell.source.type === 'vertex' && ids.has(cell.source.cellId)) ||
          (cell.target.type === 'vertex' && ids.has(cell.target.cellId))) &&
        !ids.has(cell.id)
      ) {
        ids.add(cell.id)
        grew = true
      }
    }
  }
  return ids
}

export function removeCellsFromGraph(graph: Graph, cellIds: Id[]): Graph {
  const ids = collectRemovalIds(graph, cellIds)
  return {
    ...graph,
    cells: graph.cells.filter((cell) => !ids.has(cell.id)),
  }
}

export function moveVerticesInGraph(
  graph: Graph,
  cellIds: Id[],
  dx: number,
  dy: number,
): Graph {
  const ids = new Set(cellIds)
  const next: Graph = {
    ...graph,
    cells: graph.cells.map((cell) => {
      if (!isVertex(cell) || !ids.has(cell.id) || cell.locked) return cell
      return {
        ...cell,
        geometry: {
          ...cell.geometry,
          x: cell.geometry.x + dx,
          y: cell.geometry.y + dy,
        },
      }
    }),
  }
  return layoutTreesForCells(syncTreeAfterMove(next, cellIds), cellIds)
}

function remapEnd(end: EdgeEnd, ids: Map<Id, Id>): EdgeEnd {
  if (end.type === 'point') return { ...end }
  return { type: 'vertex', cellId: ids.get(end.cellId) ?? end.cellId }
}

export function cloneCellsForPaste(cells: Cell[]): Cell[] {
  const ids = new Map(cells.map((cell) => [cell.id, createId('cell')]))
  return cells.map((cell) => {
    const id = ids.get(cell.id) ?? createId('cell')
    const parentId =
      cell.parentId && ids.has(cell.parentId)
        ? (ids.get(cell.parentId) ?? cell.parentId)
        : cell.parentId

    if (isVertex(cell)) {
      return {
        ...cell,
        id,
        parentId,
        geometry: { ...cell.geometry },
        style: { ...cell.style },
        ports: cell.ports.map((port) => ({ ...port })),
        pointings: cell.pointings.map((pointing) => ({
          ...pointing,
          id: createId('pointing'),
        })),
        capabilities: { ...cell.capabilities },
      }
    }

    return {
      ...cell,
      id,
      parentId,
      source: remapEnd(cell.source, ids),
      target: remapEnd(cell.target, ids),
      waypoints: cell.waypoints.map((point) => ({ ...point })),
      label: { ...cell.label },
      style: { ...cell.style },
      capabilities: { ...cell.capabilities },
    }
  })
}

export function pasteCellsIntoGraph(
  graph: Graph,
  cells: Cell[],
  offset: number,
): { graph: Graph; pastedIds: Id[] } {
  if (cells.length === 0) return { graph, pastedIds: [] }
  const cloned = cloneCellsForPaste(cells).map((cell) => {
    if (!isVertex(cell)) return cell
    return {
      ...cell,
      geometry: {
        ...cell.geometry,
        x: cell.geometry.x + offset,
        y: cell.geometry.y + offset,
      },
    }
  })
  const pastedIds = cloned.map((cell) => cell.id)
  const next = layoutTreesForCells(
    { ...graph, cells: [...graph.cells, ...cloned] },
    pastedIds,
  )
  return { graph: next, pastedIds }
}

export function selectedClipboardCells(graph: Graph, selectedIds: Id[]): Cell[] {
  const ids = new Set(selectedIds)
  const selected = graph.cells.filter((cell) => ids.has(cell.id))
  const extraEdges = graph.cells.filter((cell) => {
    if (!isEdge(cell) || ids.has(cell.id)) return false
    const sourceOk =
      cell.source.type === 'point' || ids.has(cell.source.cellId)
    const targetOk =
      cell.target.type === 'point' || ids.has(cell.target.cellId)
    return sourceOk && targetOk && (cell.source.type === 'vertex' || cell.target.type === 'vertex')
  })
  return [...selected, ...extraEdges]
}

export function syncMovedTrees(
  document: AtlasDocument,
  graphId: Id,
  cellIds: Id[],
): AtlasDocument {
  const graph = findGraph(document, graphId)
  if (!graph) return document
  return replaceGraph(
    document,
    layoutTreesForCells(syncTreeAfterMove(graph, cellIds), cellIds),
  )
}
