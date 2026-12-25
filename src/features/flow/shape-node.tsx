import { memo, useId, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react'
import { cn } from 'cn'
import { useFlowActions } from '@/features/flow/actions.ts'
import { dashArray, type GradientDirection, type ShapeData, type ShapeStyle } from '@/features/flow/model.ts'
import type { ShapeNode as ShapeNodeModel } from '@/features/flow/to-flow.ts'

function gradientVector(direction: GradientDirection): { x1: string; y1: string; x2: string; y2: string } {
  if (direction === 'north') return { x1: '0', y1: '1', x2: '0', y2: '0' }
  if (direction === 'east') return { x1: '0', y1: '0', x2: '1', y2: '0' }
  if (direction === 'west') return { x1: '1', y1: '0', x2: '0', y2: '0' }
  return { x1: '0', y1: '0', x2: '0', y2: '1' }
}

function ShapeGraphic({
  kind,
  style,
  width,
  height,
}: {
  kind: ShapeData['kind']
  style: ShapeStyle
  width: number
  height: number
}) {
  const gradientId = useId()
  const stroke = style.stroke ?? 'none'
  const shorter = Math.min(width, height)
  const radius = style.rounded && kind !== 'ellipse' ? (style.arcSize / 100) * shorter : 0
  const inset = style.strokeWidth / 2
  const fill = style.fill && style.gradient ? `url(#${gradientId})` : (style.fill ?? 'none')
  const paint = {
    fill,
    stroke,
    strokeWidth: style.strokeWidth,
    strokeDasharray: dashArray(style.dash),
    fillOpacity: (style.opacity / 100) * (style.fillOpacity / 100),
    strokeOpacity: (style.opacity / 100) * (style.strokeOpacity / 100),
    filter: style.shadow ? 'drop-shadow(0 6px 8px rgb(0 0 0 / 0.35))' : undefined,
  }

  return (
    <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
      {style.fill && style.gradient ? (
        <defs>
          <linearGradient id={gradientId} {...gradientVector(style.gradient.direction)}>
            <stop offset="0%" stopColor={style.fill} />
            <stop offset="100%" stopColor={style.gradient.color} />
          </linearGradient>
        </defs>
      ) : null}
      {kind === 'ellipse' ? (
        <ellipse cx={width / 2} cy={height / 2} rx={Math.max(width / 2 - inset, 0)} ry={Math.max(height / 2 - inset, 0)} {...paint} />
      ) : null}
      {kind === 'rect' ? (
        <rect
          x={inset}
          y={inset}
          width={Math.max(width - style.strokeWidth, 0)}
          height={Math.max(height - style.strokeWidth, 0)}
          rx={radius}
          {...paint}
        />
      ) : null}
      {kind === 'diamond' ? (
        <polygon
          points={`${width / 2},${inset} ${width - inset},${height / 2} ${width / 2},${height - inset} ${inset},${height / 2}`}
          strokeLinejoin={style.rounded ? 'round' : 'miter'}
          {...paint}
        />
      ) : null}
    </svg>
  )
}

function ShapeNodeView({ id, data, selected, width, height }: NodeProps<ShapeNodeModel>) {
  const actions = useFlowActions()
  const boxWidth = width ?? 160
  const boxHeight = height ?? 80
  const editing = actions.editingId === id
  const text = data.style.text
  const padding = `${text.spacing + text.spacingTop}px ${text.spacing + text.spacingRight}px ${text.spacing + text.spacingBottom}px ${text.spacing + text.spacingLeft}px`
  const textStyle: CSSProperties = {
    padding,
    color: text.color,
    fontFamily: text.fontFamily,
    fontSize: text.fontSize,
    fontWeight: text.bold ? 700 : 400,
    fontStyle: text.italic ? 'italic' : 'normal',
    textDecoration: text.underline ? 'underline' : 'none',
    textAlign: text.align,
    opacity: text.opacity / 100,
    whiteSpace: text.wrap ? 'pre-wrap' : 'nowrap',
    background: text.background ?? 'transparent',
    border: text.borderColor ? `1px solid ${text.borderColor}` : undefined,
    justifyContent: text.align === 'left' ? 'flex-start' : text.align === 'right' ? 'flex-end' : 'center',
    alignItems: text.verticalAlign === 'top' ? 'flex-start' : text.verticalAlign === 'bottom' ? 'flex-end' : 'center',
  }

  const stopKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    event.stopPropagation()
    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault()
      actions.setEditing(null)
    }
  }

  const stopPointer = (event: PointerEvent<HTMLInputElement>) => {
    event.stopPropagation()
  }

  return (
    <div
      className={cn('relative size-full', selected && 'outline outline-1 outline-[#3d90a8]')}
      onDoubleClick={(event) => {
        event.stopPropagation()
        if (!data.locked) actions.setEditing(id)
      }}
      onPointerDown={(event) => {
        if (actions.tool !== 'connect' || data.locked || event.button !== 0) return
        actions.beginConnect(id)
        try {
          event.currentTarget.setPointerCapture(event.pointerId)
        } catch {
          // 指针没有被捕获时，松开仍按光标下的形状收线。
        }
      }}
      onPointerUp={(event) => {
        if (actions.tool !== 'connect' || data.locked) return
        const hit = document.elementFromPoint(event.clientX, event.clientY)
        actions.finishConnect(hit?.closest('.react-flow__node')?.getAttribute('data-id') ?? null)
      }}
    >
      <NodeResizer
        isVisible={selected && !data.locked && actions.tool === 'select'}
        minWidth={48}
        minHeight={32}
        color="#3d90a8"
        handleClassName="size-2 rounded-sm border-[#12181d] bg-[#3d90a8]"
      />
      <div
        className="absolute inset-0"
        style={{
          transform: `rotate(${data.transform.rotation}deg) scale(${data.transform.flipH ? -1 : 1}, ${data.transform.flipV ? -1 : 1})`,
        }}
      >
        <ShapeGraphic kind={data.kind} style={data.style} width={boxWidth} height={boxHeight} />
        <div className="absolute inset-0 flex" style={textStyle}>
          {editing ? (
            <input
              aria-label="形状文字"
              autoFocus
              className="nodrag nopan nowheel w-full bg-transparent text-inherit outline-none"
              style={{ textAlign: text.align }}
              value={data.text}
              onChange={(event) => actions.setText(id, event.target.value)}
              onBlur={() => actions.setEditing(null)}
              onKeyDown={stopKeys}
              onPointerDown={stopPointer}
            />
          ) : (
            <span className="max-w-full">{data.text}</span>
          )}
        </div>
      </div>
      <Handle id="body" type="source" position={Position.Right} className="connect-body" isConnectable={!data.locked} />
    </div>
  )
}

export const ShapeNode = memo(ShapeNodeView)
