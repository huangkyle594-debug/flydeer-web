import { useState } from 'react'
import { XIcon } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog.tsx'
import { Button } from '@/components/ui/button.tsx'
import type { AtlasDocument, Id } from '@/features/struct-mind/model.ts'
import {
  nestSubtreeIds,
  nestTree,
  type NestNode,
} from '@/features/struct-mind/ops.ts'
import type { EditorMode } from '@/features/struct-mind/session.ts'

export function StructMindGraphNav({
  document,
  graphId,
  dirtyIds,
  mode,
  onOpenGraph,
  onCloseGraph,
}: {
  document: AtlasDocument
  graphId: Id
  dirtyIds: readonly Id[]
  mode: EditorMode
  onOpenGraph: (graphId: Id) => void
  onCloseGraph: (graphId: Id) => void
}) {
  const tree = nestTree(document)
  const dirty = new Set(dirtyIds)
  const [pendingCloseId, setPendingCloseId] = useState<Id | null>(null)
  const pendingName =
    document.graphs.find((graph) => graph.id === pendingCloseId)?.name ?? '子图'

  const requestClose = (targetId: Id) => {
    const subtree = nestSubtreeIds(document, targetId)
    if (subtree.some((id) => dirty.has(id))) {
      setPendingCloseId(targetId)
      return
    }
    onCloseGraph(targetId)
  }

  return (
    <>
      <div className="max-h-[5.75rem] w-full min-w-0 shrink-0 overflow-auto overscroll-contain border-b border-header-border bg-header [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="w-max px-2.5 py-1.5 text-sm leading-5">
          {tree ? (
            <GraphTreeBranch
              node={tree}
              currentGraphId={graphId}
              rootGraphId={document.atlas.rootGraphId}
              dirtyIds={dirty}
              mode={mode}
              onOpenGraph={onOpenGraph}
              onCloseGraph={requestClose}
            />
          ) : null}
        </div>
      </div>
      <AlertDialog
        open={pendingCloseId !== null}
        onOpenChange={(open) => {
          if (!open) setPendingCloseId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>子图尚未保存</AlertDialogTitle>
            <AlertDialogDescription>
              「{pendingName}」还没有保存，删除后未保存的修改会丢失。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!pendingCloseId) return
                onCloseGraph(pendingCloseId)
                setPendingCloseId(null)
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function GraphTreeBranch({
  node,
  currentGraphId,
  rootGraphId,
  dirtyIds,
  mode,
  onOpenGraph,
  onCloseGraph,
}: {
  node: NestNode
  currentGraphId: Id
  rootGraphId: Id
  dirtyIds: Set<Id>
  mode: EditorMode
  onOpenGraph: (graphId: Id) => void
  onCloseGraph: (graphId: Id) => void
}) {
  const current = node.graphId === currentGraphId
  const dirty = dirtyIds.has(node.graphId)
  const closable = mode === 'edit' && node.graphId !== rootGraphId

  return (
    <div className="flex items-start gap-2">
      <div className="group/node relative">
        <Button
          type="button"
          variant={current ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onOpenGraph(node.graphId)}
        >
          {dirty ? `${node.name}*` : node.name}
        </Button>
        {closable ? (
          <button
            type="button"
            aria-label={`删除${node.name}`}
            className="absolute -top-1 -right-1 z-10 flex size-4 items-center justify-center rounded-full bg-destructive text-foreground opacity-0 group-hover/node:opacity-100 focus-visible:opacity-100"
            onClick={(event) => {
              event.stopPropagation()
              onCloseGraph(node.graphId)
            }}
          >
            <XIcon className="size-2.5" />
          </button>
        ) : null}
      </div>
      {node.children.length > 0 ? (
        <div className="flex flex-col gap-0.5">
          {node.children.map((child) => (
            <div key={child.graphId} className="flex items-start gap-2">
              <span className="flex h-7 items-center text-muted-foreground">
                \
              </span>
              <GraphTreeBranch
                node={child}
                currentGraphId={currentGraphId}
                rootGraphId={rootGraphId}
                dirtyIds={dirtyIds}
                mode={mode}
                onOpenGraph={onOpenGraph}
                onCloseGraph={onCloseGraph}
              />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
