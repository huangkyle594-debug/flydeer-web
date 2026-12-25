import type { Edge, Node } from '@xyflow/react'
import type { Connector, ConnectorData, Diagram, Shape, ShapeData } from '@/features/flow/model.ts'

export type ShapeNode = Node<ShapeData, 'shape'>
export type ConnectorEdge = Edge<ConnectorData, 'connector'>

export function toShapeData(shape: Shape): ShapeData {
  return {
    kind: shape.kind,
    text: shape.text,
    locked: shape.locked,
    transform: shape.transform,
    style: shape.style,
  }
}

export function toNodes(diagram: Diagram): ShapeNode[] {
  return diagram.shapes.map((shape) => ({
    id: shape.id,
    type: 'shape',
    position: { x: shape.x, y: shape.y },
    width: shape.width,
    height: shape.height,
    zIndex: shape.z,
    draggable: !shape.locked,
    data: toShapeData(shape),
  }))
}

export function toEdges(diagram: Diagram): ConnectorEdge[] {
  return diagram.connectors.map((connector) => toEdge(connector))
}

export function toEdge(connector: Connector): ConnectorEdge {
  return {
    id: connector.id,
    type: 'connector',
    source: connector.source,
    target: connector.target,
    data: { label: connector.label, style: connector.style },
  }
}
