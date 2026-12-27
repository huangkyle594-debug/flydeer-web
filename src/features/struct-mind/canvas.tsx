import { useEffect, useRef } from 'react'
import {
  CellState,
  type CellStyle,
  ConnectionHandler,
  type EventObject,
  Graph,
  InternalEvent,
  RubberBandHandler,
  getDefaultPlugins,
} from '@maxgraph/core'
import '@maxgraph/core/css/common.css'
import {
  mergePointings,
  readDomainCells,
} from '@/features/struct-mind/adapter.ts'
import type { Cell } from '@/features/struct-mind/model.ts'
import { createId } from '@/features/struct-mind/model.ts'
import {
  connectorStyle,
  findShape,
} from '@/features/struct-mind/shapes.ts'

export type EditorTool = 'select' | 'connector' | string

type CanvasProps = {
  tool: EditorTool
  cells: Cell[]
  onCellsChange: (cells: Cell[]) => void
}

export function StructMindCanvas({ tool, cells, onCellsChange }: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<Graph | null>(null)
  const toolRef = useRef(tool)
  const cellsRef = useRef(cells)
  const onCellsChangeRef = useRef(onCellsChange)

  useEffect(() => {
    toolRef.current = tool
    cellsRef.current = cells
    onCellsChangeRef.current = onCellsChange
  }, [tool, cells, onCellsChange])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    InternalEvent.disableContextMenu(container)

    const graph = new Graph(container, undefined, [
      ...getDefaultPlugins(),
      RubberBandHandler,
    ])
    graph.setConnectable(true)
    graph.setAllowDanglingEdges(true)
    graph.setPanning(true)
    graph.setTooltips(false)
    graph.setCellsEditable(true)
    graphRef.current = graph

    const publish = () => {
      onCellsChangeRef.current(
        mergePointings(cellsRef.current, readDomainCells(graph)),
      )
    }

    graph.getDataModel().addListener(InternalEvent.CHANGE, publish)
    graph.addListener(InternalEvent.CELLS_ADDED, publish)
    graph.addListener(InternalEvent.CELLS_REMOVED, publish)

    graph.addListener(InternalEvent.CLICK, (_sender: unknown, evt: EventObject) => {
      const currentTool = toolRef.current
      if (currentTool === 'select' || currentTool === 'connector') return

      const hit = evt.getProperty('cell')
      if (hit) return

      const template = findShape(currentTool)
      if (!template) return

      const event = evt.getProperty('event') as MouseEvent
      const point = graph.getPointForEvent(event)
      graph.insertVertex({
        id: createId('cell'),
        value: template.defaultValue,
        position: [
          point.x - template.size.width / 2,
          point.y - template.size.height / 2,
        ],
        size: [template.size.width, template.size.height],
        style: template.style as CellStyle,
      })
    })

    const connectionHandler = graph.getPlugin<ConnectionHandler>('ConnectionHandler')
    if (connectionHandler) {
      connectionHandler.createEdgeState = () => {
        const edge = graph.createEdge(
          null,
          createId('cell'),
          '',
          null,
          null,
          connectorStyle as CellStyle,
        )
        return new CellState(graph.view, edge, graph.getCellStyle(edge))
      }
      // maxGraph inserts new connections with id '', and the model only
      // auto-assigns ids when the id is null. Empty ids would be dropped
      // by the domain adapter.
      connectionHandler.insertEdge = (parent, _id, value, source, target, style) =>
        graph.insertEdge({
          parent,
          id: createId('cell'),
          value,
          source,
          target,
          style: (style ?? connectorStyle) as CellStyle,
        })
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Backspace' && event.key !== 'Delete') return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      if (!graph.isEnabled()) return
      event.preventDefault()
      graph.removeCells(graph.getSelectionCells())
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      graph.destroy()
      graphRef.current = null
    }
  }, [])

  useEffect(() => {
    const graph = graphRef.current
    if (!graph) return

    const placing = tool !== 'select' && tool !== 'connector'
    graph.setConnectable(true)
    graph.setCellsMovable(tool === 'select')
    graph.setCellsResizable(tool === 'select')
    containerRef.current?.setAttribute('data-tool', tool)
    if (placing) {
      graph.clearSelection()
    }
  }, [tool])

  return (
    <div
      ref={containerRef}
      className="struct-mind-canvas h-full min-h-0 flex-1"
      data-tool={tool}
    />
  )
}
