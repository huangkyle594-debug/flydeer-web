import {
  CircleIcon,
  DiamondIcon,
  MousePointer2Icon,
  RectangleHorizontalIcon,
  SplineIcon,
  SquareIcon,
  TypeIcon,
  Rows3Icon,
} from 'lucide-react'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group.tsx'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip.tsx'
import type { EditorTool } from '@/features/struct-mind/canvas.tsx'

const tools: { id: EditorTool; label: string; icon: typeof SquareIcon }[] = [
  { id: 'select', label: '选择', icon: MousePointer2Icon },
  { id: 'rectangle', label: '矩形', icon: SquareIcon },
  { id: 'rounded', label: '圆角矩形', icon: RectangleHorizontalIcon },
  { id: 'ellipse', label: '椭圆', icon: CircleIcon },
  { id: 'rhombus', label: '菱形', icon: DiamondIcon },
  { id: 'text', label: '文本', icon: TypeIcon },
  { id: 'swimlane', label: '泳道', icon: Rows3Icon },
  { id: 'connector', label: '连线', icon: SplineIcon },
]

export function StructMindPalette({
  tool,
  onToolChange,
}: {
  tool: EditorTool
  onToolChange: (tool: EditorTool) => void
}) {
  return (
    <aside className="flex w-14 shrink-0 flex-col items-center border-r border-header-border bg-header py-3">
      <ToggleGroup
        type="single"
        value={tool}
        orientation="vertical"
        variant="outline"
        size="sm"
        spacing={2}
        onValueChange={(value) => {
          if (value) onToolChange(value)
        }}
      >
        {tools.map((item) => {
          const Icon = item.icon
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <ToggleGroupItem value={item.id} aria-label={item.label}>
                  <Icon />
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          )
        })}
      </ToggleGroup>
    </aside>
  )
}
