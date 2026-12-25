export type ShapeKind = 'rect' | 'ellipse' | 'diamond'

export type Tool = 'select' | ShapeKind | 'connect'

export type Dash = 'solid' | 'dashed' | 'dotted'

export type Align = 'left' | 'center' | 'right'

export type VerticalAlign = 'top' | 'middle' | 'bottom'

export type GradientDirection = 'north' | 'south' | 'east' | 'west'

export type Route = 'straight' | 'orthogonal' | 'elbow' | 'curved'

export type ArrowKind =
  | 'none'
  | 'classic'
  | 'classicThin'
  | 'open'
  | 'openThin'
  | 'block'
  | 'blockThin'
  | 'diamond'
  | 'diamondThin'
  | 'oval'
  | 'dash'
  | 'async'
  | 'manyOptional'

export type LabelBackground =
  | { type: 'none' }
  | { type: 'solid'; color: string }
  | { type: 'transparent' }

export type TextStyle = {
  fontFamily: string
  fontSize: number
  bold: boolean
  italic: boolean
  underline: boolean
  color: string
  opacity: number
  align: Align
  verticalAlign: VerticalAlign
  wrap: boolean
  background: string | null
  borderColor: string | null
  spacing: number
  spacingTop: number
  spacingRight: number
  spacingBottom: number
  spacingLeft: number
}

export type ShapeStyle = {
  fill: string | null
  gradient: { color: string; direction: GradientDirection } | null
  stroke: string | null
  strokeWidth: number
  dash: Dash
  opacity: number
  fillOpacity: number
  strokeOpacity: number
  rounded: boolean
  arcSize: number
  shadow: boolean
  text: TextStyle
}

export type Transform = {
  rotation: number
  flipH: boolean
  flipV: boolean
}

export type Arrow = {
  kind: ArrowKind
  size: number
  filled: boolean
}

export type ConnectorTextStyle = {
  fontFamily: string
  fontSize: number
  bold: boolean
  italic: boolean
  underline: boolean
  color: string
  opacity: number
  position: 'start' | 'center' | 'end'
  side: 'above' | 'on' | 'below'
  background: LabelBackground
  borderColor: string | null
}

export type ConnectorStyle = {
  stroke: string | null
  strokeWidth: number
  dash: Dash
  opacity: number
  route: Route
  rounded: boolean
  jump: 'none' | 'arc' | 'gap' | 'sharp'
  jumpSize: number
  source: Arrow
  target: Arrow
  text: ConnectorTextStyle
}

export type Shape = {
  id: string
  kind: ShapeKind
  x: number
  y: number
  width: number
  height: number
  z: number
  text: string
  locked: boolean
  transform: Transform
  style: ShapeStyle
}

export type Connector = {
  id: string
  source: string
  target: string
  label: string
  style: ConnectorStyle
}

export type Diagram = {
  title: string
  shapes: Shape[]
  connectors: Connector[]
}

export type ShapeData = {
  kind: ShapeKind
  text: string
  locked: boolean
  transform: Transform
  style: ShapeStyle
}

export type ConnectorData = {
  label: string
  style: ConnectorStyle
}

const shapeSize: Record<ShapeKind, { width: number; height: number }> = {
  rect: { width: 160, height: 80 },
  ellipse: { width: 140, height: 72 },
  diamond: { width: 150, height: 100 },
}

export function createId(): string {
  return crypto.randomUUID()
}

export function shapeSizeOf(kind: ShapeKind): { width: number; height: number } {
  return shapeSize[kind]
}

export function createTextStyle(color = '#000000'): TextStyle {
  return {
    fontFamily: 'Helvetica',
    fontSize: 12,
    bold: false,
    italic: false,
    underline: false,
    color,
    opacity: 100,
    align: 'center',
    verticalAlign: 'middle',
    wrap: true,
    background: null,
    borderColor: null,
    spacing: 2,
    spacingTop: 0,
    spacingRight: 0,
    spacingBottom: 0,
    spacingLeft: 0,
  }
}

export function createShapeStyle(): ShapeStyle {
  return {
    fill: '#FFFFFF',
    gradient: null,
    stroke: '#000000',
    strokeWidth: 1,
    dash: 'solid',
    opacity: 100,
    fillOpacity: 100,
    strokeOpacity: 100,
    rounded: false,
    arcSize: 15,
    shadow: false,
    text: createTextStyle(),
  }
}

export function createTransform(): Transform {
  return { rotation: 0, flipH: false, flipV: false }
}

export function createArrow(kind: ArrowKind): Arrow {
  return { kind, size: 10, filled: true }
}

export function createConnectorStyle(): ConnectorStyle {
  return {
    stroke: '#000000',
    strokeWidth: 1,
    dash: 'solid',
    opacity: 100,
    route: 'orthogonal',
    rounded: true,
    jump: 'none',
    jumpSize: 6,
    source: createArrow('none'),
    target: createArrow('classic'),
    text: {
      fontFamily: 'Helvetica',
      fontSize: 12,
      bold: false,
      italic: false,
      underline: false,
      color: '#e7edf2',
      opacity: 100,
      position: 'center',
      side: 'on',
      background: { type: 'transparent' },
      borderColor: null,
    },
  }
}

export function createShape(kind: ShapeKind, x: number, y: number, z: number): Shape {
  const size = shapeSizeOf(kind)
  return {
    id: createId(),
    kind,
    x: x - size.width / 2,
    y: y - size.height / 2,
    width: size.width,
    height: size.height,
    z,
    text: '',
    locked: false,
    transform: createTransform(),
    style: createShapeStyle(),
  }
}

export function createSampleDiagram(): Diagram {
  const start: Shape = {
    ...createShape('ellipse', 0, 0, 1),
    id: 'shape-start',
    x: 80,
    y: 190,
    text: '开始',
  }
  const draft: Shape = {
    ...createShape('rect', 0, 0, 2),
    id: 'shape-draft',
    x: 300,
    y: 186,
    text: '起草',
  }
  const check: Shape = {
    ...createShape('diamond', 0, 0, 3),
    id: 'shape-check',
    x: 540,
    y: 176,
    text: '通过？',
  }

  return {
    title: '未命名流程图',
    shapes: [start, draft, check],
    connectors: [
      {
        id: 'link-draft',
        source: start.id,
        target: draft.id,
        label: '',
        style: createConnectorStyle(),
      },
      {
        id: 'link-check',
        source: draft.id,
        target: check.id,
        label: '',
        style: createConnectorStyle(),
      },
    ],
  }
}

export function dashArray(dash: Dash): string | undefined {
  if (dash === 'dashed') return '8 8'
  if (dash === 'dotted') return '1 3'
  return undefined
}
