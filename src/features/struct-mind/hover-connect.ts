import type {
  Cell as MaxCell,
  ConnectionHandler,
  Graph as MaxGraph,
} from '@maxgraph/core'
import { HOVER_ARROW } from '@/features/struct-mind/constants.ts'
import { graphPointFromClient } from '@/features/struct-mind/viewport.ts'

type HoverConnectOptions = {
  graph: MaxGraph
  wrap: HTMLDivElement
  container: HTMLDivElement
  hoverLayer: HTMLDivElement
  modeRef: { current: 'edit' | 'view' }
  spaceRef: { current: boolean }
  connectionHandler: ConnectionHandler | undefined
  onConnect: (payload: {
    sourceId: string
    targetId: string | null
    x: number
    y: number
  }) => void
}

export function bindHoverConnect(options: HoverConnectOptions) {
  const {
    graph,
    wrap,
    container,
    hoverLayer,
    modeRef,
    spaceRef,
    connectionHandler,
    onConnect,
  } = options

  let hoverCell: MaxCell | null = null
  let connectingFrom: MaxCell | null = null

  const hideHover = () => {
    hoverCell = null
    hoverLayer.replaceChildren()
  }

  const showHover = (cell: MaxCell) => {
    const state = graph.view.getState(cell)
    if (!state) return
    hoverCell = cell
    hoverLayer.replaceChildren()
    const positions = [
      { dir: 'n', x: state.x + state.width / 2, y: state.y - HOVER_ARROW },
      {
        dir: 'e',
        x: state.x + state.width + 4,
        y: state.y + state.height / 2 - HOVER_ARROW / 2,
      },
      { dir: 's', x: state.x + state.width / 2, y: state.y + state.height + 4 },
      {
        dir: 'w',
        x: state.x - HOVER_ARROW,
        y: state.y + state.height / 2 - HOVER_ARROW / 2,
      },
    ]
    for (const position of positions) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'struct-mind-hover-arrow'
      button.dataset.dir = position.dir
      button.style.left = `${position.x - HOVER_ARROW / 2}px`
      button.style.top = `${position.y}px`
      button.addEventListener('mousedown', (event) => {
        event.preventDefault()
        event.stopPropagation()
        startHoverConnect(cell, event)
      })
      hoverLayer.appendChild(button)
    }
  }

  const startHoverConnect = (source: MaxCell, event: MouseEvent) => {
    connectingFrom = source
    hideHover()
    const preview = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    preview.classList.add('struct-mind-connect-preview')
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    preview.appendChild(line)
    hoverLayer.appendChild(preview)

    const updatePreview = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect()
      const state = graph.view.getState(source)
      if (!state) return
      line.setAttribute('x1', String(state.x + state.width / 2))
      line.setAttribute('y1', String(state.y + state.height / 2))
      line.setAttribute('x2', String(clientX - rect.left))
      line.setAttribute('y2', String(clientY - rect.top))
    }
    updatePreview(event.clientX, event.clientY)

    const onConnectMove = (moveEvent: MouseEvent) => {
      updatePreview(moveEvent.clientX, moveEvent.clientY)
    }
    const onConnectUp = (upEvent: MouseEvent) => {
      window.removeEventListener('mousemove', onConnectMove)
      window.removeEventListener('mouseup', onConnectUp)
      hoverLayer.replaceChildren()
      const point = graphPointFromClient(
        graph,
        container,
        upEvent.clientX,
        upEvent.clientY,
      )
      const target = graph.getCellAt(point.x, point.y, null, true, false)
      if (source.id) {
        onConnect({
          sourceId: source.id,
          targetId:
            target && target !== source && target.isVertex() && target.id
              ? target.id
              : null,
          x: point.x,
          y: point.y,
        })
      }
      connectingFrom = null
    }
    window.addEventListener('mousemove', onConnectMove)
    window.addEventListener('mouseup', onConnectUp)
  }

  const hoverPad = HOVER_ARROW + 10
  const pointerOnHoverArrow = (event: MouseEvent) => {
    const target = event.target
    return (
      target instanceof Element &&
      Boolean(target.closest('.struct-mind-hover-arrow'))
    )
  }
  const pointerInHoverHalo = (clientX: number, clientY: number) => {
    if (!hoverCell) return false
    const state = graph.view.getState(hoverCell)
    if (!state) return false
    const rect = container.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    return (
      x >= state.x - hoverPad &&
      x <= state.x + state.width + hoverPad &&
      y >= state.y - hoverPad &&
      y <= state.y + state.height + hoverPad
    )
  }
  const onHoverMove = (event: MouseEvent) => {
    if (
      modeRef.current !== 'edit' ||
      spaceRef.current ||
      connectingFrom ||
      graph.isEditing()
    ) {
      if (!connectingFrom) hideHover()
      return
    }

    const bounds = wrap.getBoundingClientRect()
    const inside =
      event.clientX >= bounds.left &&
      event.clientX <= bounds.right &&
      event.clientY >= bounds.top &&
      event.clientY <= bounds.bottom
    if (!inside) {
      hideHover()
      return
    }

    if (
      pointerOnHoverArrow(event) ||
      pointerInHoverHalo(event.clientX, event.clientY)
    ) {
      const point = graphPointFromClient(
        graph,
        container,
        event.clientX,
        event.clientY,
      )
      const cell = graph.getCellAt(point.x, point.y, null, true, false)
      if (
        cell?.isVertex() &&
        (!connectionHandler || connectionHandler.isConnectableCell(cell)) &&
        hoverCell !== cell
      ) {
        showHover(cell)
      }
      return
    }

    const point = graphPointFromClient(
      graph,
      container,
      event.clientX,
      event.clientY,
    )
    const cell = graph.getCellAt(point.x, point.y, null, true, false)
    if (
      !cell?.isVertex() ||
      (connectionHandler && !connectionHandler.isConnectableCell(cell))
    ) {
      hideHover()
      return
    }
    if (hoverCell !== cell) showHover(cell)
  }
  const onHoverLeave = (event: MouseEvent) => {
    if (
      pointerOnHoverArrow(event) ||
      pointerInHoverHalo(event.clientX, event.clientY)
    ) {
      return
    }
    hideHover()
  }

  window.addEventListener('mousemove', onHoverMove)
  wrap.addEventListener('mouseleave', onHoverLeave)

  return {
    hideHover,
    isConnecting: () => Boolean(connectingFrom),
    dispose: () => {
      window.removeEventListener('mousemove', onHoverMove)
      wrap.removeEventListener('mouseleave', onHoverLeave)
    },
  }
}
