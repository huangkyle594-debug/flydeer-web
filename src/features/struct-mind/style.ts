export type StyleValue = string | number | boolean
export type StyleDict = Record<string, StyleValue>

export type GradientDirection = 'north' | 'south' | 'east' | 'west'
export type GradientType = 'linear' | 'radial'
export type Align = 'left' | 'center' | 'right'
export type VAlign = 'top' | 'middle' | 'bottom'
export type TextDirection = 'default' | 'ltr' | 'rtl'
export type AspectLock = 'variable' | 'fixed'
export type WhiteSpace = 'wrap' | 'nowrap'

export const FONT_BOLD = 1
export const FONT_ITALIC = 2
export const FONT_UNDERLINE = 4
export const FONT_STRIKE = 8

export type CellStyle = StyleDict & {
  shape?: string
  fillColor?: string
  gradientColor?: string
  gradientDirection?: GradientDirection
  gradientType?: GradientType
  fillOpacity?: number
  swimlaneFillColor?: string
  strokeColor?: string
  strokeWidth?: number
  dashed?: boolean
  dashPattern?: string
  strokeOpacity?: number
  opacity?: number
  fontFamily?: string
  fontSize?: number
  fontColor?: string
  fontStyle?: number
  textDirection?: TextDirection
  horizontal?: boolean
  lineHeight?: number
  labelBackgroundColor?: string
  labelBorderColor?: string
  align?: Align
  verticalAlign?: VAlign
  spacing?: number
  spacingTop?: number
  spacingLeft?: number
  spacingBottom?: number
  spacingRight?: number
  textOpacity?: number
  whiteSpace?: WhiteSpace
  html?: boolean
  aspect?: AspectLock
  rotation?: number
  flipH?: boolean
  flipV?: boolean
  perimeter?: string
  rounded?: boolean
  arcSize?: number
  container?: boolean
  treeContainer?: boolean
  treeEdge?: boolean
  startSize?: number
  edgeStyle?: string
  startArrow?: string
  endArrow?: string
  exitX?: number
  exitY?: number
  entryX?: number
  entryY?: number
}

export const defaultVertexStyle: CellStyle = {
  fillColor: '#FFFFFF',
  strokeColor: '#000000',
  strokeWidth: 1,
  opacity: 100,
  fillOpacity: 100,
  strokeOpacity: 100,
  fontFamily: 'Noto Sans SC',
  fontSize: 12,
  fontColor: '#000000',
  fontStyle: 0,
  textDirection: 'default',
  horizontal: true,
  lineHeight: 1.2,
  align: 'center',
  verticalAlign: 'middle',
  spacing: 2,
  spacingTop: 0,
  spacingLeft: 0,
  spacingBottom: 0,
  spacingRight: 0,
  textOpacity: 100,
  whiteSpace: 'wrap',
  html: true,
  aspect: 'variable',
  rotation: 0,
  flipH: false,
  flipV: false,
  rounded: false,
}

export const defaultEdgeStyle: CellStyle = {
  strokeColor: '#E7F6FA',
  strokeWidth: 1,
  dashed: false,
  opacity: 100,
  strokeOpacity: 100,
  fontFamily: 'Noto Sans SC',
  fontSize: 12,
  fontColor: '#E7F6FA',
  fontStyle: 0,
  textOpacity: 100,
  html: true,
  edgeStyle: 'orthogonalEdgeStyle',
  rounded: true,
  endArrow: 'classic',
}

export function hasFontFlag(fontStyle: number | undefined, flag: number) {
  return ((fontStyle ?? 0) & flag) === flag
}

export function toggleFontFlag(fontStyle: number | undefined, flag: number) {
  const current = fontStyle ?? 0
  return hasFontFlag(current, flag) ? current & ~flag : current | flag
}

export function mergeStyle(
  base: CellStyle,
  override: CellStyle | undefined,
): CellStyle {
  return { ...base, ...override }
}
