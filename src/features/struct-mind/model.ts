export type Id = string

export type StyleValue = string | number | boolean
export type StyleDict = Record<string, StyleValue>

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

export type EdgeEnd =
  | { type: 'vertex'; cellId: Id }
  | { type: 'point'; x: number; y: number }

export type Pointing = {
  graphId: Id
  nest: boolean
}

export type VertexCell = {
  id: Id
  kind: 'vertex'
  parentId: Id | null
  value: string
  geometry: VertexGeometry
  style: StyleDict
  pointings: Pointing[]
}

export type EdgeCell = {
  id: Id
  kind: 'edge'
  parentId: Id | null
  value: string
  source: EdgeEnd
  target: EdgeEnd
  waypoints: Point[]
  style: StyleDict
}

export type Cell = VertexCell | EdgeCell

export type Graph = {
  id: Id
  atlasId: Id
  name: string
  cells: Cell[]
}

export type Atlas = {
  id: Id
  name: string
  rootGraphId: Id
}

export type AtlasDocument = {
  atlas: Atlas
  graphs: Graph[]
}

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

export function createEmptyDocument(): AtlasDocument {
  const atlasId = createId('atlas')
  const graphId = createId('graph')

  return {
    atlas: {
      id: atlasId,
      name: '未命名图集',
      rootGraphId: graphId,
    },
    graphs: [
      {
        id: graphId,
        atlasId,
        name: '根图',
        cells: [],
      },
    ],
  }
}

export function isVertex(cell: Cell): cell is VertexCell {
  return cell.kind === 'vertex'
}

export function isEdge(cell: Cell): cell is EdgeCell {
  return cell.kind === 'edge'
}
