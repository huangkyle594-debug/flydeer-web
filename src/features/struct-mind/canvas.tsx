import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'
import {
  ConnectionHandler,
  type EventObject,
  type Cell as MaxCell,
  Graph,
  InternalEvent,
  type PanningHandler,
} from '@maxgraph/core'
import '@maxgraph/core/css/common.css'
import { applyDomainCells, readDomainCells } from '@/features/struct-mind/adapter.ts'
import {
  bindDomainCapabilities,
  createEditorGraph,
} from '@/features/struct-mind/canvas-graph.ts'
import {
  SHAPE_DRAG_TYPE,
  WHEEL_GESTURE_GAP_MS,
} from '@/features/struct-mind/constants.ts'
import { bindHoverConnect } from '@/features/struct-mind/hover-connect.ts'
import { planInsert, type InsertRequest } from '@/features/struct-mind/insert.ts'
import type { Cell, Graph as DomainGraph, GraphCanvas, Id } from '@/features/struct-mind/model.ts'
import type { EditorMode } from '@/features/struct-mind/session.ts'
import { isContainerCell } from '@/features/struct-mind/tree.ts'
import {
  applyCanvasChrome,
  graphPointFromClient,
  isPinchWheelEvent,
  isTypingTarget,
  panBy,
  syncGridChrome,
  syncPageChrome,
  wheelPixels,
  zoomAt,
} from '@/features/struct-mind/viewport.ts'

export type { EditorMode }

export type CanvasConnectRequest = {
  sourceId: Id
  targetId: Id | null
  x: number
  y: number
}

export type StructMindCanvasHandle = {
  insertShape: (shapeId: string) => void
  startEditingSelection: () => void
  selectCells: (cellIds: string[]) => void
}

type CanvasProps = {
  mode: EditorMode
  canvas: GraphCanvas
  cells: Cell[]
  selectedIds: string[]
  domainGraph: DomainGraph
  onCellsChange: (cells: Cell[]) => void
  onSelectionChange: (cellIds: string[]) => void
  onInsert: (request: InsertRequest) => void
  onConnect: (request: CanvasConnectRequest) => void
  onMoveEnd: (cellIds: string[]) => void
  onGestureStart: () => void
  onGestureEnd: () => void
}

export const StructMindCanvas = forwardRef<StructMindCanvasHandle, CanvasProps>(
  function StructMindCanvas(
    {
      mode,
      canvas,
      cells,
      selectedIds,
      domainGraph,
      onCellsChange,
      onSelectionChange,
      onInsert,
      onConnect,
      onMoveEnd,
      onGestureStart,
      onGestureEnd,
    },
    ref,
  ) {
    const wrapRef = useRef<HTMLDivElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const hoverRef = useRef<HTMLDivElement>(null)
    const graphRef = useRef<Graph | null>(null)
    const modeRef = useRef(mode)
    const canvasRef = useRef(canvas)
    const cellsRef = useRef(cells)
    const selectedIdsRef = useRef(selectedIds)
    const domainGraphRef = useRef(domainGraph)
    const applyingRef = useRef(false)
    const skipApplyRef = useRef(false)
    const spaceRef = useRef(false)
    const onCellsChangeRef = useRef(onCellsChange)
    const onSelectionChangeRef = useRef(onSelectionChange)
    const onInsertRef = useRef(onInsert)
    const onConnectRef = useRef(onConnect)
    const onMoveEndRef = useRef(onMoveEnd)
    const onGestureStartRef = useRef(onGestureStart)
    const onGestureEndRef = useRef(onGestureEnd)

    useEffect(() => {
      modeRef.current = mode
      canvasRef.current = canvas
      cellsRef.current = cells
      selectedIdsRef.current = selectedIds
      domainGraphRef.current = domainGraph
      onCellsChangeRef.current = onCellsChange
      onSelectionChangeRef.current = onSelectionChange
      onInsertRef.current = onInsert
      onConnectRef.current = onConnect
      onMoveEndRef.current = onMoveEnd
      onGestureStartRef.current = onGestureStart
      onGestureEndRef.current = onGestureEnd
    }, [
      mode,
      canvas,
      cells,
      selectedIds,
      domainGraph,
      onCellsChange,
      onSelectionChange,
      onInsert,
      onConnect,
      onMoveEnd,
      onGestureStart,
      onGestureEnd,
    ])

    const requestInsert = (
      shapeId: string,
      options: {
        point?: { x: number; y: number }
        hitId?: string | null
      } = {},
    ) => {
      const graph = graphRef.current
      const container = containerRef.current
      if (!graph || !container || modeRef.current !== 'edit') return
      const selectedId = graph.getSelectionCell()?.id ?? null
      const request = planInsert(
        domainGraphRef.current,
        graph,
        container,
        shapeId,
        {
          point: options.point,
          hitId: options.hitId,
          selectedId,
        },
      )
      if (request) onInsertRef.current(request)
    }

    useImperativeHandle(ref, () => ({
      insertShape: (shapeId: string) => requestInsert(shapeId),
      startEditingSelection: () => {
        const graph = graphRef.current
        const cell = graph?.getSelectionCell()
        if (graph && cell && graph.isCellEditable(cell)) {
          graph.startEditingAtCell(cell)
        }
      },
      selectCells: (cellIds: string[]) => {
        const graph = graphRef.current
        if (!graph) return
        const next = cellIds
          .map((id) => graph.getDataModel().getCell(id))
          .filter((cell): cell is NonNullable<typeof cell> => Boolean(cell))
        graph.setSelectionCells(next)
      },
    }))

    useEffect(() => {
      const wrap = wrapRef.current
      const container = containerRef.current
      const hoverLayer = hoverRef.current
      if (!wrap || !container || !hoverLayer) return

      InternalEvent.disableContextMenu(container)
      const graph = createEditorGraph(container)
      bindDomainCapabilities(graph, cellsRef, modeRef, spaceRef)

      const originalDropTarget = graph.isValidDropTarget.bind(graph)
      graph.isValidDropTarget = (cell, cellsToDrop, evt) => {
        const domain = cellsRef.current.find((item) => item.id === cell?.id)
        if (isContainerCell(domain)) return true
        return originalDropTarget(cell, cellsToDrop, evt)
      }
      applyCanvasChrome(container, graph, canvasRef.current, wrap)
      graphRef.current = graph

      const panning = graph.getPlugin<PanningHandler>('PanningHandler')
      const connectionHandler = graph.getPlugin<ConnectionHandler>(
        'ConnectionHandler',
      )

      let hideHover = () => {}

      const publish = () => {
        if (applyingRef.current) return
        skipApplyRef.current = true
        onCellsChangeRef.current(readDomainCells(graph, cellsRef.current))
      }

      const publishSelection = () => {
        onSelectionChangeRef.current(
          graph
            .getSelectionCells()
            .map((cell) => cell.id)
            .filter((id): id is string => Boolean(id)),
        )
      }

      graph.getDataModel().addListener(InternalEvent.CHANGE, publish)
      graph.addListener(InternalEvent.CELLS_ADDED, publish)
      graph.addListener(InternalEvent.CELLS_REMOVED, () => {
        hideHover()
        publish()
      })
      graph.getSelectionModel().addListener(InternalEvent.CHANGE, publishSelection)

      applyingRef.current = true
      applyDomainCells(graph, cellsRef.current)
      applyingRef.current = false
      publishSelection()

      const syncChrome = () => {
        syncGridChrome(container, graph, canvasRef.current)
        syncPageChrome(wrap, graph, canvasRef.current)
        hideHover()
      }
      graph.getView().addListener(InternalEvent.SCALE, syncChrome)
      graph.getView().addListener(InternalEvent.TRANSLATE, syncChrome)
      graph.getView().addListener(InternalEvent.SCALE_AND_TRANSLATE, syncChrome)

      graph.addListener(
        InternalEvent.MOVE_CELLS,
        (_sender: unknown, evt: EventObject) => {
          if (applyingRef.current || modeRef.current !== 'edit') return
          const moved = evt.getProperty('cells') as MaxCell[] | undefined
          if (!moved?.length) return
          publish()
          const movedIds = moved
            .map((cell) => cell.id)
            .filter((id): id is string => Boolean(id))
          queueMicrotask(() => onMoveEndRef.current(movedIds))
        },
      )

      graph.addListener(
        InternalEvent.DOUBLE_CLICK,
        (_sender: unknown, evt: EventObject) => {
          if (modeRef.current !== 'edit' || spaceRef.current) return
          const cell = (evt.getProperty('cell') as MaxCell | null) ?? null
          if (cell) return
          const event = evt.getProperty('event') as MouseEvent
          requestInsert('text', { point: graph.getPointForEvent(event) })
          evt.consume()
        },
      )

      const setSpacePanning = (enabled: boolean) => {
        spaceRef.current = enabled
        if (panning) {
          panning.useLeftButtonForPanning = enabled
          panning.ignoreCell = enabled
        }
        container.dataset.panning = enabled ? 'true' : 'false'
      }

      const onKeyDown = (event: KeyboardEvent) => {
        const typing = isTypingTarget(event.target)
        if (event.code === 'Space' && !typing) {
          event.preventDefault()
          if (!spaceRef.current) setSpacePanning(true)
          return
        }
        if (event.key === 'Escape') {
          graph.stopEditing(false)
          return
        }
        if (typing || graph.isEditing()) return
        if (event.key === 'F2' || event.key === 'Enter') {
          if (modeRef.current !== 'edit') return
          const cell = graph.getSelectionCell()
          if (cell && graph.isCellEditable(cell)) {
            event.preventDefault()
            graph.startEditingAtCell(cell)
          }
        }
      }

      const onKeyUp = (event: KeyboardEvent) => {
        if (event.code === 'Space') setSpacePanning(false)
      }

      let panGesture = false
      let lastWheelAt = 0
      const onWheel = (event: WheelEvent) => {
        event.preventDefault()
        const now = performance.now()
        if (now - lastWheelAt > WHEEL_GESTURE_GAP_MS) panGesture = false
        lastWheelAt = now

        const dx = wheelPixels(event.deltaX, event.deltaMode)
        const dy = wheelPixels(event.deltaY, event.deltaMode)
        if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return

        if (!isPinchWheelEvent(event) || panGesture) {
          panGesture = true
          panBy(graph, dx, dy)
          return
        }

        zoomAt(graph, container, event.clientX, event.clientY, dy)
      }

      let gestureScale = 1
      const onGestureStartNative = (event: Event) => {
        event.preventDefault()
        gestureScale = 1
      }
      const onGestureChange = (event: Event) => {
        event.preventDefault()
        const gesture = event as Event & {
          scale?: number
          clientX?: number
          clientY?: number
        }
        if (typeof gesture.scale !== 'number' || gesture.scale <= 0) return
        const deltaY = -Math.log(gesture.scale / gestureScale) * 100
        gestureScale = gesture.scale
        const rect = container.getBoundingClientRect()
        zoomAt(
          graph,
          container,
          gesture.clientX ?? rect.left + rect.width / 2,
          gesture.clientY ?? rect.top + rect.height / 2,
          deltaY,
        )
      }

      let middlePan: { x: number; y: number } | null = null
      const onMouseDown = (event: MouseEvent) => {
        wrap.focus()
        onGestureStartRef.current()
        if (event.button !== 1) return
        event.preventDefault()
        middlePan = { x: event.clientX, y: event.clientY }
        container.dataset.panning = 'active'
      }
      const onMouseMove = (event: MouseEvent) => {
        if (!middlePan) return
        panBy(graph, event.clientX - middlePan.x, event.clientY - middlePan.y)
        middlePan = { x: event.clientX, y: event.clientY }
      }
      const onMouseUp = () => {
        onGestureEndRef.current()
        if (!middlePan) return
        middlePan = null
        container.dataset.panning = spaceRef.current ? 'true' : 'false'
      }

      const onDragOver = (event: DragEvent) => {
        if (modeRef.current !== 'edit') return
        if (![...(event.dataTransfer?.types ?? [])].includes(SHAPE_DRAG_TYPE)) {
          return
        }
        event.preventDefault()
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
      }
      const onDrop = (event: DragEvent) => {
        if (modeRef.current !== 'edit') return
        const shapeId = event.dataTransfer?.getData(SHAPE_DRAG_TYPE)
        if (!shapeId) return
        event.preventDefault()
        const point = graphPointFromClient(
          graph,
          container,
          event.clientX,
          event.clientY,
        )
        const hit = graph.getCellAt(point.x, point.y)
        requestInsert(shapeId, { point, hitId: hit?.id ?? null })
      }

      const hover = bindHoverConnect({
        graph,
        wrap,
        container,
        hoverLayer,
        modeRef,
        spaceRef,
        connectionHandler,
        onConnect: (payload) => onConnectRef.current(payload),
      })
      hideHover = hover.hideHover

      const editorRoot = wrap.closest('[data-struct-mind-editor]')
      const onWindowKeyDown = (event: KeyboardEvent) => {
        if (
          editorRoot &&
          document.activeElement &&
          document.activeElement !== document.body &&
          !editorRoot.contains(document.activeElement)
        ) {
          return
        }
        onKeyDown(event)
      }
      const onWindowKeyUp = (event: KeyboardEvent) => {
        onKeyUp(event)
      }

      window.addEventListener('keydown', onWindowKeyDown)
      window.addEventListener('keyup', onWindowKeyUp)
      window.addEventListener('mouseup', onMouseUp)
      container.addEventListener('wheel', onWheel, {
        capture: true,
        passive: false,
      })
      container.addEventListener('gesturestart', onGestureStartNative)
      container.addEventListener('gesturechange', onGestureChange)
      container.addEventListener('mousedown', onMouseDown)
      container.addEventListener('dragover', onDragOver)
      container.addEventListener('drop', onDrop)
      window.addEventListener('mousemove', onMouseMove)

      return () => {
        window.removeEventListener('keydown', onWindowKeyDown)
        window.removeEventListener('keyup', onWindowKeyUp)
        window.removeEventListener('mouseup', onMouseUp)
        window.removeEventListener('mousemove', onMouseMove)
        container.removeEventListener('wheel', onWheel, { capture: true })
        container.removeEventListener('gesturestart', onGestureStartNative)
        container.removeEventListener('gesturechange', onGestureChange)
        container.removeEventListener('mousedown', onMouseDown)
        container.removeEventListener('dragover', onDragOver)
        container.removeEventListener('drop', onDrop)
        hover.dispose()
        graph.destroy()
        graphRef.current = null
      }
    }, [])

    useEffect(() => {
      const graph = graphRef.current
      const container = containerRef.current
      if (!graph || !container) return

      const editing = mode === 'edit'
      graph.setConnectable(editing)
      graph.setCellsEditable(editing)
      graph.setCellsDeletable(editing)
      graph.setCellsMovable(editing)
      graph.setCellsResizable(editing)
      graph.setCellsSelectable(editing)
      graph.setEnabled(true)
      if (!editing) {
        graph.stopEditing(false)
        graph.clearSelection()
      }
      container.dataset.mode = mode
    }, [mode])

    useEffect(() => {
      const graph = graphRef.current
      const container = containerRef.current
      if (!graph || !container) return
      const wrap = wrapRef.current
      if (!wrap) return
      applyCanvasChrome(container, graph, canvas, wrap)
    }, [canvas])

    useEffect(() => {
      const graph = graphRef.current
      if (!graph) return
      if (skipApplyRef.current) {
        skipApplyRef.current = false
        return
      }
      applyingRef.current = true
      applyDomainCells(graph, cells)
      applyingRef.current = false
      const nextSelection = selectedIdsRef.current
        .map((id) => graph.getDataModel().getCell(id))
        .filter((cell): cell is NonNullable<typeof cell> => Boolean(cell))
      graph.setSelectionCells(nextSelection)
      onSelectionChangeRef.current(
        nextSelection
          .map((cell) => cell.id)
          .filter((id): id is string => Boolean(id)),
      )
    }, [cells])

    return (
      <div
        ref={wrapRef}
        tabIndex={0}
        className="relative min-h-0 flex-1 outline-none"
      >
        <div
          ref={containerRef}
          className="struct-mind-canvas absolute inset-0"
          data-mode={mode}
          data-grid={canvas.grid ? 'on' : 'off'}
          data-page={canvas.page ? 'on' : 'off'}
        />
        <div className="struct-mind-page" hidden={!canvas.page} />
        <div
          ref={hoverRef}
          className="struct-mind-hover pointer-events-none absolute inset-0"
        />
      </div>
    )
  },
)
