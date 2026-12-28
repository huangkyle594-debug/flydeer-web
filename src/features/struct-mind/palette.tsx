import {
  CircleIcon,
  DiamondIcon,
  RectangleHorizontalIcon,
  SquareIcon,
  TypeIcon,
  Rows3Icon,
  ListTreeIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip.tsx'
import { SHAPE_DRAG_TYPE } from '@/features/struct-mind/constants.ts'
import { shapeLibrary, type ShapeIcon } from '@/features/struct-mind/shapes.ts'

const icons: Record<ShapeIcon, typeof SquareIcon> = {
  rectangle: SquareIcon,
  rounded: RectangleHorizontalIcon,
  ellipse: CircleIcon,
  rhombus: DiamondIcon,
  text: TypeIcon,
  swimlane: Rows3Icon,
  tree: ListTreeIcon,
}

export function StructMindPalette({
  onInsertShape,
}: {
  onInsertShape: (shapeId: string) => void
}) {
  return (
    <aside className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-header-border bg-header py-3">
      {shapeLibrary.map((shape) => {
        const Icon = icons[shape.icon]
        return (
          <Tooltip key={shape.id}>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={shape.title}
                draggable
                onClick={() => onInsertShape(shape.id)}
                onDragStart={(event) => {
                  event.dataTransfer.setData(SHAPE_DRAG_TYPE, shape.id)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
              >
                <Icon />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{shape.title}</TooltipContent>
          </Tooltip>
        )
      })}
    </aside>
  )
}
