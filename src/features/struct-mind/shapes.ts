import type { CellCapabilities, ValueType } from '@/features/struct-mind/model.ts'
import {
  type CellStyle,
  defaultEdgeStyle,
  defaultVertexStyle,
  mergeStyle,
} from '@/features/struct-mind/style.ts'

export type ShapeHandle = {
  id: string
  title: string
  styleKey: string
  min: number
  max: number
  x: number
  y: number
}

export type ShapeIcon =
  | 'rectangle'
  | 'rounded'
  | 'ellipse'
  | 'rhombus'
  | 'text'
  | 'swimlane'
  | 'tree'

export type ShapeTemplate = {
  id: string
  title: string
  icon: ShapeIcon
  category: 'general' | 'container'
  size: { width: number; height: number }
  defaultValue: string
  defaultValueType: ValueType
  style: CellStyle
  handles: ShapeHandle[]
  capabilities?: Partial<CellCapabilities>
}

function vertexTemplate(
  template: Omit<ShapeTemplate, 'defaultValueType' | 'handles' | 'icon'> & {
    icon?: ShapeIcon
    defaultValueType?: ValueType
    handles?: ShapeHandle[]
  },
): ShapeTemplate {
  return {
    icon: template.id as ShapeIcon,
    defaultValueType: 'html',
    handles: [],
    ...template,
    style: mergeStyle(defaultVertexStyle, template.style),
  }
}

export const shapeLibrary: ShapeTemplate[] = [
  vertexTemplate({
    id: 'rectangle',
    title: '矩形',
    category: 'general',
    size: { width: 120, height: 60 },
    defaultValue: '矩形',
    style: {
      shape: 'rectangle',
      perimeter: 'rectanglePerimeter',
    },
  }),
  vertexTemplate({
    id: 'rounded',
    title: '圆角矩形',
    category: 'general',
    size: { width: 120, height: 60 },
    defaultValue: '圆角矩形',
    style: {
      shape: 'rectangle',
      rounded: true,
      arcSize: 15,
      perimeter: 'rectanglePerimeter',
      fillColor: '#DAE8FC',
      strokeColor: '#6C8EBF',
    },
    handles: [
      {
        id: 'arcSize',
        title: '圆角',
        styleKey: 'arcSize',
        min: 0,
        max: 50,
        x: 0,
        y: 0,
      },
    ],
  }),
  vertexTemplate({
    id: 'ellipse',
    title: '椭圆',
    category: 'general',
    size: { width: 120, height: 60 },
    defaultValue: '椭圆',
    style: {
      shape: 'ellipse',
      perimeter: 'ellipsePerimeter',
      fillColor: '#D5E8D4',
      strokeColor: '#82B366',
    },
  }),
  vertexTemplate({
    id: 'rhombus',
    title: '菱形',
    category: 'general',
    size: { width: 120, height: 80 },
    defaultValue: '判断',
    style: {
      shape: 'rhombus',
      perimeter: 'rhombusPerimeter',
      fillColor: '#FFF2CC',
      strokeColor: '#D6B656',
    },
  }),
  vertexTemplate({
    id: 'text',
    title: '文本',
    category: 'general',
    size: { width: 80, height: 30 },
    defaultValue: '文本',
    style: {
      shape: 'text',
      fillColor: 'none',
      strokeColor: 'none',
      align: 'left',
      verticalAlign: 'top',
      fontColor: '#E7F6FA',
    },
  }),
  vertexTemplate({
    id: 'swimlane',
    title: '泳道',
    category: 'container',
    size: { width: 280, height: 200 },
    defaultValue: '泳道',
    style: {
      shape: 'swimlane',
      container: true,
      startSize: 23,
      perimeter: 'rectanglePerimeter',
      fillColor: '#F5F5F5',
      swimlaneFillColor: '#F5F5F5',
      strokeColor: '#666666',
      fontStyle: 1,
    },
    handles: [
      {
        id: 'startSize',
        title: '标题高度',
        styleKey: 'startSize',
        min: 12,
        max: 80,
        x: 0.5,
        y: 0,
      },
    ],
  }),
  vertexTemplate({
    id: 'tree',
    title: '树容器',
    category: 'container',
    size: { width: 360, height: 260 },
    defaultValue: '树容器',
    style: {
      shape: 'swimlane',
      container: true,
      treeContainer: true,
      startSize: 28,
      perimeter: 'rectanglePerimeter',
      fillColor: '#E1F5F8',
      swimlaneFillColor: '#F7FCFD',
      strokeColor: '#0E7490',
      fontColor: '#0F172A',
      fontStyle: 1,
    },
    handles: [
      {
        id: 'startSize',
        title: '标题高度',
        styleKey: 'startSize',
        min: 12,
        max: 80,
        x: 0.5,
        y: 0,
      },
    ],
  }),
]

export const connectorStyle: CellStyle = { ...defaultEdgeStyle }

export function findShape(id: string) {
  return shapeLibrary.find((shape) => shape.id === id)
}
