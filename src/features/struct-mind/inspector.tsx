import { ScrollArea } from '@/components/ui/scroll-area.tsx'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.tsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.tsx'
import { Textarea } from '@/components/ui/textarea.tsx'
import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field.tsx'
import { Input } from '@/components/ui/input.tsx'
import type {
  AtlasDocument,
  Cell,
  Graph,
  GraphCanvas,
  Id,
  ValueType,
} from '@/features/struct-mind/model.ts'
import { isVertex } from '@/features/struct-mind/model.ts'
import { CanvasInspector } from '@/features/struct-mind/inspector-canvas.tsx'
import { sharedValue } from '@/features/struct-mind/inspector-utils.ts'
import { ArrangeInspector } from '@/features/struct-mind/inspector-arrange.tsx'
import { PointingInspector } from '@/features/struct-mind/inspector-pointing.tsx'
import { StyleInspector } from '@/features/struct-mind/inspector-style.tsx'
import { updateCellStyle } from '@/features/struct-mind/ops.ts'
import type { CellStyle } from '@/features/struct-mind/style.ts'

type InspectorProps = {
  document: AtlasDocument
  graph: Graph
  selectedIds: string[]
  onCanvasChange: (canvas: GraphCanvas) => void
  onCellsPatch: (cellIds: string[], patch: (cell: Cell) => Cell) => void
  onAddPointing: (cellId: Id, graphId: Id) => void
  onRemovePointing: (cellId: Id, pointingId: Id) => void
  onCreateSubgraph: (cellId: Id) => void
  onOpenGraph: (graphId: Id) => void
}

export function StructMindInspector({
  document,
  graph,
  selectedIds,
  onCanvasChange,
  onCellsPatch,
  onAddPointing,
  onRemovePointing,
  onCreateSubgraph,
  onOpenGraph,
}: InspectorProps) {
  const selected = graph.cells.filter((cell) => selectedIds.includes(cell.id))

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-header-border bg-header">
      <div className="border-b border-header-border px-3 py-2 text-sm font-medium">
        {selected.length === 0
          ? '画布'
          : selected.length === 1
            ? selected[0].kind === 'vertex'
              ? '节点'
              : '连线'
            : `已选 ${selected.length} 项`}
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-3">
          {selected.length === 0 ? (
            <CanvasInspector canvas={graph.canvas} onCanvasChange={onCanvasChange} />
          ) : (
            <CellInspector
              document={document}
              graph={graph}
              cells={selected}
              onCellsPatch={onCellsPatch}
              onAddPointing={onAddPointing}
              onRemovePointing={onRemovePointing}
              onCreateSubgraph={onCreateSubgraph}
              onOpenGraph={onOpenGraph}
            />
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}

function CellInspector({
  document,
  graph,
  cells,
  onCellsPatch,
  onAddPointing,
  onRemovePointing,
  onCreateSubgraph,
  onOpenGraph,
}: {
  document: AtlasDocument
  graph: Graph
  cells: Cell[]
  onCellsPatch: (cellIds: string[], patch: (cell: Cell) => Cell) => void
  onAddPointing: (cellId: Id, graphId: Id) => void
  onRemovePointing: (cellId: Id, pointingId: Id) => void
  onCreateSubgraph: (cellId: Id) => void
  onOpenGraph: (graphId: Id) => void
}) {
  const ids = cells.map((cell) => cell.id)
  const locked = cells.every((cell) => cell.locked)
  const disabled = locked
  const vertices = cells.filter(isVertex)
  const onlyVertex = vertices.length === 1 && cells.length === 1 ? vertices[0] : null

  const patchStyle = (style: CellStyle) => {
    onCellsPatch(ids, (cell) => updateCellStyle(cell, style))
  }

  return (
    <Tabs defaultValue="content">
      <TabsList className="w-full">
        <TabsTrigger value="content">内容</TabsTrigger>
        <TabsTrigger value="style">样式</TabsTrigger>
        <TabsTrigger value="arrange">排列</TabsTrigger>
        {onlyVertex ? <TabsTrigger value="pointing">指向</TabsTrigger> : null}
      </TabsList>
      <TabsContent value="content" className="pt-3">
        <FieldGroup>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel htmlFor="cell-value">文本</FieldLabel>
            <Textarea
              id="cell-value"
              disabled={disabled}
              value={sharedValue(cells.map((cell) => cell.value)) ?? ''}
              onChange={(event) =>
                onCellsPatch(ids, (cell) => ({
                  ...cell,
                  value: event.target.value,
                }))
              }
            />
          </Field>
          <Field data-disabled={disabled || undefined}>
            <FieldLabel>文本类型</FieldLabel>
            <Select
              disabled={disabled}
              value={sharedValue(cells.map((cell) => cell.valueType)) ?? ''}
              onValueChange={(valueType) =>
                onCellsPatch(ids, (cell) => ({
                  ...cell,
                  valueType: valueType as ValueType,
                }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="多种" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="text">文本</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                  <SelectItem value="cmd">命令</SelectItem>
                  <SelectItem value="code">代码</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          {sharedValue(cells.map((cell) => cell.valueType)) === 'code' ? (
            <Field data-disabled={disabled || undefined}>
              <FieldLabel htmlFor="cell-language">语言</FieldLabel>
              <Input
                id="cell-language"
                disabled={disabled}
                value={sharedValue(cells.map((cell) => cell.language ?? '')) ?? ''}
                onChange={(event) =>
                  onCellsPatch(ids, (cell) => ({
                    ...cell,
                    language: event.target.value,
                  }))
                }
              />
            </Field>
          ) : null}
        </FieldGroup>
      </TabsContent>
      <TabsContent value="style" className="pt-3">
        <StyleInspector
          cells={cells}
          disabled={disabled}
          onPatchStyle={patchStyle}
        />
      </TabsContent>
      <TabsContent value="arrange" className="pt-3">
        <ArrangeInspector
          cells={cells}
          disabled={disabled}
          onCellsPatch={onCellsPatch}
        />
      </TabsContent>
      {onlyVertex ? (
        <TabsContent value="pointing" className="pt-3">
          <PointingInspector
            document={document}
            graph={graph}
            vertex={onlyVertex}
            disabled={disabled}
            onAddPointing={(graphId) => onAddPointing(onlyVertex.id, graphId)}
            onRemovePointing={(pointingId) =>
              onRemovePointing(onlyVertex.id, pointingId)
            }
            onCreateSubgraph={() => onCreateSubgraph(onlyVertex.id)}
            onOpenGraph={onOpenGraph}
          />
        </TabsContent>
      ) : null}
    </Tabs>
  )
}
