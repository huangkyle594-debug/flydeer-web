import { createContext, use } from 'react'
import type { Tool } from '@/features/flow/model.ts'

export type FlowActions = {
  tool: Tool
  editingId: string | null
  setEditing: (id: string | null) => void
  setText: (id: string, text: string) => void
  beginConnect: (id: string) => void
  finishConnect: (id: string | null) => void
}

export const FlowActionsContext = createContext<FlowActions | null>(null)

export function useFlowActions(): FlowActions {
  const actions = use(FlowActionsContext)
  if (!actions) throw new Error('FlowActionsContext 没有挂上')
  return actions
}
