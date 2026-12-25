import {
  Background,
  ConnectionLineType,
  ConnectionMode,
  Controls,
  ReactFlow,
  useReactFlow,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
  type OnSelectionChangeFunc,
} from '@xyflow/react'
import { FlowActionsContext, type FlowActions } from '@/features/flow/actions.ts'
import { ConnectorEdge } from '@/features/flow/connector-edge.tsx'
import type { Tool } from '@/features/flow/model.ts'
import { ShapeNode } from '@/features/flow/shape-node.tsx'
import type { ConnectorEdge as FlowEdge, ShapeNode as FlowNode } from '@/features/flow/to-flow.ts'

const nodeTypes = { shape: ShapeNode }
const edgeTypes = { connector: ConnectorEdge }

type CanvasProps = {
  nodes: FlowNode[]
  edges: FlowEdge[]
  tool: Tool
  actions: FlowActions
  onNodesChange: OnNodesChange<FlowNode>
  onEdgesChange: OnEdgesChange<FlowEdge>
  onPlace: (kind: 'rect' | 'ellipse' | 'diamond', x: number, y: number) => void
  onConnectShapes: (connection: Connection) => void
  onSelectionChange: OnSelectionChangeFunc<FlowNode, FlowEdge>
}

export function Canvas({
  nodes,
  edges,
  tool,
  actions,
  onNodesChange,
  onEdgesChange,
  onPlace,
  onConnectShapes,
  onSelectionChange,
}: CanvasProps) {
  const { screenToFlowPosition } = useReactFlow()

  return (
    <FlowActionsContext value={actions}>
      <div className="flow-editor size-full" data-tool={tool}>
        <ReactFlow
          className="size-full bg-[#12181d]"
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnectShapes}
          onSelectionChange={onSelectionChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onPaneClick={(event) => {
            if (tool !== 'rect' && tool !== 'ellipse' && tool !== 'diamond') return
            const point = screenToFlowPosition({ x: event.clientX, y: event.clientY })
            onPlace(tool, point.x, point.y)
          }}
          nodesDraggable={tool === 'select'}
          nodesConnectable={tool === 'connect'}
          elementsSelectable
          selectionOnDrag={tool === 'select'}
          panOnDrag={tool === 'select' ? [1, 2] : true}
          panOnScroll
          zoomOnDoubleClick={false}
          deleteKeyCode={null}
          connectionMode={ConnectionMode.Loose}
          connectionRadius={28}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          fitViewOptions={{ padding: 80 }}
          proOptions={{ hideAttribution: false }}
        >
          <Background color="#323f49" gap={16} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </FlowActionsContext>
  )
}
