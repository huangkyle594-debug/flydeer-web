import type { StyleDict } from '@/features/struct-mind/model.ts'

export type ShapeTemplate = {
  id: string
  title: string
  category: 'general' | 'container'
  size: { width: number; height: number }
  defaultValue: string
  style: StyleDict
}

export const shapeLibrary: ShapeTemplate[] = [
  {
    id: 'rectangle',
    title: '矩形',
    category: 'general',
    size: { width: 120, height: 60 },
    defaultValue: '矩形',
    style: {
      shape: 'rectangle',
      perimeter: 'rectanglePerimeter',
      whiteSpace: 'wrap',
      html: true,
      fillColor: '#FFFFFF',
      strokeColor: '#000000',
      fontColor: '#000000',
    },
  },
  {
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
      whiteSpace: 'wrap',
      html: true,
      fillColor: '#DAE8FC',
      strokeColor: '#6C8EBF',
      fontColor: '#000000',
    },
  },
  {
    id: 'ellipse',
    title: '椭圆',
    category: 'general',
    size: { width: 120, height: 60 },
    defaultValue: '椭圆',
    style: {
      shape: 'ellipse',
      perimeter: 'ellipsePerimeter',
      whiteSpace: 'wrap',
      html: true,
      fillColor: '#D5E8D4',
      strokeColor: '#82B366',
      fontColor: '#000000',
    },
  },
  {
    id: 'rhombus',
    title: '菱形',
    category: 'general',
    size: { width: 120, height: 80 },
    defaultValue: '判断',
    style: {
      shape: 'rhombus',
      perimeter: 'rhombusPerimeter',
      whiteSpace: 'wrap',
      html: true,
      fillColor: '#FFF2CC',
      strokeColor: '#D6B656',
      fontColor: '#000000',
    },
  },
  {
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
      html: true,
      fontColor: '#E7F6FA',
    },
  },
  {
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
      fontColor: '#000000',
      html: true,
    },
  },
]

export const connectorStyle: StyleDict = {
  edgeStyle: 'orthogonalEdgeStyle',
  rounded: true,
  endArrow: 'classic',
  html: true,
  strokeColor: '#E7F6FA',
}

export function findShape(id: string) {
  return shapeLibrary.find((shape) => shape.id === id)
}
