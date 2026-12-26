import { Link } from '@tanstack/react-router'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card.tsx'
import { cn } from '@/lib/utils.ts'
import docIcon from '@/assets/figma/doc-icon.svg'
import docIconHover from '@/assets/figma/doc-icon-hover.svg'

interface DocCardProps {
  slug: string
  title: string
  description: string
  wide?: boolean
}

export function DocCard({
  slug,
  title,
  description,
  wide = false,
}: DocCardProps) {
  return (
    <Link
      to="/doc/$slug"
      params={{ slug }}
      className={cn(
        'group block w-full',
        wide ? 'md:w-full' : 'md:w-[calc(50%-8px)]',
      )}
    >
      <Card className="min-h-[94px] rounded-2xl border border-primary/18 bg-header py-5 ring-0 transition-colors duration-150 [--card-spacing:--spacing(5)] hover:border-primary/45 hover:bg-nav-hover hover:shadow-[0_4px_6px_color-mix(in_srgb,var(--primary)_8%,transparent)]">
        <CardHeader className="flex flex-row items-start gap-3 px-5">
          <span className="relative mt-0 size-5 shrink-0">
            <img
              alt=""
              src={docIcon}
              width={16}
              height={20}
              className="absolute top-0 left-0.5 h-5 w-4 group-hover:hidden"
            />
            <img
              alt=""
              src={docIconHover}
              width={16}
              height={20}
              className="absolute top-0 left-0.5 hidden h-5 w-4 group-hover:block"
            />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <CardTitle className="text-base leading-6 font-medium text-foreground group-hover:text-hero-title">
              {title}
            </CardTitle>
            <CardDescription className="text-sm leading-[22px] text-muted-foreground group-hover:text-doc-muted">
              {description}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
