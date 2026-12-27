import { useMemo, useState } from 'react'
import { TooltipProvider } from '@/components/ui/tooltip.tsx'
import {
  StructMindCanvas,
  type EditorTool,
} from '@/features/struct-mind/canvas.tsx'
import { StructMindHeader } from '@/features/struct-mind/header.tsx'
import { createEmptyDocument } from '@/features/struct-mind/model.ts'
import { StructMindPalette } from '@/features/struct-mind/palette.tsx'

export function StructMindEditor() {
  const document = useMemo(() => createEmptyDocument(), [])
  const rootGraph = document.graphs.find(
    (graph) => graph.id === document.atlas.rootGraphId,
  )
  const [cells, setCells] = useState(rootGraph?.cells ?? [])
  const [tool, setTool] = useState<EditorTool>('select')
  const [mode, setMode] = useState<'edit' | 'view'>('edit')

  return (
    <TooltipProvider>
      <div className="flex h-dvh flex-col overflow-hidden bg-background">
        <StructMindHeader mode={mode} onModeChange={setMode} />
        <div className="flex min-h-0 flex-1">
          <StructMindPalette tool={tool} onToolChange={setTool} />
          <StructMindCanvas
            tool={tool}
            cells={cells}
            onCellsChange={setCells}
          />
        </div>
      </div>
    </TooltipProvider>
  )
}
