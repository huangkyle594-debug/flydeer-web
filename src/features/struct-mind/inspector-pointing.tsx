import { Button } from '@/components/ui/button.tsx'
import { Checkbox } from '@/components/ui/checkbox.tsx'
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field.tsx'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.tsx'
import type {
  AtlasDocument,
  Graph,
  Id,
  VertexCell,
} from '@/features/struct-mind/model.ts'

export function PointingInspector({
  document,
  graph,
  vertex,
  disabled,
  onAddPointing,
  onRemovePointing,
  onCreateSubgraph,
  onOpenGraph,
}: {
  document: AtlasDocument
  graph: Graph
  vertex: VertexCell
  disabled: boolean
  onAddPointing: (graphId: Id) => void
  onRemovePointing: (pointingId: Id) => void
  onCreateSubgraph: () => void
  onOpenGraph: (graphId: Id) => void
}) {
  const graphs = document.graphs

  return (
    <div className="flex flex-col gap-4">
      <FieldSet>
        <FieldLegend variant="label">已有指向</FieldLegend>
        <FieldGroup className="gap-3">
          {vertex.pointings.length === 0 ? (
            <p className="text-sm text-muted-foreground">还没有指向</p>
          ) : (
            vertex.pointings.map((pointing) => {
              const target = graphs.find((item) => item.id === pointing.graphId)
              return (
                <Field
                  key={pointing.id}
                  orientation="horizontal"
                  data-disabled={disabled || undefined}
                >
                  <FieldLabel className="font-normal">
                    {target?.name ?? pointing.graphId}
                    {pointing.nest ? ' · 嵌套' : ''}
                  </FieldLabel>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled || pointing.graphId === graph.id}
                      onClick={() => onOpenGraph(pointing.graphId)}
                    >
                      打开
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      onClick={() => onRemovePointing(pointing.id)}
                    >
                      移除
                    </Button>
                  </div>
                </Field>
              )
            })
          )}
        </FieldGroup>
      </FieldSet>
      <Field data-disabled={disabled || undefined}>
        <FieldLabel>指向图</FieldLabel>
        <Select disabled={disabled} onValueChange={onAddPointing}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="选择图" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {graphs.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field orientation="horizontal" data-disabled={disabled || undefined}>
        <Checkbox
          id="pointing-nest-hint"
          disabled
          checked={vertex.pointings.some((item) => item.nest)}
        />
        <FieldLabel htmlFor="pointing-nest-hint" className="font-normal">
          嵌套指向由新建子图写入
        </FieldLabel>
      </Field>
      <Button type="button" disabled={disabled} onClick={onCreateSubgraph}>
        新建子图
      </Button>
    </div>
  )
}
