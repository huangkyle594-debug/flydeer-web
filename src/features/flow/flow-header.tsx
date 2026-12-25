import { Link } from '@tanstack/react-router'
import { CircleIcon, DiamondIcon, MousePointer2Icon, SplineIcon, SquareIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button.tsx'
import { Input } from '@/components/ui/input.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip.tsx'
import type { Tool } from '@/features/flow/model.ts'

const tools: { id: Tool; label: string; shortcut: string; icon: typeof MousePointer2Icon }[] = [
  { id: 'select', label: '选择', shortcut: 'V', icon: MousePointer2Icon },
  { id: 'rect', label: '矩形', shortcut: 'R', icon: SquareIcon },
  { id: 'ellipse', label: '椭圆', shortcut: 'O', icon: CircleIcon },
  { id: 'diamond', label: '菱形', shortcut: 'D', icon: DiamondIcon },
  { id: 'connect', label: '连线', shortcut: 'C', icon: SplineIcon },
]

const toolClass =
  'border-[#323f49] bg-[#1a2026] text-[#8d98a4] hover:bg-[#222b33] hover:text-[#e7edf2] data-[state=on]:bg-[#222b33] data-[state=on]:text-[#e7edf2] data-[state=on]:ring-1 data-[state=on]:ring-[#3d90a8]'

type FlowHeaderProps = {
  title: string
  tool: Tool
  canDelete: boolean
  onTitleChange: (title: string) => void
  onToolChange: (tool: Tool) => void
  onDelete: () => void
}

export function FlowHeader({ title, tool, canDelete, onTitleChange, onToolChange, onDelete }: FlowHeaderProps) {
  return (
    <header className="grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-[#323f49] bg-[#12181d] px-4 text-[#e7edf2]">
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-sm font-medium">
          <img src="/logo.png" alt="" className="size-8 object-contain" />
          飞天小鹭
        </Link>
        <Separator orientation="vertical" className="h-6 bg-[#323f49]" />
        <Input
          aria-label="图的名称"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          className="h-8 max-w-56 border-transparent bg-transparent text-[#e7edf2] hover:border-[#323f49] focus-visible:border-[#3d90a8]"
        />
      </div>
      <ToggleGroup
        aria-label="绘图工具"
        spacing={0}
        variant="outline"
        size="sm"
        value={[tool]}
        onValueChange={(next) => {
          const value = next[0]
          if (value === 'select' || value === 'rect' || value === 'ellipse' || value === 'diamond' || value === 'connect') {
            onToolChange(value)
          }
        }}
      >
        {tools.map((item) => {
          const Icon = item.icon
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger
                render={
                  <ToggleGroupItem value={item.id} aria-label={item.label} className={toolClass} />
                }
              >
                <Icon />
              </TooltipTrigger>
              <TooltipContent>
                {item.label}
                <span className="text-background/70">{item.shortcut}</span>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </ToggleGroup>
      <div className="flex justify-end">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="删除选中"
                disabled={!canDelete}
                onClick={onDelete}
                className="border-[#323f49] bg-[#1a2026] text-[#8d98a4] hover:bg-[#222b33] hover:text-[#e7edf2]"
              />
            }
          >
            <Trash2Icon />
          </TooltipTrigger>
          <TooltipContent>删除</TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}
