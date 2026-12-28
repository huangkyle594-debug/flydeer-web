import type { Graph as MaxGraph } from '@maxgraph/core'
import type { GraphCanvas } from '@/features/struct-mind/model.ts'
import {
  MAX_SCALE,
  MIN_SCALE,
  PINCH_ZOOM_DELTA,
} from '@/features/struct-mind/constants.ts'

export function applyCanvasChrome(
  container: HTMLDivElement,
  graph: MaxGraph,
  canvas: GraphCanvas,
  pageHost: HTMLDivElement = container,
) {
  graph.setGridEnabled(canvas.grid)
  graph.setGridSize(canvas.gridSize)
  container.dataset.grid = canvas.grid ? 'on' : 'off'
  container.dataset.page = canvas.page ? 'on' : 'off'
  container.style.setProperty('--sm-grid-size', `${canvas.gridSize}px`)
  container.style.setProperty(
    '--sm-canvas-bg',
    canvas.background === 'none' ? '' : canvas.background,
  )
  syncGridChrome(container, graph, canvas)
  syncPageChrome(pageHost, graph, canvas)
}

export function syncGridChrome(
  container: HTMLDivElement,
  graph: MaxGraph,
  canvas: GraphCanvas,
) {
  const view = graph.getView()
  const size = Math.max(4, canvas.gridSize * view.scale)
  container.style.backgroundSize = `${size}px ${size}px`
  container.style.backgroundPosition = `${view.translate.x * view.scale}px ${view.translate.y * view.scale}px`
}

export function syncPageChrome(
  container: HTMLDivElement,
  graph: MaxGraph,
  canvas: GraphCanvas,
) {
  const page = container.querySelector<HTMLDivElement>('.struct-mind-page')
  if (!page) return
  if (!canvas.page) {
    page.hidden = true
    return
  }

  const view = graph.getView()
  page.hidden = false
  page.style.width = `${canvas.pageWidth * view.scale}px`
  page.style.height = `${canvas.pageHeight * view.scale}px`
  page.style.transform = `translate(${view.translate.x * view.scale}px, ${view.translate.y * view.scale}px)`
}

function clampScale(scale: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale))
}

export function wheelPixels(delta: number, mode: number) {
  if (mode === WheelEvent.DOM_DELTA_LINE) return delta * 16
  if (mode === WheelEvent.DOM_DELTA_PAGE) return delta * 100
  return delta
}

function legacyWheelDelta(event: WheelEvent) {
  const legacy = event as WheelEvent & {
    wheelDeltaX?: number
    wheelDeltaY?: number
    wheelDelta?: number
  }
  return {
    x: legacy.wheelDeltaX ?? 0,
    y: legacy.wheelDeltaY ?? legacy.wheelDelta ?? 0,
  }
}

export function isTrackpadWheelEvent(event: WheelEvent) {
  if (event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL) return false
  if (/firefox/i.test(navigator.userAgent)) return true
  const ratio = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? 3 : 1
  const wheelDelta = legacyWheelDelta(event)
  return (
    Math.abs(wheelDelta.x + ratio * event.deltaX) <= 1 &&
    Math.abs(wheelDelta.y + ratio * event.deltaY) <= 1
  )
}

export function isPinchWheelEvent(event: WheelEvent) {
  if (!(event.ctrlKey || event.metaKey)) return false
  if (isTrackpadWheelEvent(event)) return false
  return Math.abs(event.deltaX) < 0.5
}

function pinchScaleFactor(deltaY: number) {
  const magnitude = Math.abs(deltaY)
  if (magnitude < PINCH_ZOOM_DELTA) {
    return 1 + (magnitude / 20) * 0.2
  }
  return Math.exp(magnitude / 100)
}

export function zoomAt(
  graph: MaxGraph,
  container: HTMLDivElement,
  clientX: number,
  clientY: number,
  deltaY: number,
) {
  const view = graph.getView()
  const oldScale = view.scale
  const factor = pinchScaleFactor(deltaY)
  const nextScale = clampScale(deltaY < 0 ? oldScale * factor : oldScale / factor)
  if (Math.abs(nextScale - oldScale) < 0.0001) return

  const rect = container.getBoundingClientRect()
  const screenX = clientX - rect.left
  const screenY = clientY - rect.top
  const translate = view.getTranslate()
  view.setScale(nextScale)
  view.setTranslate(
    translate.x + screenX * (1 / nextScale - 1 / oldScale),
    translate.y + screenY * (1 / nextScale - 1 / oldScale),
  )
}

export function panBy(graph: MaxGraph, dx: number, dy: number) {
  const view = graph.getView()
  const translate = view.getTranslate()
  const scale = view.scale
  view.setTranslate(translate.x - dx / scale, translate.y - dy / scale)
}

export function graphPointFromClient(
  graph: MaxGraph,
  container: HTMLDivElement,
  clientX: number,
  clientY: number,
) {
  const rect = container.getBoundingClientRect()
  const view = graph.getView()
  return {
    x: (clientX - rect.left) / view.scale - view.translate.x,
    y: (clientY - rect.top) / view.scale - view.translate.y,
  }
}

function viewportCenter(graph: MaxGraph, container: HTMLDivElement) {
  const rect = container.getBoundingClientRect()
  return graphPointFromClient(
    graph,
    container,
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  )
}

export function visibleInsertPoint(
  graph: MaxGraph,
  container: HTMLDivElement,
  size: { width: number; height: number },
) {
  const rect = container.getBoundingClientRect()
  const view = graph.getView()
  const center = viewportCenter(graph, container)
  const pad = 24
  const minX = -view.translate.x + size.width / 2 + pad
  const minY = -view.translate.y + size.height / 2 + pad
  const maxX =
    -view.translate.x + rect.width / view.scale - size.width / 2 - pad
  const maxY =
    -view.translate.y + rect.height / view.scale - size.height / 2 - pad
  return {
    x: Math.min(Math.max(center.x, minX), Math.max(minX, maxX)),
    y: Math.min(Math.max(center.y, minY), Math.max(minY, maxY)),
  }
}

export function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable)
  )
}
