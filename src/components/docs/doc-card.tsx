import { Link } from '@tanstack/react-router'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card.tsx'
import { cn } from 'cn'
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
      <Card className="min-h-[94px] rounded-2xl border border-[#22d3ee2e] bg-[#101c22] py-5 ring-0 transition-colors duration-120 [--card-spacing:--spacing(5)] hover:border-[#22d3ee73] hover:bg-[#152830] hover:shadow-[0_4px_6px_#22d3ee14]">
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
            <CardTitle className="text-base leading-6 font-medium text-foreground group-hover:text-[#f4fbfd]">
              {title}
            </CardTitle>
            <CardDescription className="text-sm leading-[22px] text-muted-foreground group-hover:text-[#a8c5cf]">
              {description}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>
    </Link>
  )
}
