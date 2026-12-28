import type { CellStyle } from '@/features/struct-mind/style.ts'

export type {
  CellStyle,
  StyleDict,
  StyleValue,
} from '@/features/struct-mind/style.ts'

export type Id = string

export type Point = {
  x: number
  y: number
}

export type VertexGeometry = {
  x: number
  y: number
  width: number
  height: number
}

export type EdgeLabelGeometry = {
  x: number
  y: number
  offsetX: number
  offsetY: number
}

export type EdgeEnd =
  | { type: 'vertex'; cellId: Id }
  | { type: 'point'; x: number; y: number }

export type ConnectionPort = {
  x: number
  y: number
  perimeter: boolean
}

export type ValueType = 'text' | 'html' | 'markdown' | 'cmd' | 'code'

export type CellCapabilities = {
  movable: boolean
  resizable: boolean
  rotatable: boolean
  editable: boolean
  connectable: boolean
  deletable: boolean
}

export type Pointing = {
  id: Id
  graphId: Id
  nest: boolean
}

export type VertexCell = {
  id: Id
  kind: 'vertex'
  parentId: Id | null
  value: string
  valueType: ValueType
  language?: string
  geometry: VertexGeometry
  style: CellStyle
  ports: ConnectionPort[]
  pointings: Pointing[]
  capabilities: CellCapabilities
  locked: boolean
  visible: boolean
  collapsed: boolean
}

export type EdgeCell = {
  id: Id
  kind: 'edge'
  parentId: Id | null
  value: string
  valueType: ValueType
  language?: string
  source: EdgeEnd
  target: EdgeEnd
  waypoints: Point[]
  label: EdgeLabelGeometry
  style: CellStyle
  capabilities: CellCapabilities
  locked: boolean
  visible: boolean
}

export type Cell = VertexCell | EdgeCell

export type GraphCanvas = {
  grid: boolean
  gridSize: number
  background: string
  page: boolean
  pageWidth: number
  pageHeight: number
}

export type Graph = {
  id: Id
  atlasId: Id
  name: string
  cells: Cell[]
  canvas: GraphCanvas
}

export type Atlas = {
  id: Id
  name: string
  rootGraphId: Id
  ownerId: Id | null
  createdAt: string
  updatedAt: string
  version: number
}

export type AtlasDocument = {
  atlas: Atlas
  graphs: Graph[]
}

export const defaultCapabilities: CellCapabilities = {
  movable: true,
  resizable: true,
  rotatable: true,
  editable: true,
  connectable: true,
  deletable: true,
}

export const defaultCanvas: GraphCanvas = {
  grid: true,
  gridSize: 10,
  background: 'none',
  page: false,
  pageWidth: 850,
  pageHeight: 1100,
}

export const defaultEdgeLabel: EdgeLabelGeometry = {
  x: 0,
  y: 0,
  offsetX: 0,
  offsetY: 0,
}

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

export function createEmptyGraph(
  atlasId: Id,
  name: string,
  canvas: GraphCanvas = defaultCanvas,
): Graph {
  return {
    id: createId('graph'),
    atlasId,
    name,
    cells: [],
    canvas: { ...canvas },
  }
}

export function createEmptyDocument(): AtlasDocument {
  const now = new Date().toISOString()
  const atlasId = createId('atlas')
  const root = createEmptyGraph(atlasId, '根图')

  return {
    atlas: {
      id: atlasId,
      name: '未命名图集',
      rootGraphId: root.id,
      ownerId: null,
      createdAt: now,
      updatedAt: now,
      version: 1,
    },
    graphs: [root],
  }
}

export function isVertex(cell: Cell): cell is VertexCell {
  return cell.kind === 'vertex'
}

export function isEdge(cell: Cell): cell is EdgeCell {
  return cell.kind === 'edge'
}

export function isContainerVertex(cell: Cell | null | undefined): cell is VertexCell {
  if (!cell || !isVertex(cell)) return false
  return Boolean(cell.style.container) || cell.style.shape === 'swimlane'
}

export function isTreeContainerVertex(
  cell: Cell | null | undefined,
): cell is VertexCell {
  return Boolean(cell && isVertex(cell) && cell.style.treeContainer)
}

export function isTreeEdge(cell: Cell | null | undefined): cell is EdgeCell {
  return Boolean(cell && isEdge(cell) && cell.style.treeEdge)
}

export function isCellEditable(cell: Cell) {
  return !cell.locked && cell.visible && cell.capabilities.editable
}

export function isCellMovable(cell: Cell) {
  return !cell.locked && cell.visible && cell.capabilities.movable
}

export function isCellResizable(cell: Cell) {
  return !cell.locked && cell.visible && cell.capabilities.resizable
}

export function isCellDeletable(cell: Cell) {
  return !cell.locked && cell.capabilities.deletable
}
