import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ReactFlowProvider, useEdgesState, useNodesState, type Connection } from '@xyflow/react'
import { Canvas } from '@/features/flow/canvas.tsx'
import { FlowHeader } from '@/features/flow/flow-header.tsx'
import type { FlowActions } from '@/features/flow/actions.ts'
import {
  createConnectorStyle,
  createId,
  createSampleDiagram,
  createShape,
  type ConnectorData,
  type ShapeData,
  type ShapeKind,
  type Tool,
} from '@/features/flow/model.ts'
import { StylePanel } from '@/features/flow/style-panel.tsx'
import { toEdge, toEdges, toNodes, type ConnectorEdge, type ShapeNode } from '@/features/flow/to-flow.ts'

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.closest('input, textarea, [contenteditable="true"]') !== null
}

function Editor() {
  const sample = useMemo(() => createSampleDiagram(), [])
  const [title, setTitle] = useState(sample.title)
  const [tool, setTool] = useState<Tool>('select')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState<ShapeNode>(toNodes(sample))
  const [edges, setEdges, onEdgesChange] = useEdgesState<ConnectorEdge>(toEdges(sample))
  const nodesRef = useRef(nodes)
  const edgesRef = useRef(edges)
  nodesRef.current = nodes
  edgesRef.current = edges

  const updateShape = useCallback((id: string, recipe: (data: ShapeData) => ShapeData) => {
    setNodes((current) => current.map((node) => {
      if (node.id !== id) return node
      const data = recipe(node.data)
      return { ...node, data, draggable: !data.locked }
    }))
  }, [setNodes])

  const updateConnector = useCallback((id: string, recipe: (data: ConnectorData) => ConnectorData) => {
    setEdges((current) => current.map((edge) => {
      if (edge.id !== id || !edge.data) return edge
      return { ...edge, data: recipe(edge.data) }
    }))
  }, [setEdges])

  const removeSelection = useCallback(() => {
    const removed = new Set(
      nodesRef.current.filter((node) => node.selected && !node.data.locked).map((node) => node.id),
    )
    setNodes(nodesRef.current.filter((node) => !removed.has(node.id)))
    setEdges(edgesRef.current.filter((edge) => !edge.selected && !removed.has(edge.source) && !removed.has(edge.target)))
    setEditingId((current) => (current && removed.has(current) ? null : current))
  }, [setEdges, setNodes])

  const place = useCallback((kind: ShapeKind, x: number, y: number) => {
    const z = nodesRef.current.reduce((max, node) => Math.max(max, node.zIndex ?? 0), 0) + 1
    const shape = { ...createShape(kind, x, y, z), z }
    const [node] = toNodes({ title, shapes: [shape], connectors: [] })
    if (!node) return
    setNodes([...nodesRef.current.map((item) => ({ ...item, selected: false })), { ...node, selected: true }])
    setEdges(edgesRef.current.map((edge) => ({ ...edge, selected: false })))
    setEditingId(null)
  }, [setEdges, setNodes, title])

  const connectFrom = useRef<string | null>(null)
  const lastConnect = useRef('')

  const connectShapes = useCallback((connection: Connection) => {
    if (!connection.source || !connection.target || connection.source === connection.target) return
    const key = `${connection.source}>${connection.target}`
    if (lastConnect.current === key) return
    lastConnect.current = key
    const edge = toEdge({
      id: createId(),
      source: connection.source,
      target: connection.target,
      label: '',
      style: createConnectorStyle(),
    })
    setEdges((current) => [...current.map((item) => ({ ...item, selected: false })), { ...edge, selected: true }])
    setNodes((current) => current.map((node) => ({ ...node, selected: false })))
  }, [setEdges, setNodes])

  const beginConnect = useCallback((id: string) => {
    connectFrom.current = id
    lastConnect.current = ''
  }, [])

  const finishConnect = useCallback((id: string | null) => {
    const source = connectFrom.current
    connectFrom.current = null
    if (!source || !id) return
    connectShapes({ source, target: id, sourceHandle: null, targetHandle: null })
  }, [connectShapes])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return
      const shortcut: Record<string, Tool> = { v: 'select', r: 'rect', o: 'ellipse', d: 'diamond', c: 'connect' }
      const next = shortcut[event.key.toLowerCase()]
      if (next) {
        setTool(next)
        return
      }
      if (event.key === 'Escape') {
        setEditingId(null)
        setTool('select')
      }
      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault()
        removeSelection()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [removeSelection])

  const selectedNodes = nodes.filter((node) => node.selected)
  const selectedEdges = edges.filter((edge) => edge.selected)
  const singleNode = selectedNodes.length === 1 && selectedEdges.length === 0 ? selectedNodes[0] : null
  const singleEdge = selectedEdges.length === 1 && selectedNodes.length === 0 ? selectedEdges[0] : null
  const canDelete = selectedNodes.some((node) => !node.data.locked) || selectedEdges.length > 0
  const actions = useMemo<FlowActions>(() => ({
    tool,
    editingId,
    setEditing: setEditingId,
    setText: (id, text) => updateShape(id, (data) => ({ ...data, text })),
    beginConnect,
    finishConnect,
  }), [beginConnect, editingId, finishConnect, tool, updateShape])

  return (
    <div className="flex h-dvh flex-col bg-[#12181d] text-[#e7edf2]">
      <FlowHeader
        title={title}
        tool={tool}
        canDelete={canDelete}
        onTitleChange={setTitle}
        onToolChange={setTool}
        onDelete={removeSelection}
      />
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <Canvas
            nodes={nodes}
            edges={edges}
            tool={tool}
            actions={actions}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onPlace={place}
            onConnectShapes={connectShapes}
            onSelectionChange={({ nodes: selected }) => {
              setEditingId((current) => (current && selected.some((node) => node.id === current) ? current : null))
            }}
          />
        </div>
        <StylePanel
          node={singleNode ?? null}
          edge={singleEdge ?? null}
          mixed={selectedNodes.length + selectedEdges.length > 1}
          onShape={updateShape}
          onConnector={updateConnector}
        />
      </div>
    </div>
  )
}

export function FlowEditor() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  )
}
