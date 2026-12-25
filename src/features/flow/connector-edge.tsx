import { memo } from 'react'
import {
  BaseEdge,
  EdgeLabelRenderer,
  Position,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  useInternalNode,
  type EdgeProps,
  type InternalNode,
} from '@xyflow/react'
import { dashArray, type Arrow, type ArrowKind, type ConnectorStyle } from '@/features/flow/model.ts'
import type { ConnectorEdge as ConnectorEdgeModel, ShapeNode } from '@/features/flow/to-flow.ts'

type Point = { x: number; y: number; position: Position }

function boxOf(node: InternalNode<ShapeNode>) {
  const width = node.measured.width ?? node.width ?? 160
  const height = node.measured.height ?? node.height ?? 80
  const x = node.internals.positionAbsolute.x
  const y = node.internals.positionAbsolute.y
  return { x, y, width, height, cx: x + width / 2, cy: y + height / 2, kind: node.data.kind }
}

function exitSide(dx: number, dy: number, horizontal: boolean): Position {
  if (horizontal) return dx >= 0 ? Position.Right : Position.Left
  return dy >= 0 ? Position.Bottom : Position.Top
}

function anchor(from: ReturnType<typeof boxOf>, to: ReturnType<typeof boxOf>, gap: number): Point {
  const dx = to.cx - from.cx
  const dy = to.cy - from.cy
  const absDx = Math.abs(dx) || 0.0001
  const absDy = Math.abs(dy) || 0.0001
  const halfW = from.width / 2
  const halfH = from.height / 2
  let x = from.cx
  let y = from.cy
  let horizontal = absDx > absDy

  if (from.kind === 'ellipse') {
    const angle = Math.atan2(dy, dx)
    x = from.cx + halfW * Math.cos(angle)
    y = from.cy + halfH * Math.sin(angle)
  } else if (from.kind === 'diamond') {
    const scale = 1 / (absDx / halfW + absDy / halfH)
    x = from.cx + dx * scale
    y = from.cy + dy * scale
  } else {
    const scaleX = halfW / absDx
    const scaleY = halfH / absDy
    const scale = Math.min(scaleX, scaleY)
    horizontal = scaleX <= scaleY
    x = from.cx + dx * scale
    y = from.cy + dy * scale
  }

  const length = Math.hypot(x - from.cx, y - from.cy) || 1
  return {
    x: x + ((from.cx - x) / length) * gap,
    y: y + ((from.cy - y) / length) * gap,
    position: exitSide(dx, dy, horizontal),
  }
}

function pathOf(
  style: ConnectorStyle,
  source: Point,
  target: Point,
): { path: string; labelX: number; labelY: number } {
  const horizontal = (source.position === Position.Left || source.position === Position.Right)
    && (target.position === Position.Left || target.position === Position.Right)
  if (horizontal && Math.abs(source.y - target.y) < 8) {
    const y = (source.y + target.y) / 2
    source = { ...source, y }
    target = { ...target, y }
  }
  if (style.route === 'straight') {
    const [path, labelX, labelY] = getStraightPath({ sourceX: source.x, sourceY: source.y, targetX: target.x, targetY: target.y })
    return { path, labelX, labelY }
  }
  if (style.route === 'curved') {
    const [path, labelX, labelY] = getBezierPath({
      sourceX: source.x,
      sourceY: source.y,
      sourcePosition: source.position,
      targetX: target.x,
      targetY: target.y,
      targetPosition: target.position,
    })
    return { path, labelX, labelY }
  }
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: source.x,
    sourceY: source.y,
    sourcePosition: source.position,
    targetX: target.x,
    targetY: target.y,
    targetPosition: target.position,
    borderRadius: style.rounded && style.route === 'orthogonal' ? 12 : 0,
    offset: style.route === 'elbow' ? 28 : 20,
  })
  return { path, labelX, labelY }
}

function ArrowShape({ kind, filled, color }: { kind: ArrowKind; filled: boolean; color: string }) {
  const fill = filled ? color : 'none'
  const stroke = color
  if (kind === 'none') return null
  if (kind === 'classic') return <polygon points="0,0 12,6 0,12" fill={fill} stroke={filled ? 'none' : stroke} />
  if (kind === 'classicThin') return <polygon points="3,1 12,6 3,11" fill={fill} stroke={filled ? 'none' : stroke} />
  if (kind === 'open') return <polyline points="0,1 12,6 0,11" fill="none" stroke={stroke} strokeWidth="1.5" />
  if (kind === 'openThin') return <polyline points="3,2 12,6 3,10" fill="none" stroke={stroke} strokeWidth="1.5" />
  if (kind === 'block') return <polygon points="0,1 12,1 12,11 0,11" fill={fill} stroke={stroke} />
  if (kind === 'blockThin') return <polygon points="0,3 12,3 12,9 0,9" fill={fill} stroke={stroke} />
  if (kind === 'diamond') return <polygon points="0,6 6,1 12,6 6,11" fill={fill} stroke={stroke} />
  if (kind === 'diamondThin') return <polygon points="2,6 6,2 10,6 6,10" fill={fill} stroke={stroke} />
  if (kind === 'oval') return <ellipse cx="6" cy="6" rx="5" ry="4" fill={fill} stroke={stroke} />
  if (kind === 'dash') return <line x1="6" y1="1" x2="6" y2="11" stroke={stroke} strokeWidth="2" />
  if (kind === 'async') return <polyline points="0,11 12,6" fill="none" stroke={stroke} strokeWidth="1.5" />
  return (
    <>
      <polyline points="0,1 12,6 0,11" fill="none" stroke={stroke} strokeWidth="1.2" />
      <line x1="0" y1="6" x2="12" y2="6" stroke={stroke} strokeWidth="1.2" />
    </>
  )
}

function Marker({ id, arrow, color }: { id: string; arrow: Arrow; color: string }) {
  if (arrow.kind === 'none') return null
  return (
    <marker id={id} viewBox="0 0 12 12" markerWidth={arrow.size} markerHeight={arrow.size} refX="12" refY="6" orient="auto" markerUnits="userSpaceOnUse">
      <ArrowShape kind={arrow.kind} filled={arrow.filled} color={color} />
    </marker>
  )
}

function ConnectorEdgeView(props: EdgeProps<ConnectorEdgeModel>) {
  const style = props.data?.style
  const label = props.data?.label ?? ''
  const sourceNode = useInternalNode<ShapeNode>(props.source)
  const targetNode = useInternalNode<ShapeNode>(props.target)
  if (!style || !sourceNode || !targetNode) return null

  const gap = style.strokeWidth + 2
  const source = anchor(boxOf(sourceNode), boxOf(targetNode), gap)
  const target = anchor(boxOf(targetNode), boxOf(sourceNode), gap)
  const { path, labelX, labelY } = pathOf(style, source, target)
  const color = props.selected ? '#3d90a8' : (style.stroke ?? 'none')
  const startId = `marker-${props.id}-start`
  const endId = `marker-${props.id}-end`
  const text = style.text
  const along = text.position === 'start' ? 0.35 : text.position === 'end' ? 0.35 : 1
  const anchorX = text.position === 'start'
    ? source.x + (labelX - source.x) * along
    : text.position === 'end'
      ? target.x + (labelX - target.x) * along
      : labelX
  const anchorY = text.position === 'start'
    ? source.y + (labelY - source.y) * along
    : text.position === 'end'
      ? target.y + (labelY - target.y) * along
      : labelY
  const dx = target.x - source.x
  const dy = target.y - source.y
  const length = Math.hypot(dx, dy) || 1
  const side = text.side === 'above' ? -16 : text.side === 'below' ? 16 : 0
  const x = anchorX + (-dy / length) * side
  const y = anchorY + (dx / length) * side
  const background = text.background.type === 'solid'
    ? text.background.color
    : text.background.type === 'transparent'
      ? '#12181d'
      : 'transparent'

  return (
    <>
      <defs>
        <Marker id={startId} arrow={style.source} color={color} />
        <Marker id={endId} arrow={style.target} color={color} />
      </defs>
      {props.selected ? (
        <BaseEdge path={path} style={{ stroke: '#3d90a8', strokeWidth: style.strokeWidth + 4, opacity: 0.35 }} />
      ) : null}
      <BaseEdge
        path={path}
        interactionWidth={16}
        markerStart={style.source.kind === 'none' ? undefined : `url(#${startId})`}
        markerEnd={style.target.kind === 'none' ? undefined : `url(#${endId})`}
        style={{
          stroke: color,
          strokeWidth: style.strokeWidth,
          strokeDasharray: dashArray(style.dash),
          opacity: style.opacity / 100,
        }}
      />
      {label ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-none absolute rounded px-1 text-center"
            style={{
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
              color: text.color,
              fontFamily: text.fontFamily,
              fontSize: text.fontSize,
              fontWeight: text.bold ? 700 : 400,
              fontStyle: text.italic ? 'italic' : 'normal',
              textDecoration: text.underline ? 'underline' : 'none',
              opacity: text.opacity / 100,
              background,
              border: text.borderColor ? `1px solid ${text.borderColor}` : undefined,
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  )
}

export const ConnectorEdge = memo(ConnectorEdgeView)
