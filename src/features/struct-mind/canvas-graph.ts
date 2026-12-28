import {
  CellState,
  type CellStyle,
  ConnectionHandler,
  EdgeHandlerConfig,
  type Graph as MaxGraph,
  Graph,
  HandleConfig,
  type PanningHandler,
  RubberBandHandler,
  VertexHandlerConfig,
  getDefaultPlugins,
} from '@maxgraph/core'
import type { Cell } from '@/features/struct-mind/model.ts'
import { createId } from '@/features/struct-mind/model.ts'
import { connectorStyle } from '@/features/struct-mind/shapes.ts'
import { MAX_SCALE, MIN_SCALE } from '@/features/struct-mind/constants.ts'

export function applyEditorHandleTheme() {
  HandleConfig.fillColor = '#ffffff'
  HandleConfig.strokeColor = '#29b6f2'
  VertexHandlerConfig.selectionColor = '#29b6f2'
  VertexHandlerConfig.selectionDashed = false
  EdgeHandlerConfig.selectionColor = '#29b6f2'
  EdgeHandlerConfig.connectFillColor = '#29b6f2'
}

export function createEditorGraph(container: HTMLDivElement) {
  applyEditorHandleTheme()
  const graph = new Graph(container, undefined, [
    ...getDefaultPlugins(),
    RubberBandHandler,
  ])
  graph.setConnectable(true)
  graph.setAllowDanglingEdges(true)
  graph.setPanning(true)
  graph.setTooltips(false)
  graph.setCellsEditable(true)
  graph.setDropEnabled(true)

  const panning = graph.getPlugin<PanningHandler>('PanningHandler')
  if (panning) {
    panning.usePopupTrigger = true
    panning.pinchEnabled = false
    panning.minScale = MIN_SCALE
    panning.maxScale = MAX_SCALE
  }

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

  return graph
}

export function bindDomainCapabilities(
  graph: MaxGraph,
  cellsRef: { current: Cell[] },
  modeRef: { current: 'edit' | 'view' },
  spaceRef: { current: boolean },
) {
  const domainCell = (id: string | null | undefined) => {
    if (!id) return undefined
    return cellsRef.current.find((cell) => cell.id === id)
  }

  const originalLocked = graph.isCellLocked.bind(graph)
  graph.isCellLocked = (cell) => {
    if (originalLocked(cell)) return true
    const domain = domainCell(cell.id)
    return Boolean(domain?.locked) || domain?.visible === false
  }

  const originalDeletable = graph.isCellDeletable.bind(graph)
  graph.isCellDeletable = (cell) => {
    if (modeRef.current !== 'edit') return false
    if (!originalDeletable(cell)) return false
    const domain = domainCell(cell.id)
    if (!domain) return true
    return !domain.locked && domain.capabilities.deletable
  }

  const originalRotatable = graph.isCellRotatable.bind(graph)
  graph.isCellRotatable = (cell) => {
    if (modeRef.current !== 'edit') return false
    if (!originalRotatable(cell)) return false
    const domain = domainCell(cell.id)
    if (!domain) return true
    return !domain.locked && domain.capabilities.rotatable
  }

  const connectionHandler = graph.getPlugin<ConnectionHandler>('ConnectionHandler')
  if (connectionHandler) {
    const originalConnectable = connectionHandler.isConnectableCell.bind(
      connectionHandler,
    )
    connectionHandler.isConnectableCell = (cell) => {
      if (modeRef.current !== 'edit' || spaceRef.current) {
        return false
      }
      if (!originalConnectable(cell)) return false
      const domain = domainCell(cell?.id)
      if (!domain) return true
      return !domain.locked && domain.visible && domain.capabilities.connectable
    }
  }
}
