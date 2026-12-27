import { Link } from '@tanstack/react-router'
import {
  DownloadIcon,
  EyeIcon,
  PencilIcon,
  SaveIcon,
  UploadIcon,
} from 'lucide-react'
import { AuthMenu } from '@/components/auth/auth-menu.tsx'
import { Button } from '@/components/ui/button.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group.tsx'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip.tsx'
import logo from '@/assets/figma/logo.png'
import { site } from '@/lib/site.ts'

type StructMindHeaderProps = {
  mode: 'edit' | 'view'
  onModeChange: (mode: 'edit' | 'view') => void
}

export function StructMindHeader({
  mode,
  onModeChange,
}: StructMindHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-header-border bg-header px-3 md:h-16 md:px-4">
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-1.5">
          <img
            alt=""
            src={logo}
            width={32}
            height={32}
            className="size-8 object-cover"
          />
          <span className="hidden text-base leading-6 font-bold whitespace-nowrap text-header-title sm:inline">
            {site.name}
          </span>
        </Link>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex items-center gap-1">
          <HeaderAction label="导入" icon={UploadIcon} />
          <HeaderAction label="导出" icon={DownloadIcon} />
          <HeaderAction label="保存" icon={SaveIcon} />
        </div>
        <Separator orientation="vertical" className="hidden h-6 sm:block" />
        <ToggleGroup
          type="single"
          value={mode}
          variant="outline"
          size="sm"
          spacing={0}
          onValueChange={(value) => {
            if (value === 'edit' || value === 'view') onModeChange(value)
          }}
        >
          <ToggleGroupItem value="edit" aria-label="编辑">
            <PencilIcon />
            编辑
          </ToggleGroupItem>
          <ToggleGroupItem value="view" aria-label="查看">
            <EyeIcon />
            查看
          </ToggleGroupItem>
        </ToggleGroup>
        <AuthMenu />
      </div>
    </header>
  )
}

function HeaderAction({
  label,
  icon: Icon,
}: {
  label: string
  icon: typeof UploadIcon
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="sm">
          <Icon data-icon="inline-start" />
          <span className="hidden md:inline">{label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
