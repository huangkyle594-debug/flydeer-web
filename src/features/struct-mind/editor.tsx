import { useEffect, useRef, useState } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip.tsx'
import {
  StructMindCanvas,
  type StructMindCanvasHandle,
} from '@/features/struct-mind/canvas.tsx'
import { PASTE_OFFSET_FACTOR } from '@/features/struct-mind/constants.ts'
import { StructMindGraphNav } from '@/features/struct-mind/graph-nav.tsx'
import { StructMindHeader } from '@/features/struct-mind/header.tsx'
import { StructMindInspector } from '@/features/struct-mind/inspector.tsx'
import type { InsertRequest } from '@/features/struct-mind/insert.ts'
import {
  createEmptyDocument,
  defaultCanvas,
  isContainerVertex,
  isVertex,
} from '@/features/struct-mind/model.ts'
import {
  addGraphPointing,
  closeNestedGraph,
  createSubgraph,
  findGraph,
  insertEdgeIntoGraph,
  insertShapeIntoGraph,
  moveVerticesInGraph,
  nestPath,
  nestSubtreeIds,
  pasteCellsIntoGraph,
  patchGraphCells,
  removeCellsFromGraph,
  removeGraphPointing,
  replaceGraphCanvas,
  replaceGraphCells,
  selectedClipboardCells,
  syncMovedTrees,
} from '@/features/struct-mind/ops.ts'
import { StructMindPalette } from '@/features/struct-mind/palette.tsx'
import { connectorStyle } from '@/features/struct-mind/shapes.ts'
import {
  commitGesture,
  commitHistory,
  createHistory,
  createSession,
  dirtyGraphIds,
  redoHistory,
  replacePresent,
  shouldFetchGraph,
  undoHistory,
  type DocumentHistory,
  type EditorMode,
} from '@/features/struct-mind/session.ts'
import { isTypingTarget } from '@/features/struct-mind/viewport.ts'

export function StructMindEditor() {
  const [baseline] = useState(() => createEmptyDocument())
  const [history, setHistory] = useState<DocumentHistory>(() =>
    createHistory(baseline),
  )
  const [session, setSession] = useState(() =>
    createSession(baseline.atlas.rootGraphId),
  )
  const canvasRef = useRef<StructMindCanvasHandle>(null)
  const editorRef = useRef<HTMLDivElement>(null)
  const gestureBaseRef = useRef(history.present)
  const historyRef = useRef(history)
  const sessionRef = useRef(session)

  useEffect(() => {
    historyRef.current = history
    sessionRef.current = session
  }, [history, session])

  const document = history.present
  const dirtyIds = dirtyGraphIds(baseline, document)
  const graphId = findGraph(document, session.graphId)
    ? session.graphId
    : document.atlas.rootGraphId
  const graph = findGraph(document, graphId)

  const commit = (next: typeof document) => {
    setHistory((current) => commitHistory(current, next))
  }

  const openGraph = (graphId: string) => {
    if (shouldFetchGraph(graphId, dirtyIds)) {
      // Graph query lands later; dirty graphs stay on the local copy.
    }
    setSession((current) => ({
      ...current,
      graphId,
      selectedIds: [],
    }))
  }

  const closeGraph = (closedId: string) => {
    if (session.mode !== 'edit') return
    const path = nestPath(document, closedId)
    const parentId = path.at(-2)?.graphId ?? document.atlas.rootGraphId
    const subtree = new Set(nestSubtreeIds(document, closedId))
    commit(closeNestedGraph(document, closedId))
    if (subtree.has(session.graphId)) openGraph(parentId)
  }

  const handleInsert = (request: InsertRequest) => {
    if (!graph || session.mode !== 'edit') return
    const inserted = insertShapeIntoGraph(graph, request.shapeId, request)
    if (!inserted) return
    commit(replaceGraphCells(document, graph.id, inserted.graph.cells))
    setSession((current) => ({
      ...current,
      selectedIds: [inserted.vertexId],
    }))
    requestAnimationFrame(() => {
      canvasRef.current?.selectCells([inserted.vertexId])
      const vertex = inserted.graph.cells.find(
        (cell) => cell.id === inserted.vertexId,
      )
      if (vertex && isVertex(vertex) && !isContainerVertex(vertex)) {
        canvasRef.current?.startEditingSelection()
      }
    })
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const root = editorRef.current
      if (
        root &&
        window.document.activeElement &&
        window.document.activeElement !== window.document.body &&
        !root.contains(window.document.activeElement)
      ) {
        return
      }
      if (isTypingTarget(event.target)) return

      const currentHistory = historyRef.current
      const currentSession = sessionRef.current
      const currentDocument = currentHistory.present
      const currentGraph = findGraph(currentDocument, currentSession.graphId)
      if (!currentGraph) return

      const meta = event.metaKey || event.ctrlKey
      if (meta && event.key.toLowerCase() === 'z') {
        if (currentSession.mode !== 'edit') return
        event.preventDefault()
        setHistory((value) =>
          event.shiftKey ? redoHistory(value) : undoHistory(value),
        )
        setSession((value) => ({ ...value, selectedIds: [] }))
        return
      }
      if (meta && event.key.toLowerCase() === 'y') {
        if (currentSession.mode !== 'edit') return
        event.preventDefault()
        setHistory((value) => redoHistory(value))
        setSession((value) => ({ ...value, selectedIds: [] }))
        return
      }
      if (meta && event.key.toLowerCase() === 'c') {
        event.preventDefault()
        setSession((value) => ({
          ...value,
          clipboard: selectedClipboardCells(currentGraph, value.selectedIds),
        }))
        return
      }
      if (meta && event.key.toLowerCase() === 'x') {
        if (currentSession.mode !== 'edit') return
        event.preventDefault()
        const clipboard = selectedClipboardCells(
          currentGraph,
          currentSession.selectedIds,
        )
        setSession((value) => ({ ...value, clipboard, selectedIds: [] }))
        setHistory((value) =>
          commitHistory(
            value,
            replaceGraphCells(
              value.present,
              currentGraph.id,
              removeCellsFromGraph(currentGraph, currentSession.selectedIds)
                .cells,
            ),
          ),
        )
        return
      }
      if (meta && event.key.toLowerCase() === 'v') {
        if (currentSession.mode !== 'edit') return
        event.preventDefault()
        const pasted = pasteCellsIntoGraph(
          currentGraph,
          currentSession.clipboard,
          currentGraph.canvas.gridSize * PASTE_OFFSET_FACTOR,
        )
        setHistory((value) =>
          commitHistory(
            value,
            replaceGraphCells(value.present, currentGraph.id, pasted.graph.cells),
          ),
        )
        setSession((value) => ({ ...value, selectedIds: pasted.pastedIds }))
        requestAnimationFrame(() =>
          canvasRef.current?.selectCells(pasted.pastedIds),
        )
        return
      }
      if (meta && event.key.toLowerCase() === 'd') {
        if (currentSession.mode !== 'edit') return
        event.preventDefault()
        const clipboard = selectedClipboardCells(
          currentGraph,
          currentSession.selectedIds,
        )
        const pasted = pasteCellsIntoGraph(
          currentGraph,
          clipboard,
          currentGraph.canvas.gridSize * PASTE_OFFSET_FACTOR,
        )
        setHistory((value) =>
          commitHistory(
            value,
            replaceGraphCells(value.present, currentGraph.id, pasted.graph.cells),
          ),
        )
        setSession((value) => ({
          ...value,
          clipboard,
          selectedIds: pasted.pastedIds,
        }))
        requestAnimationFrame(() =>
          canvasRef.current?.selectCells(pasted.pastedIds),
        )
        return
      }
      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight'
      ) {
        if (currentSession.mode !== 'edit') return
        if (currentSession.selectedIds.length === 0) return
        event.preventDefault()
        const step = event.shiftKey ? 1 : currentGraph.canvas.gridSize
        const dx =
          event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
        const dy =
          event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
        setHistory((value) =>
          commitHistory(
            value,
            replaceGraphCells(
              value.present,
              currentGraph.id,
              moveVerticesInGraph(
                currentGraph,
                currentSession.selectedIds,
                dx,
                dy,
              ).cells,
            ),
          ),
        )
        return
      }
      if (event.key !== 'Backspace' && event.key !== 'Delete') return
      if (currentSession.mode !== 'edit') return
      if (currentSession.selectedIds.length === 0) return
      event.preventDefault()
      setHistory((value) =>
        commitHistory(
          value,
          replaceGraphCells(
            value.present,
            currentGraph.id,
            removeCellsFromGraph(currentGraph, currentSession.selectedIds).cells,
          ),
        ),
      )
      setSession((value) => ({ ...value, selectedIds: [] }))
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (!graph) return null

  return (
    <TooltipProvider>
      <div
        ref={editorRef}
        data-struct-mind-editor=""
        className="flex h-dvh flex-col overflow-hidden bg-background"
      >
        <StructMindHeader
          mode={session.mode}
          onModeChange={(next: EditorMode) => {
            setSession((current) => ({
              ...current,
              mode: next,
              selectedIds: next === 'view' ? [] : current.selectedIds,
            }))
          }}
        />
        <StructMindGraphNav
          document={document}
          graphId={graph.id}
          dirtyIds={dirtyIds}
          mode={session.mode}
          onOpenGraph={openGraph}
          onCloseGraph={closeGraph}
        />
        <div className="flex min-h-0 flex-1">
          {session.mode === 'edit' ? (
            <StructMindPalette
              onInsertShape={(shapeId) => canvasRef.current?.insertShape(shapeId)}
            />
          ) : null}
          <StructMindCanvas
            ref={canvasRef}
            mode={session.mode}
            canvas={graph.canvas ?? defaultCanvas}
            cells={graph.cells}
            selectedIds={session.selectedIds}
            domainGraph={graph}
            onCellsChange={(cells) => {
              setHistory((current) =>
                replacePresent(
                  current,
                  replaceGraphCells(current.present, graph.id, cells),
                ),
              )
            }}
            onSelectionChange={(cellIds) => {
              setSession((current) => ({ ...current, selectedIds: cellIds }))
            }}
            onInsert={handleInsert}
            onConnect={(request) => {
              const inserted = insertEdgeIntoGraph(graph, {
                sourceId: request.sourceId,
                targetId: request.targetId,
                targetPoint: { x: request.x, y: request.y },
                style: connectorStyle,
              })
              if (!inserted) return
              commit(
                replaceGraphCells(document, graph.id, inserted.graph.cells),
              )
              setSession((current) => ({
                ...current,
                selectedIds: [inserted.edgeId],
              }))
              requestAnimationFrame(() =>
                canvasRef.current?.selectCells([inserted.edgeId]),
              )
            }}
            onMoveEnd={(cellIds) => {
              setHistory((current) =>
                replacePresent(
                  current,
                  syncMovedTrees(current.present, graph.id, cellIds),
                ),
              )
            }}
            onGestureStart={() => {
              gestureBaseRef.current = historyRef.current.present
            }}
            onGestureEnd={() => {
              setHistory((current) =>
                commitGesture(current, gestureBaseRef.current),
              )
            }}
          />
          {session.mode === 'edit' ? (
            <StructMindInspector
              document={document}
              graph={graph}
              selectedIds={session.selectedIds}
              onCanvasChange={(canvas) => {
                commit(replaceGraphCanvas(document, graph.id, canvas))
              }}
              onCellsPatch={(cellIds, patch) => {
                commit(patchGraphCells(document, graph.id, cellIds, patch))
              }}
              onAddPointing={(cellId, targetGraphId) => {
                commit(
                  addGraphPointing(
                    document,
                    graph.id,
                    cellId,
                    targetGraphId,
                    false,
                  ),
                )
              }}
              onRemovePointing={(cellId, pointingId) => {
                commit(
                  removeGraphPointing(document, graph.id, cellId, pointingId),
                )
              }}
              onCreateSubgraph={(cellId) => {
                const next = createSubgraph(
                  document,
                  graph.id,
                  cellId,
                  `${graph.cells.find((cell) => cell.id === cellId)?.value || '子图'}`,
                )
                commit(next)
                const created = next.graphs.find(
                  (item) =>
                    !document.graphs.some((graphItem) => graphItem.id === item.id),
                )
                if (created) openGraph(created.id)
              }}
              onOpenGraph={openGraph}
            />
          ) : null}
        </div>
      </div>
    </TooltipProvider>
  )
}
